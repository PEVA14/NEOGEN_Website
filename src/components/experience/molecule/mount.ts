import {
  CanvasTexture,
  Color,
  CylinderGeometry,
  Fog,
  Group,
  InstancedMesh,
  Matrix4,
  MeshMatcapMaterial,
  PerspectiveCamera,
  Quaternion,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";

import { MOMENTS, moments, PEPTIDE, PEPTIDE_BLUE, PIECES, PROTEIN } from "./moments";

/**
 * THE MOLECULE OF THE PEPTIDE ARTICLE. Plain three rather than a React scene:
 * it is two instanced meshes moved by one number, and nothing in it is state.
 * It draws only when that number or the reader's hand moves it; at rest it
 * costs nothing. The stills beside it (`/images/research/peptide-*`) are the
 * same scene, and are what is seen without WebGL, without script or with
 * reduced motion.
 */
export interface Molecule {
  /** Where in the six moments, 0 to 5, fractions between. */
  set: (moment: number) => void;
  dispose: () => void;
}

const NIGHT = "#050608";

/** How an electron microscope draws a solid: no lamp, dark where it faces you, bright where the surface turns away. */
function sheen(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ink = canvas.getContext("2d")!;
  const round = ink.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, v] of [
    [0, 92],
    [0.45, 104],
    [0.72, 138],
    [0.88, 196],
    [0.97, 250],
    [1, 255],
  ])
    round.addColorStop(at, `rgb(${v} ${v} ${v})`);
  ink.fillStyle = round;
  ink.fillRect(0, 0, 256, 256);
  const fall = ink.createLinearGradient(0, 20, 0, 256);
  fall.addColorStop(0, "rgb(255 255 255 / 0.3)");
  fall.addColorStop(0.45, "rgb(255 255 255 / 0)");
  fall.addColorStop(0.5, "rgb(0 0 0 / 0)");
  fall.addColorStop(1, "rgb(0 0 0 / 0.72)");
  ink.fillStyle = fall;
  ink.fillRect(0, 0, 256, 256);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The fine unevenness of the surface. */
function grain(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ink = canvas.getContext("2d")!;
  let seed = 5;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ink.fillStyle = "#808080";
  ink.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const r = 2.5 + random() * 9;
    const x = random() * 256;
    const y = random() * 256;
    const v = random() > 0.5 ? 255 : 0;
    for (const wrap of [0, 256, -256]) {
      if (x + wrap + r < 0 || x + wrap - r > 256) continue;
      const spot = ink.createRadialGradient(x + wrap, y, 0, x + wrap, y, r);
      spot.addColorStop(0, `rgb(${v} ${v} ${v} / 0.16)`);
      spot.addColorStop(1, `rgb(${v} ${v} ${v} / 0)`);
      ink.fillStyle = spot;
      ink.fillRect(x + wrap - r, y - r, r * 2, r * 2);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Null where the browser gives no context; the page then keeps its stills. */
export function mountMolecule(box: HTMLElement, onReady: () => void): Molecule | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  renderer.setClearColor(NIGHT);
  box.prepend(canvas);

  const scene = new Scene();
  const fog = new Fog(NIGHT, 14, 34);
  scene.fog = fog;
  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  const all = new Group();
  scene.add(all);

  const matcap = sheen();
  const bumpMap = grain();
  const material = new MeshMatcapMaterial({ matcap, bumpMap, bumpScale: 3.2 });
  const lipid = new MeshMatcapMaterial({ matcap, bumpMap, bumpScale: 3.2, color: "#646a74" });
  /* The peptide's pieces are seen from close; the protein's and the membrane's never are. */
  const near = new SphereGeometry(1, 56, 36);
  const middle = new SphereGeometry(1, 22, 15);
  const small = new SphereGeometry(1, 16, 11);
  const rod = new CylinderGeometry(1, 1, 1, 10);

  const floor: { x: number; z: number; from: number }[] = [];
  for (let a = -19; a <= 19; a++)
    for (let b = -19; b <= 19; b++) {
      const x = a * 0.78 + (b % 2 ? 0.39 : 0);
      const z = b * 0.68;
      const from = Math.hypot(x, z);
      if (from > 3 && from < 14) floor.push({ x, z, from });
    }

  const peptide = new InstancedMesh(near, material, PEPTIDE);
  const protein = new InstancedMesh(middle, material, PROTEIN);
  const rods = new InstancedMesh(rod, material, PIECES);
  const membrane = new InstancedMesh(small, lipid, floor.length * 2);
  for (const mesh of [peptide, protein, rods, membrane]) {
    mesh.frustumCulled = false;
    all.add(mesh);
  }

  const states = moments();
  const matrix = new Matrix4();
  const spin = new Quaternion();
  const up = new Vector3(0, 1, 0);
  const along = new Vector3();
  const centre = new Vector3();
  const size = new Vector3();
  const color = new Color();
  const grey = new Color("#9ba1aa");
  const at = Array.from({ length: PIECES }, () => new Vector3());
  const radius = new Float32Array(PIECES);

  let target = 0;
  let now = 0;
  let turnTo = 0;
  let turn = 0;
  let frame = 0;
  let last = 0;
  let aspect = 1;
  /** The molecule above the words instead of beside them: the stylesheet decides (`--above`). */
  let narrow = false;
  let visible = true;
  let ready = false;
  let placed = -1;

  const place = () => {
    const k = Math.min(MOMENTS - 2, Math.floor(now));
    const a = states[k];
    const b = states[k + 1];
    const f = now - k;
    for (let i = 0; i < PIECES; i++) {
      /* Each piece leaves a little after the one before it, so the chain is laid down in order. */
      const late = (i < PEPTIDE ? i / PEPTIDE : (i - PEPTIDE) / PROTEIN) * 0.5;
      const s = smooth(clamp(f * 1.5 - late));
      const j = i * 3;
      at[i].set(
        mix(a.position[j], b.position[j], s),
        mix(a.position[j + 1], b.position[j + 1], s),
        mix(a.position[j + 2], b.position[j + 2], s),
      );
      const r = (radius[i] = mix(a.radius[i], b.radius[i], s));
      const mesh = i < PEPTIDE ? peptide : protein;
      const own = i < PEPTIDE ? i : i - PEPTIDE;
      mesh.setMatrixAt(own, matrix.makeScale(r, r, r).setPosition(at[i]));
      mesh.setColorAt(own, color.copy(a.color[i]).lerp(b.color[i], s));

      if (i === 0 || i === PEPTIDE) matrix.makeScale(0, 0, 0);
      else {
        along.subVectors(at[i], at[i - 1]);
        const length = along.length();
        const thick = Math.min(r, radius[i - 1]) * 0.42;
        centre.addVectors(at[i], at[i - 1]).multiplyScalar(0.5);
        spin.setFromUnitVectors(up, along.normalize());
        matrix.compose(centre, spin, size.set(thick, length, thick));
      }
      rods.setMatrixAt(i, matrix);
      rods.setColorAt(i, i < PEPTIDE ? PEPTIDE_BLUE : grey);
    }
    for (const mesh of [peptide, protein, rods]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    /* Nothing that has no size yet is sent to be drawn. */
    protein.visible = now > 3;
    const there = mix(a.membrane, b.membrane, f);
    membrane.visible = there > 0.02;
    if (membrane.visible) {
      floor.forEach(({ x, z, from }, i) => {
        const s = clamp(there * 2.1 - from / 12) * 0.42;
        membrane.setMatrixAt(i * 2, matrix.makeScale(s, s, s).setPosition(x, 1.05, z));
        membrane.setMatrixAt(i * 2 + 1, matrix.makeScale(s, s, s).setPosition(x, -1.05, z));
      });
      membrane.instanceMatrix.needsUpdate = true;
    }
  };

  const draw = () => {
    if (placed !== now) {
      place();
      placed = now;
    }
    const k = Math.min(MOMENTS - 2, Math.floor(now));
    const a = states[k];
    const b = states[k + 1];
    const f = now - k;
    const there = mix(a.membrane, b.membrane, f);
    const fit = narrow
      ? 1.5 + 0.5 * Math.max(0, 1 - Math.abs(now - 3.4) / 1.4) + 0.25 * Math.max(0, 1 - now)
      : Math.max(1, 1.62 / aspect);
    const distance = mix(a.distance, b.distance, smooth(f)) * fit;
    const height = mix(a.height, b.height, smooth(f));
    fog.near = distance * 0.82;
    fog.far = distance * (1.9 - 0.25 * there);
    camera.position.set(0, height + distance * (0.1 + 0.24 * there), distance);
    camera.lookAt(0, height, 0);
    /* To the right of the text, or above it on a phone: `--x` and `--y` of the stills. */
    const w = 1000 * aspect;
    camera.setViewOffset(w, 1000, narrow ? 0 : -0.215 * w, narrow ? 190 : 0, w, 1000);
    /* A flat chain only leans to the hand; a body turns all the way round. */
    const free = clamp(now - 3);
    all.rotation.y = Math.sin(turn) * 0.5 * (1 - free) + turn * free;
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  };

  const tick = (time: number) => {
    const dt = last ? Math.min(50, time - last) : 16;
    last = time;
    const ease = 1 - Math.pow(0.0025, dt / 1000);
    now = Math.abs(target - now) < 0.0006 ? target : now + (target - now) * ease;
    turn = Math.abs(turnTo - turn) < 0.0006 ? turnTo : turn + (turnTo - turn) * 0.18;
    draw();
    frame = visible && (now !== target || turn !== turnTo) ? requestAnimationFrame(tick) : 0;
  };
  const ask = () => {
    if (frame || !visible) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  };

  const resized = new ResizeObserver(() => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    narrow = getComputedStyle(box).getPropertyValue("--above").trim() === "1";
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    ask();
  });
  resized.observe(box);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    ask();
  });
  seen.observe(box);

  let from: number | null = null;
  const down = (event: PointerEvent) => {
    if (event.button === 0) from = event.clientX;
  };
  const moved = (event: PointerEvent) => {
    if (from === null) return;
    turnTo += (event.clientX - from) * 0.009;
    from = event.clientX;
    ask();
  };
  const released = () => {
    from = null;
  };
  box.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", moved, { passive: true });
  window.addEventListener("pointerup", released);
  window.addEventListener("pointercancel", released);

  return {
    set: (moment) => {
      target = Math.min(MOMENTS - 1, Math.max(0, moment));
      if (!ready) now = target;
      ask();
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      resized.disconnect();
      seen.disconnect();
      box.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", moved);
      window.removeEventListener("pointerup", released);
      window.removeEventListener("pointercancel", released);
      for (const mesh of [peptide, protein, rods, membrane]) mesh.dispose();
      for (const part of [near, middle, small, rod, material, lipid, matcap, bumpMap])
        part.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
