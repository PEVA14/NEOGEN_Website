/**
 * The three letters on the About page's screen, as `silla.py` reads them.
 *   node scripts/about/pantalla.mjs <out.png> [GHK|KPV] [font.woff2]
 * GHK opens the page and KPV closes it: another day, another three letters. Both
 * are written as `src/content/chains.ts` has them. Needs
 * `revision/fuentes/sans.woff2` (git-ignored) or any copy of Instrument Sans.
 */
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const font = readFileSync(process.argv[4] ?? "revision/fuentes/sans.woff2").toString("base64");
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1680, height: 1000 } });
await page.setContent(`<style>
@font-face{font-family:S;src:url(data:font/woff2;base64,${font});font-weight:400 700}
body{margin:0;height:100vh;background:#04060c;color:#fff;font:500 520px/1 S;letter-spacing:-.02em;
display:grid;grid-template-columns:repeat(3,1fr);padding:0 90px;box-sizing:border-box;place-items:center}
</style>${[...(process.argv[3] ?? "GHK")].map((l) => `<span>${l}</span>`).join("")}`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: process.argv[2] });
await browser.close();
