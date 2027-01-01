// Exports the finished renders as webp. node scripts/investigacion-lab/export.mjs <folder with the PNGs>
import sharp from "sharp"; import fs from "node:fs"; import path from "node:path";
const from = process.argv[2], to = path.join(process.cwd(), "public/investigacion-lab"); fs.mkdirSync(to, { recursive: true });
const one = async (src, out, q = 82, w) => { const f = path.join(from, `${src}.png`); if (!fs.existsSync(f)) return console.log("missing", src); let s = sharp(f); if (w) s = s.resize({ width: w }); const r = await s.webp({ quality: q, smartSubsample: true }).toFile(path.join(to, `${out}.webp`)); console.log(out, r.width, r.height, Math.round(r.size / 1024) + "KB"); };
await Promise.all([
  ...[0, 1, 2, 3, 4, 5].map((i) => one(`w${i}`, `muro-${i}`)), ...[0, 1, 2, 3, 4, 5].map((i) => one(`v${i}`, `visita-${i}`)),
  one("tres-sun", "tres-sol"), ...[0, 1, 2].map((i) => one(`tres-${i}`, `tres-${i}`)),
  ...["tejido", "celulas", "membrana", "acople", "tripeptido", "enlace"].map((n) => one(n, `escala-${n}`, 80)),
]);
if (fs.existsSync(path.join(from, "v3.png"))) { const m = await sharp(path.join(from, "v3.png")).metadata(); const h = Math.round(m.width / 17.5 * 1.35); await sharp(path.join(from, "v3.png")).extract({ left: 0, top: m.height - h - Math.round(m.width / 17.5 * 0.45), width: m.width, height: h }).webp({ quality: 82 }).toFile(path.join(to, "canto.webp")); }
