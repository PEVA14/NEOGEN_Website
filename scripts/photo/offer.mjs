/**
 * THE PICTURES OF "EVERY PURCHASE INCLUDES MORE" (homepage, `OfferBand`).
 *
 *   node scripts/photo/offer.mjs <dir with entrega.png, regalo.png, regalo.json>
 *
 * Both sets come from `scenes/explora.py` (`--scene entrega`, `--scene regalo`).
 * The water is not printed on a new label — its wording is not agreed, and
 * `label.mjs` refuses it — so the site's own 3 ml picture stands on the shadow a
 * real vial cast there, under the same warm light.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";

const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/photo/offer.mjs <dir>");
const OUT = "public/images/home";
const WATER = "public/images/products/bac-water/front-v1-bac-water-3ml.webp";
const webp = { quality: 84, effort: 6, smartSubsample: true };

await sharp(path.join(dir, "entrega.png"))
  .resize({ width: 1800, withoutEnlargement: true })
  .webp(webp)
  .toFile(`${OUT}/offer-box-v1.webp`);

const set = sharp(path.join(dir, "regalo.png"));
const { width, height } = await set.metadata();
const place = JSON.parse(readFileSync(path.join(dir, "regalo.json"), "utf8"));
const [x, , w] = place.vial;
/* It stands on the near edge of its foot, not on the foot's middle. */
const foot = Math.round(((place.foot[1] + place.foot[3]) / 100) * height);
const box = {
  left: Math.round((x / 100) * width),
  width: Math.round((w / 100) * width),
};
const vial = await sharp(WATER)
  .trim({ threshold: 1 })
  .resize({ width: box.width })
  .linear([1, 0.965, 0.9, 1], [0, 0, 0, 0])
  .toBuffer({ resolveWithObject: true });
/* The sun is at its left: the far side falls away. */
const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${vial.info.width}" height="${vial.info.height}"><defs><linearGradient id="g"><stop offset=".45" stop-color="#5a4a36" stop-opacity="0"/><stop offset="1" stop-color="#5a4a36" stop-opacity=".34"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
);
const lit = await sharp(vial.data)
  .composite([{ input: shade, blend: "atop" }])
  .toBuffer();
const standing = await set
  .composite([{ input: lit, left: box.left, top: foot - vial.info.height }])
  .toBuffer();
await sharp(standing)
  .resize({ width: 1400, withoutEnlargement: true })
  .webp(webp)
  .toFile(`${OUT}/offer-water-v1.webp`);
