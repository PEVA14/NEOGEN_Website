/* before-after.jpg and overview.jpg, from the screenshots */
import { createRequire } from "node:module";
process.chdir(new URL(".", import.meta.url).pathname);
const sharp = createRequire(process.cwd() + "/../../../../package.json")("sharp");
const M = "../../mockups/", W = 940, H = 600, g = 24, L = 56;
const text = (t, w) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${L}"><text x="0" y="36" font-family="Helvetica" font-size="26" fill="#232524">${t}</text></svg>`);
const OV = [0, 652, 1304].map((left) => ({ left, top: 44, width: 640, height: 400 }));
const o = [];
const cell = async (src, x, y, ex) => { let i = sharp(src); if (ex) i = i.extract(ex); o.push({ input: await i.resize({ width: W, height: H, fit: "cover", position: "top" }).toBuffer(), left: x, top: y }); };
const rows = [["Today's site", [0, 1, 2]], ["Direction B, Glass Bench", ["B-home", "B-catalogue", "B-product"]], ["B2, Premium Editorial", ["home", "catalogue", "product"]]];
for (const [r, [name, set]] of rows.entries()) {
  const y = g + r * (H + L + g);
  o.push({ input: text(name, W), left: g, top: y });
  for (const [c, s] of set.entries()) await cell(r === 0 ? M + "directions-overview.jpg" : r === 1 ? `${M}${s}.jpg` : `screens/${s}-1440-first.jpg`, g + c * (W + g), y + L, r === 0 ? OV[c] : undefined);
}
await sharp({ create: { width: 3 * W + 4 * g, height: 3 * (H + L + g) + g, channels: 3, background: "#fff" } }).composite(o).jpeg({ quality: 88 }).toFile("screens/before-after.jpg");

const p = [], hh = 2300; let x = g;
for (const [n, w] of [["home-1440", 720], ["catalogue-1440", 720], ["product-1440", 720], ["home-390", 330], ["catalogue-390", 330], ["product-390", 330]]) {
  const b = await sharp(`screens/${n}.jpg`).resize({ width: w }).toBuffer({ resolveWithObject: true });
  p.push({ input: await sharp(b.data).extract({ left: 0, top: 0, width: w, height: Math.min(hh, b.info.height) }).toBuffer(), left: x, top: g }); x += w + g;
}
await sharp({ create: { width: x, height: hh + 2 * g, channels: 3, background: "#fff" } }).composite(p).jpeg({ quality: 86 }).toFile("screens/overview.jpg");
