/* node shoot.mjs : browser screenshots into ./screens, and reports sideways overflow, small text and missing files */
import { createRequire } from "node:module";
process.chdir(new URL(".", import.meta.url).pathname);
const { chromium } = createRequire(process.cwd() + "/../../../../package.json")("playwright-core");
const b = await chromium.launch({ channel: "chrome", args: ["--allow-file-access-from-files"] });
await Promise.all(["home", "catalogue", "product"].flatMap((n) => [[n, 1440, 900], [n, 390, 844]]).map(async ([n, w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 1.4 : 1 }); // one picture may not pass 16,384 px
  p.on("requestfailed", (q) => console.log("FAIL", q.url()));
  await p.goto(`file://${process.cwd()}/${n}.html`, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, serif: document.fonts.check('20px "Hedvig Letters Serif"'), small: [...document.querySelectorAll("body *")].filter((e) => e.childNodes.length && [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).length }));
  console.log(n, w, JSON.stringify(r));
  const k = `screens/${n}-${w}`;
  await p.screenshot({ path: `${k}-first.jpg`, quality: 90, type: "jpeg" });
  // the margin is sticky: pin it at the top for the full-page picture
  await p.addStyleTag({ content: ".rail{position:static!important;height:900px!important}.topbar{position:static!important}.open{height:" + (w > 900 ? "900px" : "auto") + "!important}" });
  await p.screenshot({ path: `${k}.jpg`, fullPage: true, quality: 88, type: "jpeg" });
}));
await b.close();
