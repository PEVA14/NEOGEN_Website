/**
 * THE LABEL FOR PHOTOGRAPHY — print artwork for one vial, 4096 square.
 *
 *   node scripts/photo/label.mjs --strength "60 MG" --out "3d assets/photo/reta-60.png"
 *   options: --sheet "3d assets/reta-v4-label.png"  --name "GLOW"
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
 * artwork's display face is not in the repository.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { chromium } from "playwright-core";
import sharp from "sharp";

import { catalogProducts } from "./catalog.mjs";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const sheet = flag("--sheet", "3d assets/reta-v4-label.png");
const slug = flag("--slug", "reta");
const strength = flag("--strength");
const name = flag("--name");
const out = flag("--out");
if (!strength || !out) throw new Error("--strength and --out are required");

const sold = catalogProducts().get(slug);
if (!sold) throw new Error(`no product "${slug}" in the catalogue`);
if (!sold.includes(strength))
  throw new Error(`${slug} is not sold as ${strength}; it is sold as ${sold.join(", ")}`);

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
async function piece(left, top, width, height) {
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

const art = [await piece(540, 210, 940, 320), await piece(80, 300, 92, 690)];
if (!name) art.push(await piece(300, 860, 1440, 150));

const html = `<style>
@font-face{font-family:S;src:url(data:font/woff2;base64,${siteFont()});font-weight:400 700}
*{margin:0}body{width:4096px;height:4096px;background:#fff;position:relative;font-family:S;overflow:hidden}
img,div{position:absolute}.c{left:0;width:4096px;text-align:center;white-space:nowrap}
</style>${art.join("")}
${name ? `<div class="c" id="name" style="top:1700px;font-size:300px;line-height:300px;font-weight:500;letter-spacing:.06em;color:#111">${name.toUpperCase()}</div>` : ""}
<div style="left:156px;top:2056px;width:3812px;height:9px;background:linear-gradient(90deg,#fff,#a8a8a8 15%,#a8a8a8 85%,#fff)"></div>
<div class="c" style="top:2128px;font-size:164px;line-height:164px;font-weight:700;letter-spacing:.05em;color:#00167a">${strength}</div>
<div style="left:0;top:3572px;width:4096px;height:230px;background:linear-gradient(90deg,#000,#3531cc)"></div>
<div class="c" style="top:3572px;font-size:104px;line-height:230px;font-weight:500;letter-spacing:.1em;color:#fff">FOR RESEARCH &amp; LABORATORY ANALYSIS USE ONLY</div>`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 4096, height: 4096 } });
await page.setContent(html);
await page.evaluate(async () => {
  await document.fonts.ready;
  const el = document.getElementById("name");
  if (!el) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  for (let s = 300; s > 60 && range.getBoundingClientRect().width > 2760; s -= 4)
    el.style.fontSize = `${s}px`;
});
await page.screenshot({ path: out });
await browser.close();
console.log(`${out}  ${name ?? slug} ${strength}`);
