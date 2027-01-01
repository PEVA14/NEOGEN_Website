/**
 * The Explora pictures for the web: `3d assets/photo/explora-2026-12/*.png` →
 * `public/images/explora/*-<version>.webp`, plus `quarry.json`, the rectangles
 * of the set's faces. File names carry a version: the image optimizer caches by
 * URL, so a new picture needs a new name.
 *
 *   node scripts/photo/export-explora.mjs [name]   only the pictures whose name starts so
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const FROM = path.resolve("3d assets/photo/explora-2026-12");
const TO = path.resolve("public/images/explora");
const VERSION = "v1";
fs.mkdirSync(TO, { recursive: true });

const write = async (from, name, width, crop) => {
  const file = path.join(FROM, `${from}.png`);
  if (!fs.existsSync(file)) return console.log(`missing  ${from}`);
  let image = sharp(file);
  const { width: w, height: h } = await image.metadata();
  if (crop) {
    const [x, y, cw, ch] = crop;
    image = image.extract({
      left: Math.round(w * x),
      top: Math.round(h * y),
      width: Math.round(w * cw),
      height: Math.round(h * ch),
    });
  }
  const out = path.join(TO, `${name}-${VERSION}.webp`);
  await image
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(out);
  console.log(`${name}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
};

const jobs = [];
for (const light of ["page", "sun", "night", "paper", "clay", "reta", "glow", "ghk"]) {
  jobs.push([`poly-${light}`, `poly-${light}`, 2600]);
  jobs.push([`poly-${light}-tall`, `poly-${light}-tall`, 1700]);
}
jobs.push(["quarry", "quarry", 2600], ["quarry-tall", "quarry-tall", 1400]);
for (const lamp of ["products", "research", "search", "areas", "worlds"]) {
  jobs.push([`quarry-${lamp}`, `quarry-${lamp}`, 2200]);
}
/* The windows look at pieces of the same photographs. */
jobs.push(
  ["poly-night", "window-neck", 1400, [0.17, 0.1, 0.42, 0.8]],
  ["poly-paper", "window-label", 1400, [0.36, 0.1, 0.42, 0.8]],
  ["chart", "window-chart", 1400],
  ["field", "window-field", 1400],
  ["quarry", "window-shelf", 1400, [0, 0.17, 0.3, 0.5]],
  ["quarry", "window-three", 1400, [0.72, 0.36, 0.28, 0.62]],
);
/* The homepage's close: the catalogue standing on the page (`ClosingShelf`). */
jobs.push(["closing", "../home/closing-rows", 3200]);
const only = process.argv[2] ?? "";
for (const job of jobs) if (path.basename(job[1]).startsWith(only)) await write(...job);
if (only) process.exit();

const rects = (file) => {
  const at = path.join(FROM, `${file}.json`);
  if (!fs.existsSync(at)) return null;
  return Object.fromEntries(
    Object.entries(JSON.parse(fs.readFileSync(at, "utf8"))).map(([k, r]) => [
      k,
      r.map((n) => Number(n.toFixed(2)) + 0),
    ]),
  );
};
const wide = rects("quarry");
const tall = rects("quarry-tall") ?? wide;
if (wide) {
  fs.writeFileSync(
    "src/components/explora/quarry.json",
    `${JSON.stringify({ wide, tall }, null, 2)}\n`,
  );
}
