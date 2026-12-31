/**
 * THE REVIEW HUB: one local page with every alternative of the night of
 * 31 December 2026, and the photography library.
 *
 *   node revision/server.mjs        http://localhost:3100
 *
 * It serves files from this folder and, read only, the photographs in
 * `3d assets/photo/`. The site forbids being shown inside another page, as it
 * should; two pass-throughs on this machine (3121 for the proposal, 3112 for
 * the baseline) drop that one rule so the hub can show live previews. Nothing
 * in the site changes, and nothing here is part of its build.
 */
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PHOTO = path.join(HERE, "..", "3d assets", "photo");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};

function send(req, res, file) {
  const { size, mtimeMs } = statSync(file);
  const type = TYPES[path.extname(file)] ?? "application/octet-stream";
  const tag = `"${size}-${Math.round(mtimeMs)}"`;
  const head = {
    "content-type": type,
    "accept-ranges": "bytes",
    etag: tag,
    "cache-control": "no-cache",
  };
  if (req.headers["if-none-match"] === tag) return res.writeHead(304, head).end();
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (range && (range[1] || range[2])) {
    const from = range[1] ? Number(range[1]) : size - Number(range[2]);
    const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (from > to || from < 0) return res.writeHead(416).end();
    res.writeHead(206, {
      ...head,
      "content-range": `bytes ${from}-${to}/${size}`,
      "content-length": to - from + 1,
    });
    return createReadStream(file, { start: from, end: to }).pipe(res);
  }
  res.writeHead(200, { ...head, "content-length": size });
  createReadStream(file).pipe(res);
}

/** Inside `root` and nowhere else. */
function inside(root, name) {
  const file = path.normalize(path.join(root, name));
  return file.startsWith(root + path.sep) && existsSync(file) && statSync(file).isFile()
    ? file
    : null;
}

/* Every picture's own size, so the page keeps its place while they load. */
const sizes = new Map();
async function sizeOf(file) {
  const key = `${file}|${statSync(file).mtimeMs}`;
  if (!sizes.has(key)) {
    const { width, height } = await sharp(file).metadata();
    sizes.set(key, [width, height]);
  }
  return sizes.get(key);
}

/** What the batch has made so far, read each time: it may still be running. */
async function library() {
  const list = (folder) => {
    const dir = path.join(PHOTO, folder);
    return existsSync(dir)
      ? readdirSync(dir)
          .filter((f) => f.endsWith(".png") && !f.startsWith("part-"))
          .sort()
      : [];
  };
  const manifest = path.join(PHOTO, "candidate-v2/manifest.json");
  const here = (folder) =>
    existsSync(path.join(HERE, folder))
      ? readdirSync(path.join(HERE, folder)).map((f) => `${folder}/${f}`)
      : [];
  const medidas = {};
  const measure = (key, file) =>
    sizeOf(file).then(
      (size) => (medidas[key] = size),
      () => {},
    );
  const capturas = here("capturas").filter((f) => f.endsWith(".jpg"));
  await Promise.all([
    ...capturas.map((f) => measure(f, path.join(HERE, f))),
    ...["candidate-v2/macros", "editorial-2026-12", "explora-2026-12"].flatMap((folder) =>
      list(folder).map((f) => measure(`photo/${folder}/${f}`, path.join(PHOTO, folder, f))),
    ),
  ]);
  return {
    hay: [...capturas, ...here("videos")],
    medidas,
    manifest: existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")) : null,
    macros: list("candidate-v2/macros"),
    editorial: list("editorial-2026-12"),
    explora: list("explora-2026-12"),
  };
}

const small = new Map();
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const name = decodeURIComponent(url.pathname);
      if (name === "/library.json") {
        const body = JSON.stringify(await library());
        res.writeHead(200, { "content-type": TYPES[".json"], "cache-control": "no-store" });
        return res.end(body);
      }
      if (name.startsWith("/photo/")) {
        const file = inside(PHOTO, name.slice(7));
        if (!file) return res.writeHead(404).end();
        const width = Math.min(2600, Number(url.searchParams.get("w")) || 0);
        if (!width) return send(req, res, file);
        const key = `${file}|${width}|${statSync(file).mtimeMs}`;
        if (!small.has(key)) {
          small.set(
            key,
            sharp(file)
              .resize({ width, withoutEnlargement: true })
              .webp({ quality: 84 })
              .toBuffer(),
          );
          if (small.size > 600) small.delete(small.keys().next().value);
        }
        res.writeHead(200, { "content-type": "image/webp", "cache-control": "no-cache" });
        return res.end(await small.get(key));
      }
      const file = inside(HERE, name === "/" ? "index.html" : name.slice(1));
      if (!file) return res.writeHead(404, { "content-type": "text/plain" }).end("No existe");
      send(req, res, file);
    } catch (error) {
      if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain" });
      res.end(String(error.message));
    }
  })
  .listen(3100, "127.0.0.1", () => console.log("Centro de revisión: http://localhost:3100"));

for (const [port, target] of [
  [3121, 3120],
  [3112, 3110],
]) {
  http
    .createServer((req, res) => {
      const up = http.request(
        {
          host: "127.0.0.1",
          port: target,
          path: req.url,
          method: req.method,
          headers: { ...req.headers, host: `localhost:${target}` },
        },
        (from) => {
          const headers = { ...from.headers };
          delete headers["x-frame-options"];
          delete headers["strict-transport-security"];
          if (headers["content-security-policy"]) {
            headers["content-security-policy"] = headers["content-security-policy"].replace(
              /frame-ancestors [^;]+;?/,
              "",
            );
          }
          res.writeHead(from.statusCode, headers);
          from.pipe(res);
        },
      );
      up.on("error", () => {
        if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
        res.end(`El servidor de http://localhost:${target} no está encendido.`);
      });
      req.pipe(up);
    })
    .listen(port, "127.0.0.1");
}
