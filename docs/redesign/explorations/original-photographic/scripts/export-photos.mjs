/** Master renders to web files. node export-photos.mjs <raw folder>. Missing masters are reported, never replaced. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), sharp = createRequire(path.join(root, "../../../../package.json"))("sharp");
const raw = process.argv[2], out = path.join(root, "photography"); fs.mkdirSync(path.join(out, "worlds"), { recursive: true });
await Promise.all(fs.readdirSync(raw).filter((f) => f.endsWith(".png") && f[0] !== ".").map(async (f) => {
  const n = f.slice(0, -4), i = sharp(path.join(raw, f)).toColourspace("srgb");
  if (n.includes("-vial")) return i.webp({ quality: 88, alphaQuality: 95 }).toFile(path.join(out, n + ".webp"));
  // A breath of grain: it hides banding in the dark falls and reads as a photograph.
  const { width: w, height: h } = await i.metadata();
  const grain = await sharp({ create: { width: w, height: h, channels: 3, background: "#808080", noise: { type: "gaussian", mean: 128, sigma: 5 } } }).png().toBuffer();
  return i.flatten({ background: "#05070c" }).composite([{ input: grain, blend: "soft-light" }]).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(out, n + ".jpg"));
}));
// Cards at the common geometry: 4:5, the vial at the same height as on the light shelf.
for (const [dir, cx, top, bottom] of [["reta", .503, .19, .735], ["ghk", .4975, .19, .74], ["glow", .5, .233, .778]]) {
  const d = path.join(out, dir); if (!fs.existsSync(d)) { console.log("no", dir); continue; }
  for (const f of fs.readdirSync(d)) { const { width: w, height: h } = await sharp(path.join(d, f)).metadata(); const H = Math.round((bottom - top) * h / .74), W = Math.round(H * .8);
    await sharp(path.join(d, f)).extract({ left: Math.round(cx * w - W / 2), top: Math.max(0, Math.round(top * h - H * .125)), width: W, height: H }).webp({ quality: 88 }).toFile(path.join(out, "worlds", f)); } }
console.log(fs.readdirSync(out).join(" "));
