/**
 * THE BOX'S PRINT — redrawn from the owner's photographs of the real one
 * (2026-12-30), because the print file is not in the repository. If it turns
 * up, use it instead of this.
 *
 *   node scripts/photo/box-art.mjs --out "3d assets/photo/box"
 *
 * Writes <out>-front.png, -front-foil.png (white where the print is blue metal
 * foil), -side.png and -top.png, at 80 pixels a millimetre.
 *
 * LEFT OFF: the flag and "MADE IN USA" at the front's lower left, for the same
 * reason they are off the label: no record supports the origin. The other wide
 * face and the right side print a purity figure, "sterile" and a storage line;
 * they are not drawn, so a set must keep them out of sight.
 */
import { chromium } from "playwright-core";
import sharp from "sharp";

const at = process.argv.indexOf("--out");
const out = at === -1 ? "3d assets/photo/box" : process.argv[at + 1];
const PX = 80;
const [W, D, H] = [35.5, 19, 42.5]; // mm; `box.py` has the same three

/** The lockup from the label's artwork, in one colour on nothing. */
async function lockup(rgb) {
  const region = { left: 540, top: 210, width: 940, height: 320 };
  const alpha = await sharp("3d assets/reta-v4-label.png")
    .extract(region)
    .flatten({ background: "#fff" })
    .greyscale()
    .negate()
    .resize(region.width * 2, region.height * 2, { kernel: "lanczos3" })
    .linear(2.2, -150)
    .toColourspace("b-w")
    .raw()
    .toBuffer();
  const size = { width: region.width * 2, height: region.height * 2 };
  const png = await sharp({ create: { ...size, channels: 3, background: rgb } })
    .joinChannel(alpha, { raw: { ...size, channels: 1 } })
    .png()
    .toBuffer();
  const trimmed = await sharp(png).trim({ threshold: 1 }).png().toBuffer();
  return `data:image/png;base64,${trimmed.toString("base64")}`;
}

/** The molecule drawing: [u, v, size] on the front, and which nodes it joins. */
const NODES = [
  [0.874, 0.55, 0.8],
  [0.936, 0.6, 1.25],
  [0.771, 0.612, 0.8],
  [0.832, 0.672, 1.15],
  [0.924, 0.754, 1.15],
  [0.704, 0.77, 1],
  [0.596, 0.832, 0.9],
  [0.857, 0.832, 1.05],
  [0.992, 0.48, 0.55],
  [0.53, 0.79, 0.55],
  [0.49, 0.85, 0.55],
  [0.88, 0.443, 0.25],
  [0.944, 0.4, 0.2],
  [0.685, 0.62, 0.25],
  [0.737, 0.654, 0.28],
  [0.557, 0.73, 0.3],
  [0.655, 0.72, 0.28],
  [0.818, 0.754, 0.22],
  [0.892, 0.676, 0.22],
  [0.94, 0.69, 0.2],
  [0.468, 0.765, 0.25],
  [0.63, 0.77, 0.2],
  [0.985, 0.7, 0.22],
];
const LINKS = [
  [0, 1],
  [0, 2],
  [2, 3],
  [1, 3],
  [3, 5],
  [3, 4],
  [4, 7],
  [5, 7],
  [5, 6],
  [1, 8],
  [6, 9],
  [9, 10],
  [0, 11],
  [11, 12],
  [2, 13],
  [2, 14],
  [9, 15],
  [5, 16],
  [3, 17],
  [9, 20],
  [6, 21],
  [4, 22],
  [1, 4],
];

function network() {
  const p = NODES.map(([u, v, s]) => [u * W * PX, v * H * PX, s * PX]);
  const body = [];
  for (const [a, b] of LINKS) {
    const [x1, y1] = p[a];
    const [x2, y2] = p[b];
    body.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7fa6cf" stroke-width="5" opacity=".38"/>`,
    );
    // Each end of a bond thickens into its atom.
    for (const [from, to] of [
      [p[a], p[b]],
      [p[b], p[a]],
    ]) {
      const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
      const long = Math.hypot(dx, dy);
      const reach = Math.min(from[2] * 1.7, long / 2);
      const [nx, ny] = [(-dy / long) * from[2] * 0.17, (dx / long) * from[2] * 0.17];
      body.push(
        `<path d="M${from[0] + nx} ${from[1] + ny}L${from[0] + (dx / long) * reach} ${from[1] + (dy / long) * reach}L${from[0] - nx} ${from[1] - ny}Z" fill="#2f78b8" opacity=".85"/>`,
      );
    }
  }
  for (const [x, y, s] of p) {
    body.push(`<circle cx="${x}" cy="${y}" r="${s * 0.9}" fill="url(#halo)"/>`);
    body.push(`<circle cx="${x}" cy="${y}" r="${s * 0.36}" fill="url(#atom)"/>`);
  }
  return `<svg width="${W * PX}" height="${H * PX}" style="left:0;top:0"><defs>
    <radialGradient id="halo"><stop offset="0" stop-color="#5fa3dc" stop-opacity=".5"/><stop offset="1" stop-color="#5fa3dc" stop-opacity="0"/></radialGradient>
    <radialGradient id="atom" cx=".36" cy=".32"><stop offset="0" stop-color="#8cc4ee"/><stop offset=".5" stop-color="#2b78bd"/><stop offset="1" stop-color="#164f93"/></radialGradient>
  </defs>${body.join("")}</svg>`;
}

const mm = (v) => `${v * PX}px`;
const type =
  "font-family:'Avenir Next';font-weight:700;color:#fff;text-align:center;white-space:nowrap";
const NAVY = "#1b1d5c";
const [ink, white] = [await lockup("#0b1a6e"), await lockup("#ffffff")];

const front = `
  ${network()}
  <img src="${ink}" style="left:${mm(0.135 * W)};top:${mm(0.16 * H)};width:${mm(0.765 * W)}">
  <div style="left:0;top:${mm(0.892 * H)};width:100%;height:${mm(0.108 * H + 0.2)};background:#0b1a6e"></div>
  <div style="left:0;width:100%;top:${mm(0.892 * H)};line-height:${mm(0.103 * H)};font-size:${mm(1.55)};letter-spacing:.055em;${type}">RESEARCH USE ONLY</div>`;

const PAGES = {
  front: [W, H, "#fff", front],
  side: [
    D,
    H,
    "#fff",
    `
    <div style="left:${mm(0.385 * D)};top:${mm(0.17 * H)};width:${mm(0.17 * D)};height:${mm(0.69 * H)};background:${NAVY}"></div>
    <div style="left:${mm(0.47 * D)};top:${mm(0.515 * H)};transform:translate(-50%,-50%) rotate(-90deg);font-size:${mm(2.35)};letter-spacing:.035em;${type}">NEOGENPEPTIDES.MX</div>`,
  ],
  top: [
    W,
    D,
    NAVY,
    `<img src="${white}" style="left:${mm(0.18 * W)};top:${mm(0.27 * D)};width:${mm(0.64 * W)}">`,
  ],
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
async function shoot(name, [w, h, ground, body], filter = "") {
  const page = await browser.newPage({
    viewport: { width: Math.round(w * PX), height: Math.round(h * PX) },
  });
  await page.setContent(
    `<style>*{margin:0}body{background:${ground};overflow:hidden}body>*{position:absolute}${filter}</style>${body}`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}-${name}.png` });
  await page.close();
}
await Promise.all([
  ...Object.entries(PAGES).map(([name, page]) => shoot(name, page)),
  // The foil: the same page with the drawing gone, foil white and the rest black.
  shoot(
    "front-foil",
    [W, H, "#000", front],
    "svg{display:none}img{filter:brightness(0) invert(1)}div{background:#fff!important}div+div{background:none!important;color:#000!important}",
  ),
]);
await browser.close();
console.log(`${out}-{front,front-foil,side,top}.png`);
