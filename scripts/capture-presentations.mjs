/**
 * SHOOT EVERY PRESENTATION — the product page's gallery.
 *
 *   npm run dev
 *   npm run capture:presentations                    # whatever has no file yet
 *   npm run capture:presentations -- reta kpv --force
 *
 * Options: --base http://localhost:3000, --tabs 3 (pages rendering at once).
 *
 * For each variant in the catalogue: its label close up and — where the
 * product has several presentations, or is a flagship — its vial cut out of
 * the neutral set. A product sold in one presentation already has that
 * cut-out (`capture:catalogue` prints its only strength). Also the closure,
 * once: every product ships in one container.
 *
 * Safe to stop and start. What each label prints goes to
 * `content/media/presentationStills.json`, which `check:media` compares with
 * the catalogue.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { chromium } from "playwright-core";
import sharp from "sharp";

import { formatStrength, publishedProducts } from "../src/data/catalog/index.ts";
import { BOX, FRAME, PAD } from "../src/content/media/catalogueStills.ts";
import {
  CLOSURE_FILE,
  frontFile,
  frontGround,
  labelFile,
} from "../src/content/media/presentationStills.ts";

const args = process.argv.slice(2);
const VALUED = ["--base", "--tabs"];
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const base = flag("--base", "http://localhost:3000");
const tabs = Number(flag("--tabs", 3));
const force = args.includes("--force");
const asked = args.filter((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1]));
const unknown = asked.filter((slug) => !publishedProducts.some((p) => p.slug === slug));
if (unknown.length) {
  console.error(`not in the catalogue: ${unknown.join(", ")}`);
  process.exit(1);
}

/** variant id → the strength its label prints. */
const RECORD = "src/content/media/presentationStills.json";
const printed = JSON.parse(readFileSync(RECORD, "utf8"));

const LABEL = "yaw=0&ty=-0.15&cy=-0.08&cz=2.15";
const CLOSURE = "yaw=0.3&ty=0.31&cy=0.5&cz=1.75";
const LOSSY = { quality: 84, smartSubsample: true };
const to = (src) => path.join("public", src);
const wanted = (src) => force || !existsSync(to(src));

const jobs = [];
for (const product of publishedProducts) {
  if (asked.length && !asked.includes(product.slug)) continue;
  const { slug, world } = product;
  for (const variant of product.variants) {
    const query = `variant=${variant.id}`;
    if (wanted(labelFile(slug, variant.id)))
      jobs.push({ slug, variant, query: `${query}&${LABEL}`, file: labelFile(slug, variant.id) });
    if ((product.variants.length > 1 || world) && wanted(frontFile(slug, variant.id)))
      jobs.push({
        slug,
        variant,
        query: `${query}&yaw=0`,
        file: frontFile(slug, variant.id),
        cut: true,
        ground: world && variant === product.variants[0] ? frontGround(slug) : null,
      });
  }
  if (slug === "reta" && wanted(CLOSURE_FILE))
    jobs.push({ slug, query: `variant=${product.variants[0].id}&${CLOSURE}`, file: CLOSURE_FILE });
}
const total = jobs.length;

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
let done = 0;
let failures = 0;

async function shoot(job) {
  const page = await browser.newPage({ viewport: { width: 900, height: 1300 } });
  try {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      `${base}/es/estudio/${job.slug}?w=${FRAME.width / 2}&dpr=2&rig=neutral&label=drawn&${job.query}`,
      { waitUntil: "load" },
    );
    await page.waitForFunction(() => window.__studio?.ready === true, null, { timeout: 60_000 });
    const full = decode(await page.evaluate(() => window.__studio.capture()));
    const { width: W, height: H } = await sharp(full).metadata();
    if (W !== FRAME.width || H !== FRAME.height) throw new Error(`frame is ${W}×${H}`);
    mkdirSync(path.dirname(to(job.file)), { recursive: true });

    if (!job.cut) {
      await sharp(full).removeAlpha().webp(LOSSY).toFile(to(job.file));
    } else {
      const mask = await sharp(decode(await page.evaluate(() => window.__studio.captureMask())))
        .removeAlpha()
        .greyscale()
        .raw()
        .toBuffer();
      /* The vial must fill BOX: the page places every cut-out by it. */
      const row = (y) => mask.subarray(y * W, (y + 1) * W).some((a) => a > 8);
      if (!row(BOX.top + PAD + 1) || !row(BOX.top + BOX.height - PAD - 2) || row(BOX.top + 1))
        throw new Error("the vial does not stand in BOX");
      const rgb = await sharp(full).removeAlpha().raw().toBuffer();
      const rgba = Buffer.alloc(W * H * 4);
      for (let i = 0; i < W * H; i += 1) {
        rgb.copy(rgba, i * 4, i * 3, i * 3 + 3);
        rgba[i * 4 + 3] = mask[i];
      }
      await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
        .extract(BOX)
        .webp({ quality: 90, alphaQuality: 100, smartSubsample: true })
        .toFile(to(job.file));
      if (job.ground) {
        const ground = decode(await page.evaluate(() => window.__studio.captureGround()));
        await sharp(ground)
          .removeAlpha()
          .jpeg({ quality: 86, mozjpeg: true })
          .toFile(to(job.ground));
      }
    }
    if (errors.length) throw new Error(errors[0]);
    if (job.variant) printed[job.variant.id] = formatStrength(job.variant.strength);
    done += 1;
    console.log(`  ${done}/${total} ${job.file}`);
  } catch (error) {
    failures += 1;
    console.error(`  ! ${job.file}: ${error.message}`);
  } finally {
    await page.close();
  }
}

try {
  await Promise.all(
    Array.from({ length: tabs }, async () => {
      while (jobs.length) await shoot(jobs.shift());
    }),
  );
} finally {
  await browser.close();
  const live = publishedProducts.flatMap((p) => p.variants.map((v) => v.id));
  const record = Object.fromEntries(
    live.filter((id) => printed[id]).map((id) => [id, printed[id]]),
  );
  writeFileSync(RECORD, `${JSON.stringify(record, null, 2)}\n`);
}
process.exit(failures ? 1 : 0);
