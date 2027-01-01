/**
 * THE PAGE'S OWN WHITE, AS A LIGHT. Explora's first panel has no wall: the vial
 * stands on the page (owner, 2026-12-31: "que el fondo sea el mismo blanco de la
 * página para que sea seamless").
 *
 * The set is photographed twice, with the vial and without it (`explora.py
 * --light page`, `--bare`). The first divided by the second is what the vial
 * does to the wall, and nothing else: its shadow, its light through the glass.
 * That, on the page's colour, is the picture. Where the vial does nothing the
 * picture is transparent, so it is the page there, not a match for it.
 *
 *   node scripts/photo/page-light.mjs <with.png> <bare.png> <out.png>
 */
import sharp from "sharp";

/** `--neogen-paper` (src/styles/tokens.css). */
const PAGE = [0xfa, 0xf9, 0xf6];
/** From this many levels off the page's colour a pixel starts to show, and is whole. */
const SHOWS = [1.5, 7];
/** The label throws a little light back on the wall. Up to here it is not drawn: paper is the whitest thing on the page. */
const BOUNCE = 0.045;
/** The page's side of the picture (top and left) fades out over this share of it: no edge, not by one level. */
const EDGE = 0.035;

const [withVial, bare, out] = process.argv.slice(2);
const { data: a, info } = await sharp(withVial)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
/* The empty wall is a slow gradient: small and blurred is enough, and its grain does not print. */
const b = await sharp(await sharp(bare).removeAlpha().blur(6).toBuffer())
  .resize(info.width, info.height, { kernel: "cubic" })
  .raw()
  .toBuffer();

const pixels = Buffer.alloc(info.width * info.height * 4);
for (let i = 0, k = 0; k < pixels.length; i += 3, k += 4) {
  let off = 0;
  const seen = PAGE.map((page, c) => {
    const does = a[i + c] / b[i + c];
    const value = Math.min(255, page * (does > 1 ? 1 + Math.max(0, does - 1 - BOUNCE) : does));
    off = Math.max(off, Math.abs(value - page));
    return value;
  });
  const x = (k / 4) % info.width;
  const y = Math.floor(k / 4 / info.width);
  const edge = Math.min(1, Math.min(x / info.width, y / info.height) / EDGE);
  const shows = Math.min(1, Math.max(0, (off - SHOWS[0]) / (SHOWS[1] - SHOWS[0])));
  /* What is seen, over the page, is exactly `seen` wherever it can be. */
  seen.forEach((value, c) => {
    const under = shows > 0 ? (value - PAGE[c] * (1 - shows)) / shows : PAGE[c];
    pixels[k + c] = Math.round(Math.min(255, Math.max(0, under)));
  });
  pixels[k + 3] = Math.round(shows * edge * edge * (3 - 2 * edge) * 255);
}
await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 4 } })
  .png()
  .toFile(out);
