/** Comparison boards and the photo contact sheet. */
import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), sharp = createRequire(path.join(root, "../../../../package.json"))("sharp"), at = (p) => path.join(root, p), W = 900, G = 40;
const text = (a, b, w) => Buffer.from(`<svg width="${w}" height="84" xmlns="http://www.w3.org/2000/svg"><text x="0" y="34" font-family="Helvetica Neue, Arial" font-size="28" font-weight="700" fill="#111">${a}</text><text x="0" y="64" font-family="Helvetica Neue, Arial" font-size="19" fill="#4a4a4a">${b}</text></svg>`);
async function board(out, cols, H) {
  const items = []; let x = G;
  for (const [t, s, f] of cols) { const i = await sharp(f).resize({ width: W }).toBuffer({ resolveWithObject: true }); const h = Math.min(H, i.info.height); items.push({ input: text(t, s, W), left: x, top: 24 }, { input: await sharp(i.data).extract({ left: 0, top: 0, width: W, height: h }).toBuffer(), left: x, top: 120 }); x += W + G; }
  await sharp({ create: { width: x, height: H + 160, channels: 3, background: "#e6e3dc" } }).composite(items).jpeg({ quality: 84 }).toFile(at("comparisons/" + out)); }
const O = (n) => at(`comparisons/original/${n}-1440.jpg`), E = (n) => at(`comparisons/evolution/${n}-1440.jpg`), B = (n) => at(`../../mockups/B-${n}.jpg`);
await Promise.all([
  board("home.jpg", [["Original", "the site today", O("home")], ["Direction B", "reference only", B("home")], ["Evolution", "this proposal", E("home")]], 4200),
  board("catalogue.jpg", [["Original", "the site today", O("catalog")], ["Direction B", "reference only", B("catalogue")], ["Evolution C1", "Original refined", E("c1")], ["Evolution C2", "Photographic commercial (recommended)", E("c2")]], 2600),
  board("product-reta.jpg", [["Original", "the site today", O("reta")], ["Direction B", "reference only", B("product")], ["Evolution", "this proposal", E("reta")]], 2200),
  board("product-tirzepatide.jpg", [["Original", "the site today", O("tirzepatide")], ["Evolution", "this proposal", E("tirzepatide")]], 2200),
]);
const V = "approved vial, label unverified", P = [["hero-wall", "1 Dark hero", V, "hero-vial"], ["hero-mobile-wall", "2 Phone hero", V, "hero-mobile-vial"], ["six", "3 Del catálogo", V], ["panorama", "4 Panorama", V], ["row", "5 C1 header", V], ["grid", "6 C2 header", V], ["world-reta", "7 RETA world", V], ["world-glow", "8 GLOW world", V], ["world-ghk", "9 GHK-Cu world", V], ["frost", "10 Still life, glass", V], ["macro-seal", "11 Macro, closure", "approved vial"], ["macro-base", "12 Macro, base", V], ["macro-label", "13 Macro, label", V], ["hero-float", "14 Studio float", V], ["packaging", "15 Packaging", "CONCEPTUAL, box not confirmed. On no page."]];
const cw = 620, ch = 420, items = []; for (const [n, [f, t, s, over]] of P.entries()) { const x = G + (n % 4) * (cw + 24), y = G + Math.floor(n / 4) * (ch + 104); let i = sharp(at(`photography/${f}.jpg`)); if (over) i = sharp(await i.composite([{ input: at(`photography/${over}.webp`) }]).toBuffer()); items.push({ input: await i.resize({ width: cw, height: ch, fit: "contain", background: "#d5d1c8" }).toBuffer(), left: x, top: y }, { input: text(t, s, cw), left: x, top: y + ch + 2 }); }
await sharp({ create: { width: G * 2 + 4 * cw + 72, height: G + 4 * (ch + 104), channels: 3, background: "#e6e3dc" } }).composite(items).jpeg({ quality: 88 }).toFile(at("comparisons/photo-contact-sheet.jpg"));
