/**
 * Builds the pages FROM the original's own markup: each transform below changes one
 * thing and leaves the rest of the component as it is.  node build.mjs [home|c1|c2|product]
 */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import { chromium } from "playwright-core";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), T = await import("./pages.mjs");
const data = JSON.parse(fs.readFileSync(path.join(root, "shared/data.json")));
const jobs = { home: ["home", "homepage/index.html", T.home], c1: ["catalog", "catalog-c1/index.html", T.c1], c2: ["catalog", "catalog-c2/index.html", T.c2], reta: ["reta", "product/reta.html", T.pdp], tirzepatide: ["tirzepatide", "product/tirzepatide.html", T.pdp] };
fs.writeFileSync(path.join(root, "shared/data.js"), "window.NEOGEN=" + JSON.stringify(data)); for (const d of ["homepage", "catalog-c1", "catalog-c2", "product"]) fs.mkdirSync(path.join(root, d), { recursive: true });
const want = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome", headless: true });
await Promise.all(Object.entries(jobs).filter(([n]) => !want.length || want.includes(n)).map(async ([name, [source, out, transform]]) => {
  const page = await (await browser.newContext({ offline: true })).newPage(); page.on("pageerror", (e) => console.log(name, e.message));
  await page.setContent(fs.readFileSync(path.join(root, "shared/original", source + ".html"), "utf8"), { waitUntil: "domcontentloaded" });
  await page.evaluate(T.kit); await page.evaluate(transform, { data, name });
  const html = await page.evaluate((name) => {
    const local = { "/es": "../homepage/index.html", "/es/productos": "../catalog-c2/index.html", "/es/productos/reta": "../product/reta.html", "/es/productos/tirzepatide": "../product/tirzepatide.html" };
    for (const a of document.querySelectorAll("a[href]")) { const h = a.getAttribute("href"); const [p] = h.split(/[?#]/); if (local[p]) a.setAttribute("href", name === "c1" && p === "/es/productos" ? "#catalogo" : local[p]); else if (h.startsWith("/")) { a.setAttribute("href", "#"); a.dataset.outside = h; } }
    for (const i of document.querySelectorAll("img, source")) { for (const k of ["srcset", "sizes"]) if (!i.hasAttribute("data-keep")) i.removeAttribute(k); let s = i.getAttribute("src"); if (!s) continue; const m = s.match(/_next\/image\?url=([^&]+)/); if (m) s = decodeURIComponent(m[1]); if (s.startsWith("/")) s = "../../../../../public" + s; i.setAttribute("src", s); }
    for (const x of document.querySelectorAll("script, meta[name='next-size-adjust'], next-route-announcer")) x.remove();
    document.head.insertAdjacentHTML("beforeend", `<meta name="robots" content="noindex"><link rel="stylesheet" href="../shared/original/original.css"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&display=swap"><link rel="stylesheet" href="../shared/evolution.css">${name[0] === "c" ? '<link rel="stylesheet" href="../shared/catalog.css">' : ""}${/reta|tirz/.test(name) ? '<link rel="stylesheet" href="../shared/product.css">' : ""}${name[0] === "c" ? '<script defer src="../shared/data.js"></script>' : ""}<script defer src="../shared/evolution.js"></script>`);
    return "<!doctype html>\n" + document.documentElement.outerHTML;
  }, name);
  fs.writeFileSync(path.join(root, out), html); console.log(out, (html.length / 1024) | 0, "KB");
}));
await browser.close();
