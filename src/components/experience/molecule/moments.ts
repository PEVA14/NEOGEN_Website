import { Color, Vector3 } from "three";

/**
 * ONE MOLECULE, SIX MOMENTS. 28 blue pieces are the peptide, 420 grey ones a
 * protein. Each moment gives every piece a place, a size and a colour, and the
 * scroll moves between them, so nothing is swapped: the reader watches the same
 * chain grow, change one piece, and meet a protein that folds and then crosses
 * a membrane seven times.
 *
 * A schematic: real amino acids are not spheres, and the fold is invented.
 */
export const PEPTIDE = 28;
export const PROTEIN = 420;
export const PIECES = PEPTIDE + PROTEIN;
export const MOMENTS = 6;

export const PEPTIDE_BLUE = new Color("#2f5dff");
const CHANGED = new Color("#eef0f3");
const GREY = new Color("#9ba1aa");

export interface Moment {
  position: Float32Array;
  radius: Float32Array;
  color: Color[];
  /** How far the camera stands, and the height it looks at. */
  distance: number;
  height: number;
  /** How much of the membrane is there. */
  membrane: number;
}

/** The same numbers every time, so the drawing never changes between visits. */
function sequence(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
}

/** A chain wound into a ball: a random walk, then pieces pushed apart and links kept. */
function folded(n: number, limit: number): Float32Array {
  const random = sequence(11);
  const v = new Float32Array(n * 3);
  const step = new Vector3();
  const at = new Vector3();
  for (let i = 0; i < n; i++) {
    step.set(random(), random(), random()).normalize().multiplyScalar(0.5);
    at.add(step);
    if (at.length() > limit) at.setLength(limit * 0.97);
    at.toArray(v, i * 3);
  }
  const move = (a: number, b: number, wanted: number, how: number, only: boolean) => {
    const dx = v[b] - v[a];
    const dy = v[b + 1] - v[a + 1];
    const dz = v[b + 2] - v[a + 2];
    const square = dx * dx + dy * dy + dz * dz;
    if (only && square >= wanted * wanted) return;
    const l = Math.sqrt(square) || 1e-3;
    const k = ((wanted - l) / l) * how;
    v[b] += dx * k;
    v[b + 1] += dy * k;
    v[b + 2] += dz * k;
    v[a] -= dx * k;
    v[a + 1] -= dy * k;
    v[a + 2] -= dz * k;
  };
  for (let pass = 0; pass < 60; pass++) {
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) move(i * 3, j * 3, 0.46, 0.42, true);
    for (let i = 1; i < n; i++) move((i - 1) * 3, i * 3, 0.44, 0.5, false);
    for (let i = 0; i < n * 3; i += 3)
      if (Math.hypot(v[i], v[i + 1], v[i + 2]) > limit)
        for (let k = 0; k < 3; k++) v[i + k] *= 0.965;
  }
  return v;
}

export function moments(): readonly Moment[] {
  const moment = (distance: number, height = 0, membrane = 0): Moment => ({
    position: new Float32Array(PIECES * 3),
    radius: new Float32Array(PIECES),
    color: Array.from({ length: PIECES }, (_, i) => (i < PEPTIDE ? PEPTIDE_BLUE : GREY)),
    distance,
    height,
    membrane,
  });
  const put = (m: Moment, i: number, x: number, y: number, z: number, r: number) => {
    m.position.set([x, y, z], i * 3);
    m.radius[i] = r;
  };
  const wave = (i: number, scale: number) => ({
    x: (i - (PEPTIDE - 1) / 2) * 0.34 * scale,
    y: Math.sin(i * 0.62) * 0.62 * scale,
    z: Math.cos(i * 0.62) * 0.62 * scale,
  });

  const one = moment(8.5);
  const three = moment(13.5);
  const changed = moment(13.5);
  const more = moment(23.5);
  const protein = moment(24);
  const meet = moment(20, 0.5, 1);

  for (let i = 0; i < PEPTIDE; i++) {
    put(one, i, i * 1.5, 0, 0, i ? 0 : 1.05);
    for (const m of [three, changed])
      put(m, i, (i - 1) * 1.72, i % 2 ? 0.22 : -0.12, 0, i < 3 ? 0.92 : 0);
    const long = wave(i, 1.15);
    put(more, i, long.x, long.y, long.z, 0.36);
    const far = wave(i, 0.5);
    put(protein, i, far.x * 0.62 - 3.5, far.y + far.z * 0.3 + 1.9, far.z + 1, 0.17);
    /* Coming down into the hollow. */
    const t = i / (PEPTIDE - 1);
    const turn = 0.42 + 0.35 * t;
    put(
      meet,
      i,
      Math.cos(i * 1.15) * turn + t * t * 0.9,
      -1.5 + t * 6.1,
      Math.sin(i * 1.15) * turn,
      0.235,
    );
  }
  changed.color[0] = CHANGED;

  const ball = folded(PROTEIN, 2.15);
  const pass = PROTEIN / 7;
  const loop = 9;
  for (let k = 0; k < PROTEIN; k++) {
    const i = PEPTIDE + k;
    const [x, y, z] = ball.subarray(k * 3, k * 3 + 3);
    for (const m of [one, three, changed, more]) put(m, i, 5 + x * 0.2, y * 0.2, z * 0.2 - 3, 0);
    put(protein, i, x * 1.25 + 1.6, y * 1.25, z * 1.25, 0.29);
    const out = Math.min(1, Math.hypot(x, y, z) / 2.1);
    protein.color[i] = GREY.clone().multiplyScalar(0.3 + 0.75 * out ** 2);

    /* Seven passes: a helix up, a helix down, standing in a ring. */
    const h = Math.min(6, Math.floor(k / pass));
    const j = k - h * pass;
    const stem = h < 6 ? pass - loop : pass;
    const sign = h % 2 ? -1 : 1;
    const around = k * 1.72;
    let angle = (h / 7) * Math.PI * 2 + 0.5;
    let up: number;
    let coil = 0.27;
    let ring = 2.05;
    if (j < stem) {
      up = sign * (j / (stem - 1) - 0.5) * 5.6;
      ring += up * 0.05;
    } else {
      const u = (j - stem + 0.7) / (loop + 0.4);
      angle += (u * Math.PI * 2) / 7;
      up = sign * (2.8 + Math.sin(u * Math.PI) * 0.75);
      coil = 0;
      ring += sign * 0.14;
    }
    put(
      meet,
      i,
      Math.cos(angle) * ring + Math.cos(around) * coil,
      up,
      Math.sin(angle) * ring + Math.sin(around) * coil,
      0.245,
    );
    meet.color[i] = GREY.clone().multiplyScalar(
      0.55 + 0.6 * Math.min(1, Math.max(0, (up + 0.6) / 3)),
    );
  }
  return [one, three, changed, more, protein, meet];
}
