import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderChunk,
  SRGBColorSpace,
  Vector3,
  type BufferGeometry,
  type Camera,
  type Material,
  type MeshStandardMaterial,
  type Texture,
  type WebGLRenderer,
} from "three";

import { finishCap } from "../capFinish";
import { isLabelMaterial, keepOutOfRefraction } from "../labelMaterial";

import { fillGlass } from "./liquid";
import type { StudioRig } from "./rig";

/**
 * THE OPTICS OF A RIG — shared by the studio that makes the stills and the
 * live viewer on the product pages and the homepage.
 *
 * They used to be tuned separately, and the live glass drifted: it kept a fixed
 * `thickness` written for a model ten times smaller than V4, so it bent almost
 * nothing and read as a flat, milky sheet beside the stills (owner,
 * 2026-09-29: "it ends up looking really milky and not reflect the light
 * well"). Both paths now read the same rig through this module, so a change
 * made for a still reaches the 3D, and the two cannot drift apart again.
 *
 * What stays per path: the studio's set (sweep, floor, flags) and the live
 * stage's own lights, backdrop and choreography. The backlight card is shared;
 * each path only decides where it stands.
 */

/**
 * The raw height, in its own units, of the container the glass was tuned on
 * (`reta-v2.glb`, 287.9 mm authored in metres). See `finishMaterial`.
 */
const TUNED_HEIGHT = 0.2879;

/* ---- the reflection map: what glass and metal see ------------------------ */

/** `keep` is `compileStudioEnvironment`'s: what it makes is not released. */
export function studioEnvironment(renderer: WebGLRenderer, rig: StudioRig, keep = false): Texture {
  const scene = new Scene();
  const room = new Mesh(new BoxGeometry(14, 14, 14), new MeshBasicMaterial({ side: BackSide }));
  (room.material as MeshBasicMaterial).color.set(rig.sweep.edge).multiplyScalar(rig.room);
  scene.add(room);

  // The cold wall behind the object, so the back of the glass reflects blue.
  const wall = new Mesh(new PlaneGeometry(10, 6), new MeshBasicMaterial());
  (wall.material as MeshBasicMaterial).color.set(rig.sweep.glow).multiplyScalar(0.22);
  wall.position.set(0, 0.4, -5);
  scene.add(wall);

  const diffuser = softboxFace();
  for (const box of Object.values(rig.softboxes)) {
    // Reflected panels are narrower than the diffuse lights they stand for: a
    // defined streak on the glass, where the light itself stays soft.
    const panel = new Mesh(
      new PlaneGeometry(box.width * 0.55, box.height),
      new MeshBasicMaterial(),
    );
    (panel.material as MeshBasicMaterial).color.set(box.color).multiplyScalar(box.reflection);
    (panel.material as MeshBasicMaterial).map = diffuser;
    // Pushed out along its own direction so it reads as a panel at a distance.
    const at = new Vector3(...box.position).multiplyScalar(1.8);
    panel.position.copy(at);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }

  // Negative fill: black cards for the metal and the glass rims to reflect.
  for (const card of rig.negativeFill ?? []) {
    const panel = new Mesh(new PlaneGeometry(card.width, card.height), new MeshBasicMaterial());
    (panel.material as MeshBasicMaterial).color.set("#000000");
    panel.position.copy(new Vector3(...card.position).multiplyScalar(1.8));
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }

  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.006, 0.1, 100, { size: 512 });
  if (keep) {
    target.dispose();
    return target.texture;
  }
  pmrem.dispose();
  diffuser?.dispose();
  scene.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      (object.material as MeshBasicMaterial).dispose();
    }
  });
  return target.texture;
}

/**
 * Asks for every program `studioEnvironment` will use, and draws nothing: the
 * same steps on a renderer whose `render` only compiles. What they made is kept
 * for the renderer's life, so each later map finds its programs there.
 */
export function compileStudioEnvironment(renderer: WebGLRenderer, rig: StudioRig): void {
  const compiler = Object.create(renderer) as WebGLRenderer;
  compiler.render = (scene, camera) => void renderer.compile(scene, camera);
  studioEnvironment(compiler, rig, true);
}

/**
 * A softbox's face as glass reflects it: brightest over the lamp, falling off
 * through the cloth to its edges. An even white card is what makes a rendered
 * highlight look cut out of paper.
 */
function softboxFace(): CanvasTexture | null {
  const s = 128;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const pixels = ctx.createImageData(s, s);
  const edge = (t: number, soft: number) => {
    const k = Math.min(1, Math.min(t, 1 - t) / soft);
    return k * k * (3 - 2 * k);
  };
  for (let y = 0; y < s; y += 1) {
    for (let x = 0; x < s; x += 1) {
      const u = (x + 0.5) / s;
      const v = (y + 0.5) / s;
      const lamp = 1 - 0.45 * Math.hypot((u - 0.5) * 1.5, v - 0.42);
      const value = 255 * lamp * edge(u, 0.16) * edge(v, 0.3);
      const i = (y * s + x) * 4;
      pixels.data.fill(value, i, i + 3);
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return new CanvasTexture(canvas);
}

/* ---- the materials' response ---------------------------------------------- */

export type FinishedAs = "glass" | "metal" | "plastic" | "liquid" | "label" | null;

/**
 * Tunes one of the model's materials to the rig, in place, and says what it
 * was. The caller owns the material — it must be a clone, never the cached
 * GLTF's own — and `rawHeight` is the model's height in its own units, before
 * any normalising scale.
 */
export function finishMaterial(
  mesh: Mesh,
  m: MeshStandardMaterial,
  rig: StudioRig,
  rawHeight: number,
): FinishedAs {
  const name = m.name.toLowerCase();

  if (m instanceof MeshPhysicalMaterial && m.transmission > 0) {
    // Clear glass: near-smooth, real volume, a whisper of cool tint so its
    // thick base reads as glass rather than as nothing.
    m.roughness = rig.materials.glass.roughness;
    /*
     * DEPTH IN THE MODEL'S OWN UNITS, scaled to its size. `thickness` is a
     * local-space length, and the root is normalised to a height of 1, so
     * the same number means ten times less glass on a model built ten
     * times larger. V4 is authored at 3.0 units tall where the jar the rig
     * was tuned on is 0.288, and it came out as a flat shell that bent
     * nothing. Scaling by the model's own height gives every container the
     * optical depth the approved jar has.
     *
     * A MODEL THAT STATES ITS OWN DEPTH KEEPS IT. V5 carries its wall in the
     * file (KHR_materials_volume), because it has something to see through the
     * glass — liquid, stopper, the back of the label — and the rig's deep solid
     * volume would bend the view straight past them.
     */
    if (m.thickness <= 0) {
      m.thickness = rig.materials.glass.thickness * (rawHeight / TUNED_HEIGHT);
    }
    m.ior = rig.materials.glass.ior;
    m.attenuationColor = new Color(rig.materials.glass.attenuation);
    m.attenuationDistance = 1.1;
    m.specularIntensity = 1;
    // Front-facing glass reflects ~4%: the softboxes must read through that.
    m.envMapIntensity = rig.materials.glass.reflect;
    if (!fillGlass(mesh, m, rig.materials.glass.contour)) {
      darkenWalls(m, rig.materials.glass.contour);
    }
    if (m.transmission === 1) skipMatteLight(m);
    return "glass";
  }

  if (m.metalness > 0.5) {
    /*
     * The cap: brushed aluminium, not grey plastic.
     *
     * Matched on METALNESS, not on the material's name. The name is what
     * an exporter or an asset tool renames without meaning to — one did,
     * and this branch fell through to the black-plastic one below, so the
     * catalogue card came back with a black cap on a silver vial.
     */
    m.metalness = 1;
    m.color = new Color(rig.materials.metal.color);
    // Spun-aluminium relief and grain, and the rig's roughness as its
    // average — see `capFinish.ts`.
    finishCap(mesh, m, rig.materials.metal.roughness);
    m.envMapIntensity = rig.materials.metal.reflect ?? 1.4;
    skipMatteLight(m);
    return "metal";
  }

  if (name.includes("black plastic")) {
    // The flip-off top: a deep gloss black that holds a crisp highlight.
    m.roughness = 0.1;
    m.envMapIntensity = 1.3;
    return "plastic";
  }

  // Never drawn: the glass's shader reads it and shows it (`./liquid`).
  if (name.includes("liquid")) return "liquid";

  if (name.includes("paper backing")) {
    shadeInside(m);
    return null;
  }

  if (name.includes("flip-off")) {
    // Moulded polypropylene: satin, with a soft sheen rather than a gloss.
    m.roughness = 0.34;
    m.envMapIntensity = 0.7;
    return "plastic";
  }

  if (isLabelMaterial(m)) {
    // Paper: matte, and the printed type kept sharp at an angle.
    m.roughness = rig.materials.label.roughness;
    m.envMapIntensity = 0.35;
    // Out of the glass's refraction image — see `labelMaterial.ts`.
    keepOutOfRefraction(m);
    return "label";
  }

  return null;
}

/**
 * HALF THE LAMPS' COST, AND NOTHING ELSE (2026-12-22). three integrates every
 * area light twice per pixel, once for the shine and once for matte light, and
 * the four lamps were a third of the vial's frame. Bare metal and fully clear
 * glass have no matte light: three multiplies it by zero, after working it out.
 */
function skipMatteLight(m: MeshStandardMaterial): void {
  const chunk = "lights_physical_pars_fragment";
  const lean = ShaderChunk[chunk].replace(
    /reflectedLight\.directDiffuse \+= lightColor \* material\.diffuseContribution \* LTC_Evaluate\([^;]*;/,
    "",
  );
  const before = m.onBeforeCompile;
  const key = m.customProgramCacheKey();
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(`#include <${chunk}>`, lean);
  };
  m.customProgramCacheKey = () => `${key}|no-matte`;
}

/**
 * THE INSIDE OF THE LABEL, which is most of what a vial shows from behind. It
 * is the lining of a tube: lit through the bare strip from the key's side, and
 * losing that light round the curve and down toward the base. Area lights with
 * no shadows gave it one even grey, and everything seen against it looked flat.
 */
function shadeInside(m: MeshStandardMaterial): void {
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `#include <opaque_fragment>
      vec3 lining = normalize(vNormal);
      float lit = dot(lining, normalize(vec3(-0.4, 0.1, 0.9)));
      gl_FragColor.rgb *= mix(0.1, 1.15, smoothstep(0.42, 1.0, lit));`,
    );
  };
  m.customProgramCacheKey = () => "label-inside";
}

/**
 * THE DARK CONTOUR. Near its silhouette the eye looks along the glass wall
 * rather than through it, and the wall swallows most of what is behind. three's
 * thin volume has no such path, so clear glass keeps one even grey up to its
 * edge; this takes the transmitted light down there. Reflections are added
 * after it and untouched, so the bright rim sits against a dark one.
 */
function darkenWalls(m: MeshPhysicalMaterial, contour: number): void {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uContour = { value: contour };
    shader.fragmentShader = `uniform float uContour;\n${shader.fragmentShader}`.replace(
      "#include <transmission_fragment>",
      `#include <transmission_fragment>
      totalDiffuse *= mix(
        uContour, 1.0,
        smoothstep(0.08, 0.72, abs(dot(normal, normalize(vViewPosition))))
      );`,
    );
  };
  m.customProgramCacheKey = () => "vial-glass";
}

/* ---- the backlight: what the glass sees through itself ------------------- */

/**
 * How far behind the object's centre the backlight card stands, in the
 * object's own height (it is normalised to 1 in both paths).
 */
export const BACKLIGHT_DEPTH = 0.6;

/**
 * DARK-FIELD BACKLIGHT, seen only through the glass — see `StudioRig.backlight`.
 *
 * An opaque card just behind the object: its centre lit, falling to the set's
 * edge colour. Drawn only in the transmission pass (`refractionOnly`), so the
 * lens never sees it and the set around the object is unchanged; only what the
 * glass shows is. Without it clear glass on a dark set shows the dark — or, on
 * the homepage, the world's saturated pool — straight through its body, and
 * reads as black or blue glass instead of clear. Null for a rig without one.
 */
export function backlightMaterial(rig: StudioRig): MeshBasicMaterial | null {
  const backlight = rig.backlight;
  if (!backlight) return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const s = canvas.width;
  ctx.fillStyle = rig.sweep.edge;
  ctx.fillRect(0, 0, s, s);
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, backlight.color);
  // Eased, not a plateau: the falloff across the body is what models it round.
  const middle = new Color(backlight.color).lerp(new Color(rig.sweep.edge), 0.5);
  g.addColorStop(0.5, `#${middle.getHexString()}`);
  g.addColorStop(1, rig.sweep.edge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return new MeshBasicMaterial({ map, toneMapped: false });
}

/**
 * `onBeforeRender` for anything the glass should see and the lens should not.
 *
 * The transmission pass renders into its own target; the main pass renders to
 * the canvas, where the target is null. Toggles the material three is about to
 * draw with — the one it hands to the callback.
 */
export function refractionOnly(
  renderer: WebGLRenderer,
  _scene: Scene,
  _camera: Camera,
  _geometry: BufferGeometry,
  drawn: Material,
): void {
  const refractionPass = renderer.getRenderTarget() !== null;
  drawn.colorWrite = refractionPass;
  drawn.depthWrite = refractionPass;
}
