/**
 * The live original (npx next start -p 3177), captured for the audit and the comparison.
 *   node shoot-original.mjs [widths] : pages run in parallel, four at a time.
 */
import path from "node:path"; import { fileURLToPath } from "node:url"; import { chromium } from "playwright-core";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../comparisons/original");
const pages = { home: "/", catalog: "/productos", reta: "/productos/reta", tirzepatide: "/productos/tirzepatide" };
const jobs = (process.argv[2] ?? "1440,390").split(",").map(Number).flatMap((w) => Object.entries(pages).map(([n, p]) => [n, p, w]));
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const work = async () => { for (let j = jobs.shift(); j; j = jobs.shift()) {
  const [n, p, w] = j;
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, locale: "es-MX", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const r = await page.goto("http://localhost:3177" + p, { waitUntil: "load" }); await page.waitForTimeout(3000);
  await page.screenshot({ path: `${out}/${n}-${w}-fold.jpg`, type: "jpeg", quality: 85 });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 800) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${n}-${w}.jpg`, type: "jpeg", quality: 80, fullPage: true });
  console.log(n, w, r.status(), page.url(), h); await ctx.close();
} };
await Promise.all([work(), work(), work(), work()]);
await browser.close();
