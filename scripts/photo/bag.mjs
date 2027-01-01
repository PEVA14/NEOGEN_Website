/**
 * THE BAG'S LEDGE, for the page (`components/commerce/Ledge`).
 *
 *   node scripts/photo/bag.mjs <dir with ledge.png, cast.png, cast.json, carton.png>
 *
 * The three come from `scenes/bolsa.py`, one camera and one light:
 *
 *   ledge-v1   the empty ledge
 *   carton-v1  the same ledge with the NEOGEN carton on it, at the right
 *   cast-v1    ONE vial's shadow: how much darker the ledge is under it, so the
 *              page can lay it (multiplied) beneath any vial, anywhere on it;
 *              `cast-reta`, `cast-glow` and `cast-ghk-cu` are it in their colours
 *
 * Prints the numbers `Ledge.module.css` is set to, in vial heights.
 */
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";

const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/photo/bag.mjs <dir>");
const OUT = "public/images/bag";
mkdirSync(OUT, { recursive: true });
const webp = { quality: 84, effort: 6, smartSubsample: true };
const at = (name) => path.join(dir, name);

const { width, height } = await sharp(at("ledge.png")).metadata();
for (const name of ["ledge", "carton"]) {
  await sharp(at(`${name}.png`))
    .resize({ width: 3000 })
    .webp(webp)
    .toFile(`${OUT}/${name}-v1.webp`);
}

const raw = (name) =>
  sharp(at(name)).removeAlpha().blur(1.1).raw().toBuffer({ resolveWithObject: true });
const [bare, under] = await Promise.all([raw("ledge.png"), raw("cast.png")]);
const { body } = JSON.parse(readFileSync(at("cast.json"), "utf8"));
const px = { left: (body[0] / 100) * width, w: (body[2] / 100) * width };
px.top = (body[1] / 100) * height;
px.h = (body[3] / 100) * height;

/* From a little left of the vial to where its shadow ends. */
const box = {
  left: Math.round(px.left - 0.5 * px.w),
  top: Math.round(px.top - 0.02 * px.h),
  width: Math.round(px.w * 4.1),
};
box.height = height - box.top;
/*
 * A flagship's shadow carries its colour, as light through tinted glass would:
 * how much of each channel its shadow takes, against a neutral one.
 */
const TINTS = {
  cast: [1, 1, 1],
  "cast-reta": [1.22, 1.03, 0.68],
  "cast-glow": [0.55, 0.9, 1.5],
  "cast-ghk-cu": [0.62, 1.1, 1.4],
};
for (const [name, tint] of Object.entries(TINTS)) {
  const map = Buffer.alloc(box.width * box.height * 3);
  for (let y = 0; y < box.height; y += 1) {
    for (let x = 0; x < box.width; x += 1) {
      /* Fades to nothing at its own edges, so no seam can show. */
      const edge = Math.min(1, x / 60, (box.width - 1 - x) / 120, y / 60);
      const i = ((box.top + y) * width + box.left + x) * 3;
      for (let c = 0; c < 3; c += 1) {
        const ratio = Math.min(1, (under.data[i + c] + 1) / (bare.data[i + c] + 1));
        const taken = ratio > 0.975 ? 0 : (1 - ratio) * edge * tint[c];
        map[(y * box.width + x) * 3 + c] = Math.round(255 * Math.max(0, 1 - taken));
      }
    }
  }
  await sharp(map, { raw: { width: box.width, height: box.height, channels: 3 } })
    .resize({ width: Math.round(box.width / 2) })
    .webp({ quality: 80, effort: 6 })
    .toFile(`${OUT}/${name}-v1.webp`);
}

const unit = (n) => (n / px.h).toFixed(4);
console.log("In vial heights:", {
  ledgeWidth: unit(width),
  ledgeHeight: unit(height),
  /* From the foot of the vial to the foot of the picture. */
  foot: unit(height - (px.top + px.h)),
  castWidth: unit(box.width),
  castHeight: unit(box.height),
  castLeft: unit(box.left - px.left),
  vialWidth: unit(px.w),
});
