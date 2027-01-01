/** Screenshots and checks. node shoot.mjs <out> [pages] [widths] */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { chromium } from "playwright-core";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const all = { home: "homepage/index.html", c1: "catalog-c1/index.html", c2: "catalog-c2/index.html", reta: "product/reta.html", tirzepatide: "product/tirzepatide.html" };
const names = (process.argv[3] || Object.keys(all).join()).split(","), widths = (process.argv[4] || "390,768,1440,1728").split(",").map(Number);
const b = await chromium.launch({ channel: "chrome", headless: true }), jobs = names.flatMap((n) => widths.map((w) => [n, w]));
const one = async ([n, w]) => {
  const c = await b.newContext({ viewport: { width: w, height: { 390: 844, 768: 1024, 1440: 900, 1728: 1080 }[w] ?? 900 }, reducedMotion: "reduce", hasTouch: w < 800 }), p = await c.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(e.message)); p.on("requestfailed", (r) => errs.push("missing " + r.url().split("/").slice(-2).join("/")));
  await p.goto("file://" + path.join(root, all[n])); await p.evaluate(async () => { document.querySelectorAll("img[loading]").forEach((i) => (i.loading = "eager")); await document.fonts.ready; await Promise.all([...document.images].filter((i) => i.src && !i.complete).map((i) => new Promise((r) => (i.onload = i.onerror = r)))); await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  await p.screenshot({ path: path.join(out, `${n}-${w}-fold.jpg`), type: "jpeg", quality: 88 }); await p.screenshot({ path: path.join(out, `${n}-${w}.jpg`), type: "jpeg", quality: 82, fullPage: true });
  const r = await p.evaluate(() => { const W = innerWidth, seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.opacity !== "0"; };
    const small = new Map(); const t = document.createTreeWalker(document.body, 4); while (t.nextNode()) { const e = t.currentNode.parentElement; if (!t.currentNode.data.trim() || !seen(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 12) { const k = f + " " + (String(e.className).split(" ").pop() || e.tagName); small.set(k, (small.get(k) || 0) + 1); } }
    const scrollers = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).overflowX !== "visible") return true; };
    return { tall: document.documentElement.scrollHeight, side: document.documentElement.scrollWidth - W, wide: [...document.querySelectorAll("main *")].filter((e) => seen(e) && e.getBoundingClientRect().right > W + 1 && !scrollers(e)).slice(0, 3).map((e) => e.className || e.tagName), broken: [...document.images].filter((i) => i.getAttribute("src") && !i.naturalWidth).map((i) => i.src.split("/").pop()).slice(0, 5), small: [...small].slice(0, 6).map((x) => x.join("×")) }; });
  console.log(n, w, JSON.stringify({ ...r, errs: [...new Set(errs)].slice(0, 4) })); await c.close(); };
const queue = [...jobs]; await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await one(queue.shift()); })); await b.close();
