/**
 * FINISH A SHOT — 16-bit render in, delivery JPEG out.
 *
 *   node scripts/photo/finish.mjs <render.png> <out.jpg>
 *
 * One thing only: a trace of sensor grain, so flat paper and backdrop are not
 * mathematically smooth (and do not band when compressed). No sharpening, no
 * colour, no retouching: what is wrong in a frame is put right in the studio.
 */
import sharp from "sharp";

const [input, out] = process.argv.slice(2);
const GRAIN = 1.3; // standard deviation, in 8-bit levels

const { data, info } = await sharp(input)
  .removeAlpha()
  .toColourspace("rgb16")
  .raw({ depth: "ushort" })
  .toBuffer({ resolveWithObject: true });
const pixels = new Uint16Array(data.buffer, data.byteOffset, data.length / 2);
const result = Buffer.alloc(pixels.length);

// A seeded generator, so the same render always finishes to the same file.
let seed = 0x9e3779b9;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
for (let i = 0; i < pixels.length; i += info.channels) {
  const g = GRAIN * Math.sqrt(-2 * Math.log(random() || 1e-9)) * Math.cos(2 * Math.PI * random());
  for (let c = 0; c < info.channels; c += 1)
    result[i + c] = Math.max(0, Math.min(255, Math.round(pixels[i + c] / 257 + g)));
}
await sharp(result, { raw: { width: info.width, height: info.height, channels: info.channels } })
  .jpeg({ quality: 92, chromaSubsampling: "4:4:4", mozjpeg: true })
  .toFile(out);
console.log(`${out}  ${info.width}x${info.height}`);
