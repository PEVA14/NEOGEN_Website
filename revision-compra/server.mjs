/**
 * THE REVIEW HUB for the bag and checkout: http://localhost:3160
 *
 *   bash revision-compra/abrir.sh     (starts this and both sites)
 *
 * It serves the files in this folder, and two pass-throughs on this machine:
 * 3141 to the proposal (3140) and 3151 to the current experience (3150). Each
 * one drops the rule that forbids framing, so the hub can show live pages, and
 * hands the page SIMULATED card fields where it asks for Mercado Pago's.
 * Nothing in the site changes, and nothing here is part of its build.
 */
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
/* Each site's pass-through is the port after it. */
const CENTRO = Number(process.env.CENTRO ?? 3160);
const PROPUESTA = Number(process.env.PROPUESTA ?? 3140);
const ACTUAL = Number(process.env.ACTUAL ?? 3150);
const SDK = "https://sdk.mercadopago.com/js/v2";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

/** Inside this folder, or the site's own pictures under /public/images. */
function inside(name) {
  const pictures = name.startsWith("public/images/");
  const root = pictures ? path.join(HERE, "../public/images") : HERE;
  const file = path.normalize(path.join(root, pictures ? name.slice(14) : name));
  return file.startsWith(root + path.sep) && existsSync(file) && statSync(file).isFile()
    ? file
    : null;
}

http
  .createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (name === "/capturas.json") {
      const dir = path.join(HERE, "capturas");
      res.writeHead(200, { "content-type": TYPES[".json"], "cache-control": "no-store" });
      return res.end(JSON.stringify(existsSync(dir) ? readdirSync(dir, { recursive: true }) : []));
    }
    const file = inside(name.slice(1) + (name.endsWith("/") ? "index.html" : ""));
    if (!file) return res.writeHead(404, { "content-type": "text/plain" }).end("No existe");
    if (file.endsWith(".html")) {
      const html = readFileSync(file, "utf8")
        .replaceAll("localhost:3141", `localhost:${PROPUESTA + 1}`)
        .replaceAll("localhost:3151", `localhost:${ACTUAL + 1}`);
      return res
        .writeHead(200, { "content-type": TYPES[".html"], "cache-control": "no-cache" })
        .end(html);
    }
    res.writeHead(200, {
      "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "content-length": statSync(file).size,
      "cache-control": "no-cache",
    });
    createReadStream(file).pipe(res);
  })
  .listen(CENTRO, "127.0.0.1", () => console.log(`Centro de revisión: http://localhost:${CENTRO}`));

for (const [port, target] of [
  [PROPUESTA + 1, PROPUESTA],
  [ACTUAL + 1, ACTUAL],
]) {
  http
    .createServer((req, res) => {
      if (req.url === "/__sim-sdk.js") {
        res.writeHead(200, { "content-type": TYPES[".js"], "cache-control": "no-store" });
        return res.end(readFileSync(path.join(HERE, "tarjeta-simulada.js")));
      }
      const script = req.url.includes("/_next/") && req.url.split("?")[0].endsWith(".js");
      const headers = { ...req.headers };
      /* Read whole and rewritten, so it has to arrive uncompressed. */
      if (script) {
        delete headers["accept-encoding"];
        delete headers["if-none-match"];
      }
      const up = http.request(
        { host: "127.0.0.1", port: target, path: req.url, method: req.method, headers },
        (from) => {
          const out = { ...from.headers };
          delete out["x-frame-options"];
          delete out["strict-transport-security"];
          if (out["content-security-policy"]) {
            out["content-security-policy"] = out["content-security-policy"]
              .replace(/frame-ancestors [^;]+;?/, "")
              .replace(/upgrade-insecure-requests;?/, "");
          }
          if (out["set-cookie"])
            out["set-cookie"] = out["set-cookie"].map((c) => c.replace(/;\s*secure/gi, ""));
          if (!script) {
            res.writeHead(from.statusCode, out);
            return from.pipe(res);
          }
          const parts = [];
          from.on("data", (c) => parts.push(c));
          from.on("end", () => {
            const body = Buffer.from(
              Buffer.concat(parts).toString("utf8").replaceAll(SDK, "/__sim-sdk.js"),
            );
            delete out["transfer-encoding"];
            delete out.etag;
            out["cache-control"] = "no-store";
            out["content-length"] = body.length;
            res.writeHead(from.statusCode, out);
            res.end(body);
          });
        },
      );
      up.on("error", () => {
        if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
        res.end(`El sitio de http://localhost:${target} no está encendido.`);
      });
      req.pipe(up);
    })
    .listen(port, "127.0.0.1");
}
