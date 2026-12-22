/**
 * RENDER THE BARE CONTAINER — the vial without its label, for the spec
 * ribbon's bench (`components/spec-ribbon`).
 *
 *   npm run dev
 *   node scripts/capture-container.mjs v5-traced
 *
 * The studio page on the neutral rig, square on and level, label off
 * (`?label=none`), cut out by its own mask. Writes
 * `public/images/containers/<name>.webp` and prints what `benches.ts` needs:
 * the picture's size and the body's radius. Re-run under a NEW name whenever
 * the container's shape or materials change — images are cached for a year.
 */
import { chromium } from "playwright-core";
import sharp from "sharp";

/* The machine's own GPU. The glass traces light through its liquid
   (`studio/liquid.ts`), which software WebGL is too slow to finish. */
const GPU_ARGS =
  process.platform === "darwin"
    ? ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"]
    : ["--enable-gpu", "--ignore-gpu-blocklist"];

const [name, base = "http://localhost:3000", model = ""] = process.argv.slice(2);
if (!name) {
  console.error("usage: node scripts/capture-container.mjs <name> [base URL] [/models/x.glb]");
  process.exit(1);
}
const decode = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: GPU_ARGS,
});
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1900 } });
  // Not a flagship: any product without a rig of its own gets the neutral one.
  await page.goto(
    `${base}/es/estudio/semaglutide?w=1440&dpr=2&label=none&yaw=0&cy=-0.03${model && `&model=${model}`}`,
  );
  await page.waitForFunction(() => window.__studio?.ready === true, null, { timeout: 180_000 });
  const [full, mask] = await page.evaluate(() => [
    window.__studio.capture(),
    window.__studio.captureMask(),
  ]);
  const rgb = decode(full);
  const { width: W, height: H } = await sharp(rgb).metadata();
  const alpha = await sharp(decode(mask)).removeAlpha().greyscale().raw().toBuffer();
  let [x0, y0, x1, y1] = [W, H, -1, -1];
  for (let i = 0; i < alpha.length; i += 1) {
    if (alpha[i] <= 8) continue;
    const x = i % W;
    const y = (i - x) / W;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  const cut = await sharp(await sharp(rgb).removeAlpha().raw().toBuffer(), {
    raw: { width: W, height: H, channels: 3 },
  })
    .joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } })
    .png()
    .toBuffer();
  const out = `public/images/containers/${name}.webp`;
  await sharp(cut).extract(box).webp({ quality: 88, effort: 6 }).toFile(out);
  console.log(
    `  ${out}: ${box.width}×${box.height}, radius ${(box.width / 2 / box.height).toFixed(4)}`,
  );
} finally {
  await browser.close();
}
