/**
 * SHOOT THE CATALOGUE — every product on the NEOGEN container.
 *
 *   npm run dev
 *   npm run capture:catalogue                     # whatever has no file yet
 *   npm run capture:catalogue -- kpv nad --force  # these again
 *   npm run capture:catalogue -- --out /tmp/look  # somewhere else, to look at
 *
 * Options: --base http://localhost:3000, --tabs 3 (pages rendering at once).
 *
 * For each product in `content/media/catalogueStills.ts` it takes the three
 * passes `capture-specimen.mjs` takes — the frame, the set without the vial,
 * the vial's silhouette — and writes the still, the ground and the cut-out
 * beside each other. The label is set from the registry by the studio.
 *
 * Safe to stop and start: finished products are skipped. Files are cached for
 * a year by name, so a changed picture needs a new `VERSION`; `--force` is for
 * shots that have not shipped.
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

import { chromium } from "playwright-core";
import sharp from "sharp";

import {
  BOX,
  CATALOGUE_STILLS,
  FRAME,
  PAD,
  catalogueFiles,
} from "../src/content/media/catalogueStills.ts";

const args = process.argv.slice(2);
const VALUED = ["--base", "--tabs", "--out"];
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const base = flag("--base", "http://localhost:3000");
const tabs = Number(flag("--tabs", 3));
const out = flag("--out", "public");
const force = args.includes("--force");
const asked = args.filter((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1]));

const unknown = asked.filter((slug) => !(slug in CATALOGUE_STILLS));
if (unknown.length) {
  console.error(`not in catalogueStills.ts: ${unknown.join(", ")}`);
  process.exit(1);
}
const queue = (asked.length ? asked : Object.keys(CATALOGUE_STILLS)).filter(
  (slug) =>
    force || !Object.values(catalogueFiles(slug)).every((src) => existsSync(path.join(out, src))),
);
const total = queue.length;

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: [
    "--enable-gpu",
    "--ignore-gpu-blocklist",
    ...(process.platform === "darwin" ? ["--use-angle=metal"] : []),
  ],
});
const decode = (dataUrl) => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
/** Alpha at or below this is outside the object (as in capture-specimen). */
const EDGE = 8;
let done = 0;
let failures = 0;

async function shoot(slug) {
  const page = await browser.newPage({ viewport: { width: 900, height: 1300 } });
  try {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${base}/es/estudio/${slug}?w=${FRAME.width / 2}&dpr=2&yaw=0`, {
      waitUntil: "load",
    });
    await page.waitForFunction(() => window.__studio?.ready === true, null, { timeout: 60_000 });
    const [full, ground, mask] = (
      await page.evaluate(() => [
        window.__studio.capture(),
        window.__studio.captureGround(),
        window.__studio.captureMask(),
      ])
    ).map(decode);
    if (errors.length) throw new Error(errors[0]);

    const { data: rgb, info } = await sharp(full)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width: W, height: H } = info;
    if (W !== FRAME.width || H !== FRAME.height) throw new Error(`frame is ${W}×${H}`);
    const alpha = await sharp(mask).removeAlpha().greyscale().raw().toBuffer();
    const rgba = Buffer.alloc(W * H * 4);
    const seen = { x0: W, y0: H, x1: -1, y1: -1 };
    for (let i = 0; i < W * H; i += 1) {
      rgb.copy(rgba, i * 4, i * 3, i * 3 + 3);
      rgba[i * 4 + 3] = alpha[i];
      if (alpha[i] <= EDGE) continue;
      const x = i % W;
      const y = (i - x) / W;
      seen.x0 = Math.min(seen.x0, x);
      seen.x1 = Math.max(seen.x1, x);
      seen.y0 = Math.min(seen.y0, y);
      seen.y1 = Math.max(seen.y1, y);
    }
    const box = {
      left: seen.x0 - PAD,
      top: seen.y0 - PAD,
      width: seen.x1 - seen.x0 + 1 + PAD * 2,
      height: seen.y1 - seen.y0 + 1 + PAD * 2,
    };
    for (const side of Object.keys(BOX)) {
      if (Math.abs(box[side] - BOX[side]) > 1) {
        throw new Error(`the vial stands at ${JSON.stringify(box)}, not in BOX`);
      }
    }

    const files = catalogueFiles(slug);
    const to = (src) => path.join(out, src);
    mkdirSync(path.dirname(to(files.still)), { recursive: true });
    const jpeg = { quality: 86, mozjpeg: true };
    await sharp(ground).removeAlpha().jpeg(jpeg).toFile(to(files.ground));
    await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
      .extract(BOX)
      .webp({ quality: 92, alphaQuality: 100, smartSubsample: true })
      .toFile(to(files.specimen));
    await sharp(full).removeAlpha().jpeg(jpeg).toFile(to(files.still));

    /* The layers, recombined, against the still. */
    const [a, b] = await Promise.all([
      sharp(to(files.ground))
        .composite([{ input: to(files.specimen), left: BOX.left, top: BOX.top }])
        .removeAlpha()
        .raw()
        .toBuffer(),
      sharp(to(files.still)).raw().toBuffer(),
    ]);
    let drift = 0;
    for (let i = 0; i < a.length; i += 1) drift += Math.abs(a[i] - b[i]);
    drift /= a.length;
    if (drift > 2) throw new Error(`layers differ from the still by ${drift.toFixed(2)}`);
    done += 1;
    console.log(`  ${done}/${total} ${slug}  layers vs still ${drift.toFixed(2)}`);
  } catch (error) {
    failures += 1;
    console.error(`  ! ${slug}: ${error.message}`);
  } finally {
    await page.close();
  }
}

try {
  await Promise.all(
    Array.from({ length: tabs }, async () => {
      while (queue.length) await shoot(queue.shift());
    }),
  );
} finally {
  await browser.close();
}
process.exit(failures ? 1 : 0);
