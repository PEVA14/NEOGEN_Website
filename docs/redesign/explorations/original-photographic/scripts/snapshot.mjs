/**
 * Takes the original's own markup, CSS, fonts and pictures from the running build
 * (npx next start -p 3177) into shared/original, so the prototypes start from the
 * real components. Read-only towards the site.
 */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = path.join(root, "shared/original"), base = "http://localhost:3177";
fs.mkdirSync(path.join(out, "media"), { recursive: true });
const pages = { home: "/es", catalog: "/es/productos", reta: "/es/productos/reta", tirzepatide: "/es/productos/tirzepatide" };
let sheets = new Set();
for (const [n, p] of Object.entries(pages)) {
  let html = await (await fetch(base + p)).text();
  for (const m of html.matchAll(/href="(\/_next\/static\/[^"]+\.css)"/g)) sheets.add(m[1]);
  html = html.replace(/<script\b[\s\S]*?<\/script>/g, "").replace(/<link\b[^>]*>/g, "");
  fs.writeFileSync(path.join(out, n + ".html"), html);
}
let css = "";
for (const s of sheets) css += `/* ${s} */\n` + (await (await fetch(base + s)).text()) + "\n";
const fonts = new Set([...css.matchAll(/url\((?:"|')?([^"')]+\/media\/([^"')]+))/g)].map((m) => m[2]));
css = css.replace(/url\((?:"|')?[^"')]+\/media\/([^"')]+)(?:"|')?\)/g, "url(media/$1)");
await Promise.all([...fonts].map(async (f) => fs.writeFileSync(path.join(out, "media", f), Buffer.from(await (await fetch(`${base}/_next/static/media/${f}`)).arrayBuffer()))));
fs.writeFileSync(path.join(out, "original.css"), css);
console.log(sheets.size, "sheets", (css.length / 1024) | 0, "KB", fonts.size, "fonts");
