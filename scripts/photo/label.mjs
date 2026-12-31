/**
 * THE LABEL FOR PHOTOGRAPHY — print artwork for one vial, 4096 square.
 *
 *   node scripts/photo/label.mjs --strength "60 MG" --out "3d assets/photo/reta-60.png"
 *   options: --sheet "3d assets/reta-v4-label.png"  --name "TIRZEPATIDE"
 *
 * The owner's sheet, with three changes:
 *   - the strength is ONE presentation, as the real label prints it, and it has
 *     to be a strength the catalogue sells (`--slug`, default reta);
 *   - every line no record supports is left off (purity, route, lot, expiry,
 *     storage, flag), the same set `drawSheetLabel` leaves off;
 *   - it is redrawn at twice the size, so type holds in a close-up.
 *
 * The logo, the web address and the compound name are the artwork's own. Give
 * `--name` for another product: it is set in the site's face, because the
 * artwork's display face is not in the repository (owner, 2026-12-30: use the
 * site's). Names are printed as given; `batch.mjs` prints the whole catalogue.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";
import sharp from "sharp";

import { catalogProducts } from "./catalog.mjs";

/** The site's face, from the build's own copy of it. */
function siteFont() {
  const dir = ".next/static";
  const css = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".css"));
  for (const file of css) {
    const at = path.join(dir, file);
    const text = readFileSync(at, "utf8");
    for (const [face] of text.matchAll(/@font-face\s*\{[^}]*\}/g)) {
      if (!/font-family:\s*["']?Instrument Sans["']?;/.test(face)) continue;
      if (!/U\+0+-0*FF|U\+\?\?/i.test(face)) continue;
      const url = face.match(/url\(["']?([^"')]+)/)[1];
      return readFileSync(path.join(path.dirname(at), url)).toString("base64");
    }
  }
  throw new Error("Instrument Sans not found: run `npm run build` or `npm run dev` once");
}

/** A piece of the artwork at double size, its edges made crisp again. */
async function piece(sheet, left, top, width, height) {
  const buffer = await sharp(sheet)
    .extract({ left, top, width, height })
    .flatten({ background: "#fff" })
    .greyscale()
    .resize(width * 2, height * 2, { kernel: "lanczos3" })
    .linear(2.2, -150)
    .png()
    .toBuffer();
  const [x, y, w, h] = [left, top, width, height].map((v) => v * 2);
  return `<img style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" src="data:image/png;base64,${buffer.toString("base64")}">`;
}

const FONT = siteFont();

async function drawing(sheet, name, strength) {
  const art = [await piece(sheet, 540, 210, 940, 320), await piece(sheet, 80, 300, 92, 690)];
  if (!name) art.push(await piece(sheet, 300, 860, 1440, 150));
  return `<style>
@font-face{font-family:S;src:url(data:font/woff2;base64,${FONT});font-weight:400 700}
*{margin:0}body{width:4096px;height:4096px;background:#fff;position:relative;font-family:S;overflow:hidden}
img,div{position:absolute}.c{left:0;width:4096px;text-align:center;white-space:nowrap}
#name{left:668px;width:2760px;bottom:2060px;line-height:1.12;font-weight:500;letter-spacing:.06em;color:#111;text-wrap:balance}
</style>${art.join("")}
${name ? `<div class="c" id="name">${name}</div>` : ""}
<div style="left:156px;top:2056px;width:3812px;height:9px;background:linear-gradient(90deg,#fff,#a8a8a8 15%,#a8a8a8 85%,#fff)"></div>
<div class="c" style="top:2128px;font-size:164px;line-height:164px;font-weight:700;letter-spacing:.05em;color:#00167a">${strength}</div>
<div style="left:0;top:3572px;width:4096px;height:230px;background:linear-gradient(90deg,#000,#3531cc)"></div>
<div class="c" style="top:3572px;font-size:104px;line-height:230px;font-weight:500;letter-spacing:.1em;color:#fff">FOR RESEARCH &amp; LABORATORY ANALYSIS USE ONLY</div>`;
}

/**
 * Print labels: `[{ slug, strength, name?, sheet?, out }]`, four at a time.
 * A name goes on one line if it fits at a readable size, else on two.
 */
export async function printLabels(jobs) {
  const sold = catalogProducts();
  for (const { slug, strength } of jobs) {
    if (!sold.has(slug)) throw new Error(`no product "${slug}" in the catalogue`);
    if (!sold.get(slug).includes(strength))
      throw new Error(
        `${slug} is not sold as ${strength}; it is sold as ${sold.get(slug).join(", ")}`,
      );
  }
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const queue = [...jobs];
  const work = async () => {
    const page = await browser.newPage({ viewport: { width: 4096, height: 4096 } });
    for (let job = queue.shift(); job; job = queue.shift()) {
      await page.setContent(
        await drawing(job.sheet ?? "3d assets/reta-v4-label.png", job.name, job.strength),
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
        const el = document.getElementById("name");
        if (!el) return;
        // Two lines at most: a third runs into the logo.
        const fits = () =>
          el.scrollWidth <= 2760 && el.offsetHeight < 2.5 * 1.12 * parseFloat(el.style.fontSize);
        const shrink = (from, to) => {
          for (let s = from; s >= to; s -= 4) {
            el.style.fontSize = `${s}px`;
            if (fits()) return true;
          }
          return false;
        };
        if (shrink(300, 188)) return;
        el.style.whiteSpace = "normal";
        if (!shrink(230, 120)) throw new Error(`"${el.textContent}" does not fit the label`);
      });
      await page.screenshot({ path: job.out });
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, work));
  await browser.close();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const flag = (name, fallback) => {
    const i = args.indexOf(name);
    return i === -1 ? fallback : args[i + 1];
  };
  const job = {
    slug: flag("--slug", "reta"),
    strength: flag("--strength"),
    name: flag("--name"),
    sheet: flag("--sheet"),
    out: flag("--out"),
  };
  if (!job.strength || !job.out) throw new Error("--strength and --out are required");
  await printLabels([job]);
  console.log(`${job.out}  ${job.name ?? job.slug} ${job.strength}`);
}
