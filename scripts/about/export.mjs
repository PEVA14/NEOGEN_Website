/**
 * The About page's frames, from the renders (`silla.py`) to the site.
 *   node scripts/about/export.mjs [day|late]
 * `wide` is the whole picture. `tall` is what a phone shows: the desk, and at the
 * close the chair's first place too, because there the reader has to reach it.
 */
import { mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";

const FROM = process.env.FROM ?? "3d assets/photo/nosotros-2027-01";
const TO = "public/images/about/v1";
const TALL = {
  day: { left: 856, top: 128, width: 888, height: 995 },
  late: { left: 554, top: 48, width: 1190, height: 1075 },
};

mkdirSync(TO, { recursive: true });
for (const light of process.argv[2] ? [process.argv[2]] : ["day", "late"]) {
  const dir = path.join(FROM, `frames-${light}`);
  const files = readdirSync(dir).filter((f) => f.endsWith(".png"));
  let bytes = 0;
  const one = async (file) => {
    const name = String(Number.parseInt(file, 10)).padStart(2, "0");
    const webp = { quality: 74, effort: 5, smartSubsample: true };
    const wide = path.join(TO, `${light}-wide-${name}.webp`);
    const tall = path.join(TO, `${light}-tall-${name}.webp`);
    await sharp(path.join(dir, file)).webp(webp).toFile(wide);
    await sharp(path.join(dir, file))
      .extract(TALL[light])
      .resize({ width: 888 })
      .webp(webp)
      .toFile(tall);
    bytes += statSync(wide).size;
  };
  for (let i = 0; i < files.length; i += 6) await Promise.all(files.slice(i, i + 6).map(one));
  console.log(light, files.length, "frames,", Math.round(bytes / 1024), "KB wide");
}
