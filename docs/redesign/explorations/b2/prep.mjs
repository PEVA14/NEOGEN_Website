/* Prepares B2's pictures from the approved renders. It reads them and writes only to ./img.
   Cut-out, warm balance and sideways extension of the backdrop. No pixel of a vial or label is redrawn. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../..");
const sharp = createRequire(root + "/package.json")("sharp");
const P = root + "/docs/redesign/photography/";
const out = (f) => path.join(here, "img", f);

/* ---- 1. Clinical frames to cut-outs. Every frame shares one camera, so one mask serves all. */
const SOLID = `<path d="M549 350Q549 318 800 318Q1051 318 1051 350L1050 412Q1048 426 1029 430L1029 530Q1026 558 985 562Q800 572 618 562Q576 556 571 528L571 430Q551 426 549 408Z"/>
<path d="M522 842Q640 861 800 861Q960 861 1081 839L1080 1564Q960 1607 800 1607Q640 1607 524 1572Z"/>`;
const GLASS = `<path d="M625 560L975 560L975 640Q990 665 975 690Q1078 720 1078 800L1078 1640Q1060 1705 800 1705Q540 1705 524 1640L524 800Q524 720 628 690Q610 665 625 640Z"/>`;
const mask = async (shape, w, h, t, blur) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%"/><g fill="#fff" transform="${t}">${shape}</g></svg>`)).blur(blur).extractChannel(0).raw().toBuffer();

async function cut(src, name, { draft = false } = {}) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const s = draft ? 0.322 : 1, ox = draft ? 23.4 : 0;
  const t = `translate(${ox} 0) scale(${s})`;
  const solid = await mask(SOLID, w, h, t, draft ? 0.5 : 1);
  const glass = await mask(GLASS, w, h, t, draft ? 0.8 : 2);
  // level of the wall, read above the vial
  const bg = [0, 0, 0]; let n = 0;
  for (let y = 10; y < 60 * s + 10; y++) for (let x = 0; x < w; x += 3) { for (let c = 0; c < 3; c++) bg[c] += data[(y * w + x) * 3 + c]; n++; }
  for (let c = 0; c < 3; c++) bg[c] /= n;
  const o = Buffer.alloc(w * h * 4);
  const cx = 800 * s + ox;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, S = solid[i] / 255, G = glass[i] / 255;
    const v = [0, 1, 2].map((c) => Math.min(1, data[i * 3 + c] / (bg[c] * 0.985)));
    let a = 1 - Math.min(...v);
    // the floor is a little darker than the wall: let that go, keep the shadow
    if (G < 0.5) {
      a = Math.max(0, a - 0.045) * 1.15;
      const d = Math.abs(x - cx) / s, edge = Math.min(1, Math.max(0, (760 - d) / 330));
      a *= edge * Math.min(1, (h - y) / (160 * s));
    } else a = Math.max(a, 0.2 * G);
    a = Math.min(1, a);
    const A = S + (1 - S) * a;
    for (let c = 0; c < 3; c++) {
      const un = a > 0.003 ? Math.max(0, Math.min(1, (v[c] - (1 - a)) / a)) : 0;
      const orig = (data[i * 3 + c] / 255) * [1, 0.985, 0.955][c];
      o[i * 4 + c] = Math.round(255 * (A > 0 ? (S * orig + (1 - S) * a * (G < 0.5 ? un * 0.6 + 0.08 : un)) / A : 0));
    }
    o[i * 4 + 3] = Math.round(A * 255);
  }
  const img = sharp(o, { raw: { width: w, height: h, channels: 4 } });
  // same framing for all: 1160 x 1600 around the vial, base at a fixed height
  const box = { left: Math.round(cx - 580 * s), top: Math.round(240 * s), width: Math.round(1160 * s), height: Math.round(1600 * s) };
  await sharp(await img.extract(box).png().toBuffer()).resize({ width: draft ? undefined : 870 }).webp({ quality: 90, alphaQuality: 95 }).toFile(out(`vial-${name}.webp`));
}

/* ---- 2. Scenes: warm balance, backdrop carried sideways */
const WARM = [0.99, 0.966, 0.922];
async function scene(src, name, { left, right = 0, col, colR, top = 0, height, warm = [1, 1, 1], w: outW, q = 88 }) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, W = left + w + right, o = Buffer.alloc(W * height * 3);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  for (let y = 0; y < height; y++) {
    const Y = y + top;
    const soft = (range) => { const m = [0, 0, 0]; let n = 0; for (let d = -24; d <= 24; d += 3) { const yy = Math.max(0, Math.min(h - 1, Y + d)); for (let x = range[0]; x < range[1]; x += 2) { for (let c = 0; c < 3; c++) m[c] += data[(yy * w + x) * 3 + c]; n++; } } return m.map((k) => k / n); };
    const L = soft(col), R = right ? soft(colR) : null;
    for (let x = 0; x < W; x++) {
      const sx = x - left; const g = rnd() * 5;
      for (let c = 0; c < 3; c++) {
        let v;
        const px = data[(Y * w + Math.min(w - 1, Math.max(0, sx))) * 3 + c];
        if (sx < 0) v = L[c] + g;
        else if (sx < col[1] && col[0] > 0) { const k = sx / col[1]; v = L[c] * (1 - k) + px * k; }
        else if (sx >= w) v = R[c] + g;
        else v = px;
        o[(y * W + x) * 3 + c] = Math.max(0, Math.min(255, v * warm[c]));
      }
    }
  }
  await sharp(o, { raw: { width: W, height, channels: 3 } }).resize({ width: outW }).jpeg({ quality: q }).toFile(out(name + ".jpg"));
  return { W, height };
}

const T = P + "trial/", D = path.join(here, "src-drafts/"), C = root + "/3d assets/photo/catalogue/";
await Promise.all([
  cut(P + "a-clinical.jpg", "reta-60"),
  cut(T + "tirzepatide-40.jpg", "tirzepatide-40"),
  cut(T + "semaglutide-10.jpg", "semaglutide-10"),
  cut(T + "glow-70.jpg", "glow-70"),
  cut(T + "ghk-cu-50.jpg", "ghk-cu-50"),
  cut(T + "bpc-tb-5-5.jpg", "bpc-tb-5"),
  cut(C + "tirzepatide--10-mg.jpg", "tirzepatide-10"),
  ...["bpc157", "tb500", "selank", "epithalon"].map((k) => cut(D + `card-${k}.png`, k, { draft: true })),
  scene(P + "c-editorial.jpg", "scene-box", { left: 1346, col: [0, 14], top: 0, height: 2000, warm: WARM, w: 2400 }),
  scene(P + "c-editorial.jpg", "scene-box-tall", { left: 0, col: [0, 14], top: 0, height: 2000, warm: WARM, w: 1200 }),
  scene(P + "b-physical.jpg", "scene-reta", { left: 330, right: 560, col: [120, 300], colR: [1570, 1600], top: 0, height: 1860, w: 2400 }),
  sharp(P + "detail.jpg").jpeg({ quality: 88 }).toFile(out("macro-seal.jpg")),
  // GHK-Cu, close on the base, warm balance
  sharp(P + "trial/ghk-cu-50.jpg").extract({ left: 380, top: 1110, width: 1180, height: 700 }).linear([0.965, 0.935, 0.9], [0, 0, 0]).jpeg({ quality: 90 }).toFile(out("macro-ghk.jpg")),
]);

/* ---- 3. The cap and seal of the physical scene, to stand in front of type */
{
  const W = 330 + 1600 + 560;
  const m = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="1860"><path transform="translate(330 0)" fill="#fff" d="M463 292Q470 239 714 239Q958 239 965 292L964 365Q962 392 943 397L942 494Q936 522 890 528Q714 538 540 522Q488 512 485 490L485 388Q464 380 463 362Z"/></svg>`);
  const src = await sharp(out("scene-reta.jpg")).metadata();
  const big = await sharp(m).resize({ width: src.width }).blur(0.7).extractChannel("alpha").toBuffer();
  await sharp(out("scene-reta.jpg")).joinChannel(big).webp({ quality: 92, alphaQuality: 100 }).toFile(out("scene-reta-cap.webp"));
}
