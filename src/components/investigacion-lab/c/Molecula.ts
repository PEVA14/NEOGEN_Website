import {
  CanvasTexture, Color, CylinderGeometry, Fog, Group, InstancedMesh, Matrix4, MeshMatcapMaterial, PerspectiveCamera, Quaternion,
  RepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer,
} from "three";

/**
 * ONE MOLECULE, SIX MOMENTS. 28 blue pieces are the peptide, 420 grey ones a
 * protein. Every moment gives each piece a place, a size and a colour, and the
 * scroll moves between them, so nothing is ever swapped: the reader watches the
 * same chain grow, change one piece, fold, and cross a membrane seven times.
 * A schematic: real amino acids are not spheres, and the fold is invented.
 */
const AZUL = 28, GRIS = 420, TODO = AZUL + GRIS, N_MOMENTOS = 6;
const azul = new Color("#2f5dff"), otra = new Color("#eef0f3"), gris = new Color("#9ba1aa");

interface Momento { p: Float32Array; r: Float32Array; c: Color[]; camara: number; mira: number; membrana: number }

/** How an electron microscope draws a solid: no lamp, dark where it faces you, bright where the surface turns away. Painted once, used by every piece. */
function brillo(): CanvasTexture {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [t, v] of [[0, 92], [0.45, 104], [0.72, 138], [0.88, 196], [0.97, 250], [1, 255]] as const) g.addColorStop(t, `rgb(${v} ${v} ${v})`);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const a = x.createLinearGradient(0, 20, 0, 256); a.addColorStop(0, "rgb(255 255 255 / 0.3)"); a.addColorStop(0.45, "rgb(255 255 255 / 0)"); a.addColorStop(0.5, "rgb(0 0 0 / 0)"); a.addColorStop(1, "rgb(0 0 0 / 0.72)");
  x.fillStyle = a; x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
function grano(): CanvasTexture {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; let s = 5; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const r = 2 + az() * 7, px = az() * 256, py = az() * 256, v = az() > 0.5 ? 255 : 0; for (const dx of [0, 256, -256]) { const g = x.createRadialGradient(px + dx, py, 0, px + dx, py, r); g.addColorStop(0, `rgb(${v} ${v} ${v} / 0.16)`); g.addColorStop(1, `rgb(${v} ${v} ${v} / 0)`); x.fillStyle = g; x.fillRect(px + dx - r, py - r, r * 2, r * 2); } }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(2, 1); return t;
}

function ovillo(n: number, R: number): Vector3[] {
  let sem = 11; const az = () => ((sem = (sem * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const v: Vector3[] = []; let a = new Vector3(0, 0, 0);
  for (let i = 0; i < n; i++) { const b = a.clone().add(new Vector3(az(), az(), az()).normalize().multiplyScalar(0.5)); if (b.length() > R) b.setLength(R * 0.97); v.push(b); a = b; }
  const d = new Vector3();
  for (let k = 0; k < 70; k++) {
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const min = 0.46; d.subVectors(v[j], v[i]); const l = d.length() || 1e-3; if (l >= min) continue;
      d.multiplyScalar(((min - l) / l) * 0.42); v[j].add(d); v[i].sub(d);
    }
    for (let i = 1; i < n; i++) { d.subVectors(v[i], v[i - 1]); const l = d.length() || 1e-3; d.multiplyScalar(((l - 0.44) / l) * 0.5); v[i].sub(d); v[i - 1].add(d); }
    for (const p of v) if (p.length() > R) p.multiplyScalar(0.965);
  }
  return v;
}

function momentos(): Momento[] {
  const nuevo = (camara: number, mira = 0, membrana = 0): Momento => ({ p: new Float32Array(TODO * 3), r: new Float32Array(TODO), c: Array.from({ length: TODO }, (_, i) => (i < AZUL ? azul : gris)), camara, mira, membrana });
  const pon = (m: Momento, i: number, x: number, y: number, z: number, r: number) => { m.p[i * 3] = x; m.p[i * 3 + 1] = y; m.p[i * 3 + 2] = z; m.r[i] = r; };
  const M = [nuevo(8.5), nuevo(13.5), nuevo(13.5), nuevo(21), nuevo(24), nuevo(20, 0.5, 1)];
  const bola = ovillo(GRIS, 2.15);
  const onda = (k: number, esc: number): [number, number, number] => [(k - (AZUL - 1) / 2) * 0.34 * esc, Math.sin(k * 0.62) * 0.62 * esc, Math.cos(k * 0.62) * 0.62 * esc];
  for (let i = 0; i < AZUL; i++) {
    pon(M[0], i, i * 1.5, 0, 0, i ? 0 : 1.05);
    for (const m of [M[1], M[2]]) pon(m, i, (i - 1) * 1.72, i % 2 ? 0.22 : -0.12, 0, i < 3 ? 0.92 : 0);
    pon(M[3], i, ...onda(i, 1.15), 0.36);
    const [x, y, z] = onda(i, 0.5); pon(M[4], i, x * 0.62 - 3.5, y + z * 0.3 + 1.9, z + 1, 0.17);
    /* docked: the chain comes down into the hollow */
    const t = i / (AZUL - 1); pon(M[5], i, Math.cos(i * 1.15) * (0.42 + 0.35 * t) + t * t * 0.9, -1.5 + t * 6.1, Math.sin(i * 1.15) * (0.42 + 0.35 * t), 0.235);
  }
  M[2].c[0] = otra;
  const porPaso = GRIS / 7, lazo = 9;
  for (let k = 0; k < GRIS; k++) {
    const i = AZUL + k, b = bola[k];
    for (let m = 0; m < 4; m++) pon(M[m], i, 5 + b.x * 0.2, b.y * 0.2, b.z * 0.2 - 3, 0);
    pon(M[4], i, b.x * 1.25 + 1.6, b.y * 1.25, b.z * 1.25, 0.29);
    M[4].c[i] = gris.clone().multiplyScalar(0.3 + 0.75 * Math.min(1, b.length() / 2.1) ** 2);
    /* seven passes: a helix up, a helix down, standing in a ring */
    const h = Math.min(6, Math.floor(k / porPaso)), j = k - h * porPaso, tallo = h < 6 ? porPaso - lazo : porPaso, signo = h % 2 ? -1 : 1, g = k * 1.72;
    let ang = (h / 7) * Math.PI * 2 + 0.5, y: number, ro = 0.27, R = 2.05;
    if (j < tallo) { y = signo * (j / (tallo - 1) - 0.5) * 5.6; R += y * 0.05; }
    else { const u = (j - tallo + 0.7) / (lazo + 0.4); ang += (u * Math.PI * 2) / 7; y = signo * (2.8 + Math.sin(u * Math.PI) * 0.75); ro = 0; R += signo * 0.14; }
    pon(M[5], i, Math.cos(ang) * R + Math.cos(g) * ro, y, Math.sin(ang) * R + Math.sin(g) * ro, 0.245);
    M[5].c[i] = gris.clone().multiplyScalar(0.55 + 0.6 * Math.min(1, Math.max(0, (y + 0.6) / 3)));
  }
  return M;
}

export interface Motor { pon: (z: number) => void; fuera: () => void }

/** Returns null where there is no WebGL; the page then keeps its text and a still picture. */
export function monta(caja: HTMLElement, quieto: boolean): Motor | null {
  let r: WebGLRenderer;
  try { r = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  caja.prepend(r.domElement); r.domElement.setAttribute("aria-hidden", "true"); r.setClearColor("#050608");
  const escena = new Scene(); const niebla = new Fog("#050608", 14, 34); escena.fog = niebla;
  const cam = new PerspectiveCamera(30, 1, 0.1, 80), grupo = new Group(); escena.add(grupo);
  const luz = brillo(), rugoso = grano(), mat = new MeshMatcapMaterial({ matcap: luz, bumpMap: rugoso, bumpScale: 3.2 }), esfera = new SphereGeometry(1, 40, 26);
  const bolas = new InstancedMesh(esfera, mat, TODO), barras = new InstancedMesh(new CylinderGeometry(1, 1, 1, 10), mat, TODO);
  bolas.frustumCulled = barras.frustumCulled = false; grupo.add(bolas, barras);
  const suelo: [number, number, number][] = [];
  for (let a = -19; a <= 19; a++) for (let b = -19; b <= 19; b++) { const x = a * 0.78 + (b % 2 ? 0.39 : 0), z = b * 0.68, d = Math.hypot(x, z); if (d > 3 && d < 14) suelo.push([x, z, d]); }
  const lip = new InstancedMesh(esfera, new MeshMatcapMaterial({ matcap: luz, bumpMap: rugoso, bumpScale: 3.2, color: "#646a74" }), suelo.length * 2); lip.frustumCulled = false; grupo.add(lip);
  const M = momentos(), mx = new Matrix4(), q = new Quaternion(), arriba = new Vector3(0, 1, 0), a = new Vector3(), b = new Vector3(), d = new Vector3(), e = new Vector3(), col = new Color();
  const P = Array.from({ length: TODO }, () => new Vector3()), R = new Float32Array(TODO);
  let meta = 0, z = 0, giro = 0, metaGiro = 0, id = 0, visible = true, ancho = 1, t0 = performance.now();

  const dibuja = () => {
    const k = Math.min(N_MOMENTOS - 2, Math.floor(z)), A = M[k], B = M[k + 1], f = z - k;
    for (let i = 0; i < TODO; i++) {
      /* each piece leaves a little after the one before it, so the chain is laid down in order */
      const retraso = (i < AZUL ? i / AZUL : (i - AZUL) / GRIS) * 0.5, u = Math.min(1, Math.max(0, (f * 1.5 - retraso) / 1)), s = u * u * (3 - 2 * u), j = i * 3;
      P[i].set(A.p[j] + (B.p[j] - A.p[j]) * s, A.p[j + 1] + (B.p[j + 1] - A.p[j + 1]) * s, A.p[j + 2] + (B.p[j + 2] - A.p[j + 2]) * s); R[i] = A.r[i] + (B.r[i] - A.r[i]) * s;
      mx.makeScale(R[i], R[i], R[i]).setPosition(P[i]); bolas.setMatrixAt(i, mx); bolas.setColorAt(i, col.copy(A.c[i]).lerp(B.c[i], s));
      const ant = i - 1, une = i !== 0 && i !== AZUL; 
      if (une) { a.copy(P[ant]); b.copy(P[i]); d.subVectors(b, a); const l = d.length(), g = Math.min(R[i], R[ant]) * 0.42; q.setFromUnitVectors(arriba, d.normalize()); mx.compose(e.addVectors(a, b).multiplyScalar(0.5), q, d.set(g, l, g)); } else mx.makeScale(0, 0, 0);
      barras.setMatrixAt(i, mx); barras.setColorAt(i, i < AZUL ? azul : gris);
    }
    bolas.instanceMatrix.needsUpdate = barras.instanceMatrix.needsUpdate = true; if (bolas.instanceColor) bolas.instanceColor.needsUpdate = true; if (barras.instanceColor) barras.instanceColor.needsUpdate = true;
    const mem = A.membrana + (B.membrana - A.membrana) * f; lip.visible = mem > 0.02;
    if (lip.visible) { suelo.forEach(([x, y, dist], i) => { const s = Math.min(1, Math.max(0, mem * 2.1 - dist / 12)) * 0.42; mx.makeScale(s, s, s).setPosition(x, 1.05, y); lip.setMatrixAt(i * 2, mx); mx.makeScale(s, s, s).setPosition(x, -1.05, y); lip.setMatrixAt(i * 2 + 1, mx); }); lip.instanceMatrix.needsUpdate = true; }
    const suave = f * f * (3 - 2 * f), estrecho = ancho < 0.8, lejos = (A.camara + (B.camara - A.camara) * suave) * (estrecho ? 1.5 + 0.5 * Math.max(0, 1 - Math.abs(z - 3)) : 1), alto = (A.mira + (B.mira - A.mira) * suave);
    niebla.near = lejos * 0.82; niebla.far = lejos * (1.9 - 0.25 * mem);
    cam.position.set(0, alto + lejos * (0.1 + 0.24 * mem), lejos); cam.lookAt(0, alto, 0);
    /* the molecule sits to the right of the text, or above it on a phone */
    cam.setViewOffset(1000 * ancho, 1000, estrecho ? 0 : -215 * ancho, estrecho ? 190 : 0, 1000 * ancho, 1000);
    /* up to the protein the chain only sways, so it never swings in front of the text */
    const libre = Math.min(1, Math.max(0, z - 3)); grupo.rotation.y = Math.sin(giro * 1.6) * 0.5 * (1 - libre) + giro * libre; r.render(escena, cam);
  };
  const cuadro = (t: number) => {
    const dt = Math.min(50, t - t0); t0 = t; const k = quieto ? 1 : 1 - Math.pow(0.0025, dt / 1000);
    z += (meta - z) * k; if (!quieto) metaGiro += dt * 0.00009; giro += (metaGiro - giro) * (quieto ? 1 : 0.14);
    dibuja(); id = visible && !quieto ? requestAnimationFrame(cuadro) : 0;
  };
  const pide = () => { if (!id) { t0 = performance.now(); id = requestAnimationFrame(cuadro); } };
  const ro = new ResizeObserver(() => { const w = caja.clientWidth, h = caja.clientHeight; ancho = w / h; r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(w, h, false); cam.aspect = ancho; cam.updateProjectionMatrix(); pide(); }); ro.observe(caja);
  const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible) pide(); }); io.observe(caja);
  let x0: number | null = null;
  const baja = (ev: PointerEvent) => { x0 = ev.clientX; }, mueve = (ev: PointerEvent) => { if (x0 === null) return; metaGiro += (ev.clientX - x0) * 0.009; x0 = ev.clientX; pide(); }, sube = () => { x0 = null; };
  caja.addEventListener("pointerdown", baja); window.addEventListener("pointermove", mueve); window.addEventListener("pointerup", sube); window.addEventListener("pointercancel", sube);
  return {
    pon: (v) => { meta = Math.min(N_MOMENTOS - 1, Math.max(0, quieto ? Math.round(v) : v)); pide(); },
    fuera: () => { cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); caja.removeEventListener("pointerdown", baja); window.removeEventListener("pointermove", mueve); window.removeEventListener("pointerup", sube); window.removeEventListener("pointercancel", sube); esfera.dispose(); mat.dispose(); barras.geometry.dispose(); lip.material.dispose(); luz.dispose(); rugoso.dispose(); r.dispose(); r.domElement.remove(); },
  };
}
