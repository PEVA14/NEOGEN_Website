"use client";

import { Canvas, useLoader, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box3,
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Scene,
  SRGBColorSpace,
  Vector3,
  type BufferGeometry,
  type Camera,
  type Material,
  type Object3D,
  type RectAreaLight,
  type Texture,
  type WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

import { drawLabel, drawSheetLabel, labelSheet, layoutFromUvs, type StudioLabel } from "./label";

import {
  BACKLIGHT_DEPTH,
  backlightMaterial,
  finishMaterial,
  refractionOnly,
  studioEnvironment,
} from "./optics";
import type { StudioRig } from "./rig";

RectAreaLightUniformsLib.init();

/**
 * THE STUDIO — a product photograph of the real GLB, rendered.
 *
 * Not a live commerce component. This scene exists to produce STILLS: it is
 * mounted on a development-only page, allowed to be expensive (full-resolution
 * transmission, a mirrored reflection pass, 2× supersampling), and its frame is
 * captured to an image that the catalogue then shows as a plain `<img>`. No
 * card ever runs WebGL.
 *
 * The model is used exactly as shipped — geometry, UVs and the RETA label
 * texture are the asset's own. What the studio controls is everything a
 * photographer would: lens, camera height, the turn of the object, the lights,
 * the sweep, the floor, the materials' response, and the grade.
 */

/* ---- textures drawn once, on a 2D canvas --------------------------------- */

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext("2d")!, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The sweep: a cold pool of light behind the object, falling to near-black. */
function sweepTexture(rig: StudioRig): Texture {
  return canvasTexture(1024, (ctx, s) => {
    ctx.fillStyle = rig.sweep.edge;
    ctx.fillRect(0, 0, s, s);
    const c = new Color(rig.sweep.glow);
    const rgba = (a: number) =>
      `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
    // A wide, faint haze high in the frame: air, not a light.
    const haze = ctx.createRadialGradient(s / 2, s * 0.18, 0, s / 2, s * 0.18, s * 0.75);
    haze.addColorStop(0, rgba(rig.sweep.glowStrength * 0.28));
    haze.addColorStop(1, rgba(0));
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, s, s);
    // The pool: off-centre, behind the lit shoulder.
    const x = s * rig.sweep.glowX;
    const y = s * rig.sweep.glowY;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, s * 0.58);
    glow.addColorStop(0, rgba(rig.sweep.glowStrength));
    glow.addColorStop(0.3, rgba(rig.sweep.glowStrength * 0.5));
    glow.addColorStop(1, rgba(0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, s, s);
    // A faint horizon band where the floor meets the wall, so the object sits in
    // a space rather than floating in front of a gradient.
    const horizon = ctx.createLinearGradient(0, s * 0.6, 0, s);
    horizon.addColorStop(0, "rgba(0,0,0,0)");
    horizon.addColorStop(0.25, `rgba(0,0,0,${0.35 * rig.sweep.horizon})`);
    horizon.addColorStop(1, `rgba(0,0,0,${0.75 * rig.sweep.horizon})`);
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, s, s);
  });
}

/** A radial alpha falloff, white = opaque. Used for the floor and the shadow. */
function radialAlpha(stops: [number, number][]): Texture {
  const texture = canvasTexture(512, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    for (const [at, alpha] of stops) {
      const v = Math.round(alpha * 255);
      g.addColorStop(at, `rgb(${v},${v},${v})`);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  texture.colorSpace = "";
  return texture;
}

function Environment({ rig }: { rig: StudioRig }) {
  const gl = useThree((state) => state.gl);
  const texture = useMemo(() => studioEnvironment(gl, rig), [gl, rig]);
  const background = useMemo(() => sweepTexture(rig), [rig]);
  useEffect(
    () => () => {
      texture.dispose();
      background.dispose();
    },
    [texture, background],
  );
  return (
    <>
      <primitive object={texture} attach="environment" />
      {/* Screen-space sweep: no horizon edge, and the glass refracts it. */}
      <primitive object={background} attach="background" />
    </>
  );
}

/* ---- lights: what the object receives ------------------------------------ */

function Softboxes({ rig }: { rig: StudioRig }) {
  const refs = useRef<(RectAreaLight | null)[]>([]);
  useEffect(() => {
    refs.current.forEach((light) => light?.lookAt(0, 0, 0));
  }, []);
  return (
    <>
      {Object.values(rig.softboxes)
        .filter((box) => box.intensity > 0)
        .map((box, i) => (
          <rectAreaLight
            key={i}
            ref={(light) => {
              refs.current[i] = light;
            }}
            position={box.position}
            width={box.width}
            height={box.height}
            intensity={box.intensity}
            color={box.color}
          />
        ))}
    </>
  );
}

/* ---- the object ----------------------------------------------------------- */

function useStudioModel(
  modelPath: string,
  rig: StudioRig,
  label: StudioLabel | null,
  bare: boolean,
) {
  const gltf = useLoader(GLTFLoader, modelPath);
  const gl = useThree((state) => state.gl);

  return useMemo(() => {
    const root = gltf.scene.clone(true);
    // The upright object, for the ground/mask passes (the vial transition).
    root.userData.specimen = true;
    const box = new Box3().setFromObject(root);
    const size = box.getSize(new Vector3());
    const centre = box.getCenter(new Vector3());
    const scale = 1 / (size.y || 1);
    root.scale.setScalar(scale);
    root.position.set(-centre.x * scale, -centre.y * scale, -centre.z * scale);

    if (bare) {
      const paper: Object3D[] = [];
      root.traverse((child) => {
        if (!(child instanceof Mesh) || !(child.material instanceof MeshStandardMaterial)) return;
        if (/label|backing/i.test(child.material.name)) paper.push(child);
      });
      paper.forEach((part) => part.removeFromParent());
    }

    const materials: MeshStandardMaterial[] = [];
    /* The label sheet this render drew, if it drew one. */
    let sheet: HTMLCanvasElement | null = null;
    root.traverse((child) => {
      // glTF materials with no extension load as MeshStandardMaterial (the
      // label, the black top); only glass and aluminium are physical.
      if (!(child instanceof Mesh) || !(child.material instanceof MeshStandardMaterial)) return;
      const m = child.material.clone();
      child.material = m;
      materials.push(m);

      // Glass, cap, top and paper, tuned to the rig — shared with the live
      // viewer (`./optics`). Only the label's artwork is the studio's own.
      if (finishMaterial(child, m, rig, size.y) === "label") {
        // A product without printed artwork of its own wears its registry data
        // in the real label's layout (see `./label`).
        if (label) {
          const family =
            getComputedStyle(document.documentElement).getPropertyValue("--font-instrument-sans") ||
            "sans-serif";
          /* The calibration belongs to the MODEL's label mesh, so it is
             looked up from the path rather than passed down the tree. */
          /* Which way this mesh wraps its label, read off its own UVs. */
          const uv = child.geometry.getAttribute("uv");
          let uMin = 1;
          let uMax = 0;
          if (uv) {
            for (let i = 0; i < uv.count; i += 1) {
              uMin = Math.min(uMin, uv.getX(i));
              uMax = Math.max(uMax, uv.getX(i));
            }
          }
          const texture =
            layoutFromUvs(uMin, uMax) === "sheet"
              ? drawSheetLabel(label, family)
              : drawLabel(label, family, labelSheet(modelPath));
          m.map = texture;
          /* Kept so the sheet can be exported and baked into the model —
             see `scripts/export-label.mjs`. */
          if (texture.image instanceof HTMLCanvasElement) sheet = texture.image;
        }
        if (m.map) {
          m.map.anisotropy = gl.capabilities.getMaxAnisotropy();
          m.map.needsUpdate = true;
        }
      }
    });

    return { root, materials, sheet };
  }, [gltf, gl, rig, label, modelPath, bare]);
}

/**
 * BRIGHT-FIELD FLAGS, seen only through the glass.
 *
 * Two dark cards beside and behind the object. They draw ONLY while the
 * transmission target is bound, so the lens never sees them directly — the
 * sweep stays clean cream — but the glass edges, which bend the view sideways,
 * pick them up as the dark contour that makes clear glass read as glass on a
 * light set. The same pass-gating as `RefractionGround` on the live stage.
 *
 * Set-fixed, outside the object's yaw: turning the product must not swing a
 * flag into the middle of the glass.
 */
function RefractionFlags({ rig }: { rig: StudioRig }) {
  const flags = rig.refractionFlags;
  const material = useMemo(
    () => new MeshBasicMaterial({ color: new Color(flags?.color ?? "#000000"), toneMapped: false }),
    [flags?.color],
  );
  useEffect(() => () => material.dispose(), [material]);
  const gate = useCallback(
    (
      renderer: WebGLRenderer,
      _scene: Scene,
      _camera: Camera,
      _geometry: BufferGeometry,
      drawn: Material,
    ) => {
      const refractionPass = renderer.getRenderTarget() !== null;
      drawn.colorWrite = refractionPass;
      drawn.depthWrite = refractionPass;
    },
    [],
  );
  if (!flags) return null;
  return (
    <>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * flags.x, 0, flags.z]}
          material={material}
          onBeforeRender={gate}
        >
          <planeGeometry args={[flags.width, flags.height]} />
        </mesh>
      ))}
    </>
  );
}

/** The backlight card (`./optics`), where the studio stands it: fixed to the set. */
function RefractionBacklight({ rig }: { rig: StudioRig }) {
  const material = useMemo(() => backlightMaterial(rig), [rig]);
  useEffect(
    () => () => {
      material?.map?.dispose();
      material?.dispose();
    },
    [material],
  );
  if (!rig.backlight || !material) return null;
  return (
    <mesh position={[0, 0, -BACKLIGHT_DEPTH]} material={material} onBeforeRender={refractionOnly}>
      <planeGeometry args={[rig.backlight.width, rig.backlight.height]} />
    </mesh>
  );
}

function Subject({
  modelPath,
  rig,
  label,
  bare,
  onSheet,
}: {
  modelPath: string;
  rig: StudioRig;
  label: StudioLabel | null;
  bare: boolean;
  /** Hands the drawn label sheet up, so `window.__studio.label()` can export it. */
  onSheet?: (sheet: HTMLCanvasElement | null) => void;
}) {
  const { root, materials, sheet } = useStudioModel(modelPath, rig, label, bare);
  useEffect(() => {
    onSheet?.(sheet);
  }, [onSheet, sheet]);
  // The reflection is the same object, mirrored through the floor plane (y = -0.5).
  const mirror = useMemo(() => {
    // The vial transition: `root` is tagged as the specimen where it is
    // built; `clone` copies userData, so the reflection is untagged here — it
    // belongs to the set.
    const reflection = root.clone(true);
    reflection.userData.specimen = false;
    return reflection;
  }, [root]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  const floorAlpha = useMemo(
    () =>
      radialAlpha([
        [0, 1 - rig.floor.reflection],
        [0.22, 1 - rig.floor.reflection * 0.75],
        [0.38, 1 - rig.floor.reflection * 0.35],
        [0.55, 0.97],
        [0.75, 0.9],
        [1, 0],
      ]),
    [rig],
  );
  const shadowAlpha = useMemo(
    () =>
      radialAlpha([
        [0, rig.floor.shadow],
        [0.45, rig.floor.shadow * 0.75],
        [0.7, rig.floor.shadow * 0.25],
        [1, 0],
      ]),
    [rig],
  );

  return (
    <group rotation={[0, rig.yaw, 0]}>
      <primitive object={root} />
      <group position={[0, -1, 0]} scale={[1, -1, 1]}>
        <primitive object={mirror} />
      </group>
      {/*
       * The floor: darkens the reflection with distance and dissolves into the
       * sweep. `renderOrder` pins it AFTER the mirrored vial: the label is a
       * transparent material now (it has to be, to stay out of the glass's
       * refraction — see `labelMaterial.ts`), and left to depth sorting its
       * reflection drew on top of the floor at full strength instead of under it.
       */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={10}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial
          color={rig.floor.color}
          alphaMap={floorAlpha}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {/* Contact shadow: where the base meets the floor. */}
      <mesh position={[0, -0.499, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={11}>
        <planeGeometry args={[0.98, 0.98]} />
        <meshBasicMaterial
          color="#000000"
          alphaMap={shadowAlpha}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* ---- capture -------------------------------------------------------------- */

declare global {
  interface Window {
    __studio?: {
      ready: boolean;
      capture: () => string;
      /**
       * The drawn LABEL SHEET, for baking into a model.
       *
       * Null when the model wears its own printed label. Exported by
       * `scripts/export-label.mjs`, which hands it to `prepare-model.mjs
       * --label` — that is how a mock-up strip the product record cannot
       * support gets replaced in the served file rather than at render time.
       */
      label: () => string | null;
      /**
       * The vial transition — two extra passes of the SAME frame, from the
       * same camera, so they register with `capture()` to the pixel:
       *
       *   ground  — the set without the upright object. Its reflection and
       *             contact shadow stay: they belong to the floor, and they are
       *             what is left behind when the specimen is lifted away.
       *   mask    — the upright object alone, flat white on black: its
       *             silhouette, glass included, with an antialiased edge.
       *
       * `scripts/capture-specimen.mjs` combines them into a ground plate and a
       * cut-out specimen. See `components/vial-transition/`.
       */
      captureGround: () => string;
      captureMask: () => string;
    };
  }
}

/** The upright object the passes isolate — tagged in `Subject`. */
function findSpecimen(scene: Object3D): Object3D | null {
  let found: Object3D | null = null;
  scene.traverse((object) => {
    if (!found && object.userData.specimen === true) found = object;
  });
  return found;
}

/** Renders a settled frame and exposes it for capture. */
function Capture({ sheet }: { sheet: HTMLCanvasElement | null }) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    let frames = 0;
    let raf = 0;
    // A few frames so the transmission buffer and PMREM have settled.
    const tick = () => {
      invalidate();
      frames += 1;
      if (frames < 6) raf = requestAnimationFrame(tick);
      else
        window.__studio = {
          ready: true,
          capture: () => {
            gl.render(scene, camera);
            return gl.domElement.toDataURL("image/png");
          },
          label: () => sheet?.toDataURL("image/png") ?? null,
          captureGround: () => {
            const specimen = findSpecimen(scene);
            if (specimen) specimen.visible = false;
            gl.render(scene, camera);
            const data = gl.domElement.toDataURL("image/png");
            if (specimen) specimen.visible = true;
            return data;
          },
          captureMask: () => {
            const specimen = findSpecimen(scene);
            // Everything that is not the object, or on the path down to it,
            // is hidden; the object is drawn flat white with no tone mapping so
            // its interior is exactly 1 and only the edge is fractional.
            const hidden: Object3D[] = [];
            const keep = new Set<Object3D>();
            specimen?.traverseAncestors((a) => keep.add(a));
            specimen?.traverse((d) => keep.add(d));
            scene.traverse((object) => {
              if (object !== scene && !keep.has(object) && object.visible) {
                object.visible = false;
                hidden.push(object);
              }
            });
            const background = scene.background;
            const environment = scene.environment;
            const override = scene.overrideMaterial;
            const white = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
            scene.background = new Color(0x000000);
            scene.environment = null;
            scene.overrideMaterial = white;
            gl.render(scene, camera);
            const data = gl.domElement.toDataURL("image/png");
            scene.overrideMaterial = override;
            scene.environment = environment;
            scene.background = background;
            white.dispose();
            for (const object of hidden) object.visible = true;
            return data;
          },
        };
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.__studio = undefined;
    };
  }, [gl, scene, camera, invalidate, sheet]);
  return null;
}

function Aim({ target }: { target: [number, number, number] }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.lookAt(...target);
  }, [camera, target]);
  return null;
}

export default function StudioScene({
  modelPath,
  rig,
  label = null,
  bare = false,
  dpr = 2,
}: {
  modelPath: string;
  rig: StudioRig;
  /** Registry label data; null keeps the model's own printed label. */
  label?: StudioLabel | null;
  /** The container alone: no label, printed or drawn. */
  bare?: boolean;
  dpr?: number;
}) {
  const [sheet, setSheet] = useState<HTMLCanvasElement | null>(null);
  /* Stable, so Subject's effect fires on the SHEET changing and not on every
     render of the scene. */
  const onSheet = useCallback((next: HTMLCanvasElement | null) => setSheet(next), []);
  return (
    <Canvas
      dpr={dpr}
      frameloop="demand"
      camera={{ fov: rig.fov, position: rig.camera, near: 0.1, far: 40 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = rig.exposure;
        gl.transmissionResolutionScale = 1;
      }}
    >
      <Aim target={rig.target} />
      <Environment rig={rig} />
      <ambientLight intensity={0.04} />
      <Softboxes rig={rig} />
      {/* Fixed to the set, not to the object: a photographer's flags stay where
          they were put when the product is turned. */}
      <RefractionFlags rig={rig} />
      <RefractionBacklight rig={rig} />
      <Subject modelPath={modelPath} rig={rig} label={label} bare={bare} onSheet={onSheet} />
      <Capture sheet={sheet} />
    </Canvas>
  );
}
