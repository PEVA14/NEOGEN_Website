/**
 * THE RESEARCH REVIEW HUB. One local page with the current Research section
 * and the four prototypes, live. HUB and SITIO choose other ports.
 *
 *   bash revision-investigacion/abrir.sh        http://localhost:3142
 *
 * The site forbids being shown inside another page, as it should. A
 * pass-through on this machine (3143) drops that one rule so the hub can show
 * it. Nothing in the site changes and nothing here is part of its build.
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url)), HUB = Number(process.env.HUB ?? 3142), SITIO = Number(process.env.SITIO ?? 3130);
const TIPO = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" };

http.createServer((req, res) => {
  if (req.url === "/sitio") return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(SITIO));
  const name = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.normalize(path.join(AQUI, name === "/" ? "index.html" : name));
  if (!file.startsWith(AQUI + path.sep) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end("Not found");
  res.writeHead(200, { "content-type": TIPO[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" });
  createReadStream(file).pipe(res);
}).listen(HUB, "127.0.0.1", () => console.log(`Review hub: http://localhost:${HUB}`));

http.createServer((req, res) => {
  const up = http.request({ host: "127.0.0.1", port: SITIO, path: req.url, method: req.method, headers: { ...req.headers, host: `localhost:${SITIO}` } }, (de) => {
    const h = { ...de.headers }; delete h["x-frame-options"]; delete h["strict-transport-security"];
    if (h["content-security-policy"]) h["content-security-policy"] = h["content-security-policy"].replace(/frame-ancestors [^;]+;?/, "");
    res.writeHead(de.statusCode, h); de.pipe(res);
  });
  up.on("error", () => { if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain; charset=utf-8" }); res.end(`The site on http://localhost:${SITIO} is not running. Run: bash revision-investigacion/abrir.sh`); });
  req.pipe(up);
}).listen(HUB + 1, "127.0.0.1");
