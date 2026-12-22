import {
  Box3,
  Matrix4,
  Mesh,
  Vector2,
  Vector3,
  type Camera,
  type MeshPhysicalMaterial,
  type MeshStandardMaterial,
  type Object3D,
} from "three";

/**
 * LIQUID IN GLASS, TRACED (owner, 2026-12-21: "the liquid doesn't look like
 * liquid at all, it doesn't move like liquid").
 *
 * three draws glass by sampling the picture behind it at a small offset, which
 * is right for a pane and wrong for a filled vial: a column of liquid is a
 * strong lens. So the glass's own shader follows each ray instead — into the
 * wall, across it, through the liquid (or over it, and down through its
 * surface), and out of the far side — over an analytic interior: a cylinder
 * with a floor and a moving plane. What that buys, all of it from the paths
 * rather than from paint:
 *
 *   - the liquid fills the vial to its OUTER edge, as it does in life;
 *   - what stands behind it is seen flipped and squeezed;
 *   - colour is absorption over the distance travelled (Beer–Lambert), so it
 *     is pale where the liquid is thin and deep where it is thick;
 *   - the surface mirrors from below and glints from above.
 *
 * The model says what is inside: its "Liquid" mesh is the interior (never
 * drawn), that material's colour is what white light keeps after crossing the
 * vial once, and its `fill` extra is how full it is. The label's extent is read
 * off the paper's own mesh.
 */

/** Index of refraction: borosilicate glass, and a dilute water solution. */
const GLASS = 1.5;
const WATER = 1.333;

/*
 * THE SLOSH. One damped pendulum: the surface's slope, in world space. A 14 mm
 * vial really sloshes at about 8 Hz, which on a vial shown half a metre tall
 * reads as a jitter; it is slowed to the pace of the size it appears.
 */
const SLOSH_RATE = 8.5;
const SLOSH_DAMPING = 0.13;
/** Slope gained per unit of the liquid's own change of speed (vial heights/s). */
const PUSH = 3.2;
/** …and per rad/s of change in turn: nobody turns a vial exactly on its axis. */
const TWIST = 0.42;
const MAX_SLOPE = 0.34;

const UP = new Vector3(0, 1, 0);

interface Contents {
  liquid: Mesh;
  paper: Mesh | null;
}

function contentsOf(glass: Mesh): Contents | null {
  let root: Object3D = glass;
  while (root.parent) root = root.parent;
  let liquid: Mesh | null = null;
  let paper: Mesh | null = null;
  root.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const name = ((child.material as MeshStandardMaterial).name ?? "").toLowerCase();
    if (name.includes("liquid")) liquid = child;
    if (name.includes("paper backing")) paper = child;
  });
  return liquid ? { liquid, paper } : null;
}

/** Bounds of `mesh` in `space`'s own coordinates. */
function boundsIn(space: Mesh, mesh: Mesh): Box3 {
  mesh.geometry.computeBoundingBox();
  const to = new Matrix4().copy(space.matrixWorld).invert().multiply(mesh.matrixWorld);
  return mesh.geometry.boundingBox!.clone().applyMatrix4(to);
}

/** Half the angle the paper wraps, measured from the front (+z). */
function halfWrap(paper: Mesh): number {
  const at = paper.geometry.getAttribute("position");
  const p = new Vector3();
  let half = 0;
  for (let i = 0; i < at.count; i += 1) {
    p.fromBufferAttribute(at, i).applyMatrix4(paper.matrixWorld);
    half = Math.max(half, Math.abs(Math.atan2(p.x, p.z)));
  }
  return half;
}

/**
 * Gives a glass its contents. False when the model has none to show (the V4
 * and the jars), and the caller finishes the glass the plain way.
 */
export function fillGlass(glass: Mesh, m: MeshPhysicalMaterial, contour: number): boolean {
  const contents = contentsOf(glass);
  if (!contents) return false;

  let root: Object3D = glass;
  while (root.parent) root = root.parent;
  root.updateMatrixWorld(true);

  const inside = boundsIn(glass, contents.liquid);
  const shell = boundsIn(glass, glass);
  const height = shell.max.y - shell.min.y;
  const radius = (inside.max.x - inside.min.x) / 2;
  const axis = inside.getCenter(new Vector3());
  const liquid = contents.liquid.material as MeshStandardMaterial;
  const fill = Number(liquid.userData.fill ?? 0.6);
  const level = inside.min.y + (inside.max.y - inside.min.y) * fill;

  const paper = contents.paper ? boundsIn(glass, contents.paper) : null;
  // The transmitted colour over one diameter, as absorption per unit length.
  const absorb = (c: number) => -Math.log(Math.min(0.999, Math.max(0.0005, c))) / (2 * radius);

  const uniforms = {
    uEye: { value: new Vector3() },
    uCentre: { value: new Vector3(axis.x, level, axis.z) },
    uLevel: { value: UP.clone() },
    uRipple: { value: new Vector2(0, 0) },
    // Inner radius; floor of the interior; top of its straight wall; outer base.
    uVessel: { value: [radius, inside.min.y, inside.max.y, shell.min.y] },
    uSigma: {
      value: new Vector3(absorb(liquid.color.r), absorb(liquid.color.g), absorb(liquid.color.b)),
    },
    // Half wrap; bottom and top of the paper; how far behind the set stands.
    uPaper: {
      value: [
        contents.paper ? halfWrap(contents.paper) : -1,
        paper?.min.y ?? 0,
        paper?.max.y ?? 0,
        height * 0.6,
      ],
    },
    uContour: { value: contour },
  };

  contents.liquid.visible = false;

  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vAt;\nvarying vec3 vFacing;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvAt = position;\nvFacing = normal;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", `${TRACE}\nvoid main() {`)
      .replace("#include <transmission_fragment>", `#include <transmission_fragment>\n${SHADE}`);
  };
  m.customProgramCacheKey = () => "vial-filled";

  const slosh = createSlosh(new Vector3(axis.x, (inside.min.y + level) / 2, axis.z), height);
  glass.onBeforeRender = (_renderer, _scene, camera: Camera) => {
    slosh(glass.matrixWorld, uniforms.uLevel.value, uniforms.uRipple.value);
    uniforms.uEye.value
      .setFromMatrixPosition(camera.matrixWorld)
      .applyMatrix4(inverse.copy(glass.matrixWorld).invert());
  };
  return true;
}

const inverse = new Matrix4();

/**
 * The surface, moved by the vial's own movement: every change in the liquid's
 * speed pushes it up the wall it is thrown against, and it swings back through
 * level until it settles. Reads the matrix the frame is about to be drawn
 * with, so any stage that moves the vial moves its liquid.
 */
function createSlosh(centre: Vector3, height: number) {
  const slope = new Vector2();
  const speed = new Vector2();
  const at = new Vector3();
  const was = new Vector3();
  const velocity = new Vector3();
  const side = new Vector3();
  const normal = new Vector3();
  let heading = 0;
  let turn = 0;
  let last = -1;
  let stir = 0;
  let still = false;

  return (world: Matrix4, level: Vector3, ripple: Vector2) => {
    const now = performance.now() / 1000;
    const dt = now - last;
    // Drawn more than once a frame (the refraction pass, then the picture).
    if (last < 0 || dt > 0.004) {
      const scale = side.setFromMatrixColumn(world, 0).length() * height;
      const facing = Math.atan2(-side.z, side.x);
      at.copy(centre).applyMatrix4(world);
      if (last < 0 || dt > 0.12) {
        // The first frame, or a pause (`FrameBudget` rests in a fast scroll):
        // it goes on from where it was held, and the gap itself is no push.
        still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        velocity.set(0, 0, 0);
        turn = 0;
      } else if (!still) {
        const vx = (at.x - was.x) / dt / scale;
        const vz = (at.z - was.z) / dt / scale;
        let swing = facing - heading;
        if (swing > Math.PI) swing -= 2 * Math.PI;
        if (swing < -Math.PI) swing += 2 * Math.PI;
        const spin = swing / dt;
        const twist = Math.max(-6, Math.min(6, spin - turn));
        // Thrown backwards: it climbs the wall opposite the push.
        speed.x += -PUSH * SLOSH_RATE * (vx - velocity.x) * 0.5 - TWIST * twist;
        speed.y += -PUSH * SLOSH_RATE * (vz - velocity.z) * 0.5 + TWIST * 0.45 * twist;
        velocity.set(vx, 0, vz);
        turn = spin;

        const steps = Math.ceil(dt / 0.008);
        const h = dt / steps;
        for (let i = 0; i < steps; i += 1) {
          speed.x -=
            (SLOSH_RATE * SLOSH_RATE * slope.x + 2 * SLOSH_DAMPING * SLOSH_RATE * speed.x) * h;
          speed.y -=
            (SLOSH_RATE * SLOSH_RATE * slope.y + 2 * SLOSH_DAMPING * SLOSH_RATE * speed.y) * h;
          slope.addScaledVector(speed, h);
        }
        if (slope.length() > MAX_SLOPE) {
          slope.setLength(MAX_SLOPE);
          speed.multiplyScalar(0.6);
        }
        // Small waves ride on the big one and outlive it a little.
        const energy = Math.min(1, slope.length() * 3 + speed.length() * 0.35);
        stir += (energy - stir) * Math.min(1, dt * (energy > stir ? 9 : 1.6));
      }
      was.copy(at);
      heading = facing;
      last = now;
    }

    normal.set(-slope.x, 1, -slope.y).normalize();
    // Into the vial's own frame: rotation only, its scale divided out.
    const e = world.elements;
    level
      .set(
        e[0]! * normal.x + e[1]! * normal.y + e[2]! * normal.z,
        e[4]! * normal.x + e[5]! * normal.y + e[6]! * normal.z,
        e[8]! * normal.x + e[9]! * normal.y + e[10]! * normal.z,
      )
      .normalize();
    ripple.set(stir, now % 1000);
  };
}

/* ---- the shader ----------------------------------------------------------- */

const TRACE = /* glsl */ `
uniform vec3 uEye;
uniform vec3 uCentre;
uniform vec3 uLevel;
uniform vec2 uRipple;
uniform vec4 uVessel;
uniform vec3 uSigma;
uniform vec4 uPaper;
uniform float uContour;
varying vec3 vAt;
varying vec3 vFacing;

#ifndef FLIP_SIDED

/* The studio, straight along a ray. Lamps are held to a photographic white. */
vec3 studioAt(vec3 d) {
  #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
    vec3 w = normalize(mat3(modelMatrix) * d);
    return min(textureCubeUV(envMap, envMapRotation * w, 0.16).rgb, vec3(1.6));
  #else
    return vec3(0.0);
  #endif
}

vec4 pictureAt(vec3 p, float lod) {
  vec4 clip = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
  return textureLod(transmissionSamplerMap, clamp(clip.xy / clip.w * 0.5 + 0.5, 0.0, 1.0), lod);
}

/* What stands past the far wall at q: the back of the label, or the set. */
vec3 beyond(vec3 q, vec3 d) {
  vec4 set = pictureAt(q + d * uPaper.w, 2.0);
  vec3 lamps = studioAt(d);
  vec3 open = mix(lamps, set.rgb + lamps * 0.12, smoothstep(0.9, 1.0, set.a));
  float turn = abs(atan(q.x - uCentre.x, q.z - uCentre.z));
  float feather = uVessel.x * 0.09;
  float paper = smoothstep(0.02, -0.02, turn - uPaper.x)
    * smoothstep(-feather, feather, q.y - uPaper.y)
    * smoothstep(feather, -feather, q.y - uPaper.z);
  if (paper <= 0.0) return open;
  // Light comes in over the top of the label and thins on the way down.
  float down = clamp((q.y - uPaper.y) / (uPaper.z - uPaper.y), 0.0, 1.0);
  return mix(open, pictureAt(q, 1.0).rgb * mix(0.6, 1.45, down), paper);
}

/* Distance along d to the interior's wall, from inside it. */
float toWall(vec3 q, vec3 d) {
  vec2 p = q.xz - uCentre.xz;
  float a = max(dot(d.xz, d.xz), 1e-6);
  float b = dot(p, d.xz);
  return (-b + sqrt(max(b * b - a * (dot(p, p) - uVessel.x * uVessel.x), 0.0))) / a;
}

vec3 radial(vec3 q) {
  return vec3(normalize(q.xz - uCentre.xz), 0.0).xzy;
}

/* The surface's normal at p: level, stirred by what is left of the slosh. */
vec3 surfaceAt(vec3 p, float curl) {
  vec2 r = (p.xz - uCentre.xz) / uVessel.x;
  vec2 wave = vec2(
    cos(r.x * 5.0 + r.y * 2.0 - uRipple.y * 9.0) + 0.5 * cos(r.x * 9.0 - r.y * 6.0 + uRipple.y * 13.0),
    cos(r.y * 5.6 - r.x * 1.7 + uRipple.y * 8.0)
  );
  // The meniscus turns it up toward the wall.
  vec2 climb = -r * smoothstep(0.78, 1.0, length(r)) * curl;
  return normalize(uLevel + vec3(wave.x, 0.0, wave.y) * uRipple.x * 0.07 + vec3(climb.x, 0.0, climb.y));
}

/* The surface as a ray meets it: its ripples may not turn it away from the ray,
   which would refract into nothing and draw black. side: +1 from below. */
vec3 surfaceFor(vec3 p, vec3 d, float side) {
  // From below the curl is a hair-thin line; the rest is a flat mirror.
  vec3 n = surfaceAt(p, side > 0.0 ? 0.0 : 0.4);
  float facing = dot(d, n) * side;
  return facing > 0.06 ? n : normalize(n + d * side * (0.06 - facing));
}

/* A ray already in the liquid at q, followed until it leaves. */
vec3 throughLiquid(vec3 q, vec3 d) {
  vec3 kept = vec3(1.0);
  for (int i = 0; i < 4; i++) {
    float wall = toWall(q, d);
    float base = d.y < -1e-4 ? max((uVessel.y - q.y) / d.y, 0.0) : 1e5;
    float rise = dot(uLevel, d);
    float top = rise > 1e-4 ? max(dot(uLevel, uCentre - q) / rise, 0.0) : 1e5;
    float t = min(wall, min(base, top));
    q += d * t;
    kept *= exp(-uSigma * t);
    if (t == top) {
      vec3 n = surfaceFor(q, d, 1.0);
      vec3 out_ = refract(d, -n, ${WATER.toFixed(3)});
      if (dot(out_, out_) > 0.0) return kept * beyond(q + out_ * toWall(q, out_), out_);
      d = reflect(d, n);
      if (dot(d, uLevel) > 0.0) d = reflect(d, uLevel);
      q -= uLevel * uVessel.x * 4e-3;
    } else if (t == base) {
      // Seen this flat, the base of the glass is a mirror.
      kept *= 0.8;
      // Dished, not flat: the moulded floor rounds up into the wall.
      vec2 r = (q.xz - uCentre.xz) / uVessel.x;
      d = reflect(d, normalize(vec3(-r.x, 1.0, -r.y) * vec3(0.5, 1.0, 0.5) * vec3(dot(r, r), 1.0, dot(r, r))));
      d.y = abs(d.y);
      q.y = uVessel.y + uVessel.x * 2e-3;
    } else {
      vec3 n = radial(q);
      vec3 out_ = refract(d, -n, ${WATER.toFixed(3)});
      if (dot(out_, out_) > 0.0) return kept * beyond(q, out_);
      d = reflect(d, n);
      q -= n * uVessel.x * 1e-3;
    }
  }
  return kept * studioAt(d);
}

/* A ray in the air above the liquid. Alpha 0: it never meets the liquid. */
vec4 overLiquid(vec3 q, vec3 d) {
  float fall = dot(uLevel, d);
  if (fall > -1e-4) return vec4(0.0);
  float t = dot(uLevel, uCentre - q) / fall;
  if (t < 0.0 || t > toWall(q, d)) return vec4(0.0);
  q += d * t;
  vec3 n = surfaceFor(q, d, -1.0);
  float facing = clamp(-dot(d, n), 0.0, 1.0);
  float mirror = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
  vec3 up = reflect(d, n);
  vec3 seen = beyond(q + up * toWall(q, up), up) + studioAt(up) * 0.15;
  return vec4(mix(throughLiquid(q - uLevel * uVessel.x * 4e-3, refract(d, n, ${(1 / WATER).toFixed(4)})), seen, mirror), 1.0);
}

/* The filled vial, seen from outside. Falls back to what three made of it. */
vec3 filled(vec3 plain) {
  vec3 d = normalize(vAt - uEye);
  vec3 n = normalize(vFacing);
  float facing = -dot(d, n);
  // Taken before any branch: a derivative inside one is undefined.
  float soft = max(fwidth(dot(uLevel, vAt)), 1e-6);
  if (facing <= 0.0) return plain;
  vec3 g = refract(d, n, ${(1 / GLASS).toFixed(4)});
  vec2 p = vAt.xz - uCentre.xz;
  float a = max(dot(g.xz, g.xz), 1e-6);
  float b = dot(p, g.xz);
  float root = b * b - a * (dot(p, p) - uVessel.x * uVessel.x);
  float t = (-b - sqrt(max(root, 0.0))) / a;
  vec3 q = vAt + g * t;

  // The liquid with no picture in it: what is left once the light is scattered.
  vec3 pooled = pictureAt(uCentre - vec3(0.0, uVessel.x, 0.0), 4.0).rgb * exp(-uSigma * uVessel.x);
  float lost = 1.0 - (0.04 + 0.96 * pow(1.0 - facing, 5.0));

  if (root <= 0.0 || t < 0.0 || q.y < uVessel.y) {
    // Down in the heel: off the outer base, and up into the liquid's floor.
    if (vAt.y > uVessel.y + uVessel.x * 0.4) return plain;
    float drop = g.y < -1e-4 ? (uVessel.w - vAt.y) / g.y : 0.0;
    vec3 f = vAt + g * drop;
    vec3 h = vec3(g.x, abs(g.y), g.z);
    f += h * ((uVessel.y - f.y) / max(h.y, 1e-3));
    float off = length(f.xz - uCentre.xz) / uVessel.x;
    float under = mix(0.3, 0.8, smoothstep(1.0, 0.86, off));
    f.xz = uCentre.xz + (f.xz - uCentre.xz) * min(1.0, 0.95 / max(off, 1e-3));
    vec3 bent = refract(h, vec3(0.0, -1.0, 0.0), ${(GLASS / WATER).toFixed(4)});
    vec3 floor_ = dot(bent, bent) > 0.0 ? throughLiquid(f + vec3(0.0, uVessel.x * 2e-3, 0.0), bent) : studioAt(h) * 0.4;
    /* Thick, curved, moulded glass scatters what passes it. Seen from beneath,
       where rays rattle round the corner of the base, mostly that remains. */
    floor_ = mix(floor_, pooled * mix(0.3, 0.75, facing), smoothstep(-0.12, 0.12, g.y) * 0.72 + 0.12);
    return mix(plain * 0.7, floor_ * lost, under);
  }
  if (q.y > uVessel.z) return plain;

  vec3 inward = radial(q);
  float above = dot(uLevel, q - uCentre);
  float climb = uVessel.x * 0.11;

  vec3 dry = plain;
  vec3 air = refract(g, inward, ${GLASS.toFixed(1)});
  if (dot(air, air) > 0.0) {
    vec4 surface = overLiquid(q, air);
    dry = mix(plain, surface.rgb * lost, surface.a);
  } else {
    // The wall seen edge-on: the ray never gets in, and slides round it.
    vec3 round_ = reflect(g, inward);
    float below = smoothstep(uVessel.z, uVessel.z - uVessel.x * 0.5, q.y);
    dry = mix(plain, (studioAt(round_) * 0.5 + plain * 0.35) * lost, below);
  }

  float wet = smoothstep(soft, -soft, above - climb);
  if (wet <= 0.0) return dry;
  vec3 liquid = throughLiquid(q - uLevel * max(above + uVessel.x * 4e-3, 0.0), refract(g, inward, ${(GLASS / WATER).toFixed(4)})) * lost * mix(0.45, 1.0, smoothstep(0.0, 0.45, facing));
  // At the limb rays graze the wall and their picture breaks up; it goes even.
  liquid = mix(pooled * 0.4, liquid, smoothstep(0.18, 0.52, facing));
  // The meniscus: a sliver of liquid curling up the glass, dark with one glint.
  float lip = smoothstep(-soft, climb, above);
  vec3 curl = normalize(mix(uLevel, -inward, 0.35 + 0.5 * lip));
  vec3 glint = studioAt(reflect(g, curl));
  vec3 rim = liquid * mix(0.38, 1.0, smoothstep(0.35, 0.0, lip)) + glint * 0.35;
  rim += liquid * 1.3 * smoothstep(0.55, 0.8, lip) * smoothstep(1.0, 0.9, lip);
  liquid = mix(liquid, rim, smoothstep(0.0, 0.2, lip));
  return mix(dry, liquid, wet);
}

#endif
`;

const SHADE = /* glsl */ `
#ifndef FLIP_SIDED
  float square = abs(dot(normal, normalize(vViewPosition)));
  vec3 plainGlass = totalDiffuse * mix(uContour, 1.0, smoothstep(0.08, 0.72, square));
  /* The last sliver before the silhouette belongs to the rim: the mesh is a
     polygon there and the traced cylinder is not. */
  float rimward = -dot(normalize(vAt - uEye), normalize(vFacing));
  totalDiffuse = mix(plainGlass, filled(plainGlass), smoothstep(0.05, 0.24, rimward));
#endif
`;
