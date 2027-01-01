// node docs/redesign/explorations/b1/source/shoot.mjs   (from the repository root)
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(process.cwd() + "/")("playwright-core");
const here = fileURLToPath(new URL("..", import.meta.url));
const only = process.argv[2];
const jobs = [["home", "home-1440", 1440, 900], ["home", "home-390", 390, 844], ["catalogue", "catalogue-1440", 1440, 900], ["product", "product-1440", 1440, 900], ["catalogue", "catalogue-390", 390, 844], ["product", "product-390", 390, 844], ["catalogue", "catalogue-index-1440", 1440, 900, "#indice"]].filter((j) => !only || j[1].includes(only));
const b = await chromium.launch({ channel: "chrome" });
await Promise.all(jobs.map(async ([p, out, w, h, hash = ""]) => {
  const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  page.on("pageerror", (e) => console.log(out, e.message)); page.on("requestfailed", (r) => console.log(out, "failed", r.url()));
  await page.goto(`file://${here}${p}.html${hash}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await page.screenshot({ path: `${here}screens/${out}-fold.png` });
  await page.addStyleTag({ content: ".nav,.rail,.shot{position:static!important}" });
  await page.screenshot({ path: `${here}screens/${out}.png`, fullPage: true });
  console.log(out, "height", await page.evaluate(() => document.body.scrollHeight), over > 0 ? "OVERFLOW " + over : "");
}));
await b.close();
