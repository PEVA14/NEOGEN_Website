import "server-only";

import { randomBytes } from "node:crypto";

import sharp from "sharp";

import { MIN_IMAGE_WIDTH, widthsFor } from "@/domain/announcement";

import type { StoredImage } from "@/domain/announcement";

/**
 * AN UPLOADED PICTURE, MADE SAFE AND LIGHT.
 *
 * The file that arrives is never stored or served. It is decoded, and what is
 * kept is a new WebP drawn from its pixels: whatever else the file carried — a
 * script, a payload after the image, the place where a phone took it — is gone.
 *
 * The format is read from the bytes, never from the name or the declared type.
 * Only photographs: no SVG (it can hold code), no GIF, no PDF.
 */
const FORMATS = new Set(["jpeg", "png", "webp", "heif"]);
const MAX_PIXELS = 50_000_000;
const MAX_WIDTH = 1760;

export type ImageProblem = "image_type" | "image_broken" | "image_small";
export type ImageResult = { ok: true; image: StoredImage } | { ok: false; reason: ImageProblem };

export async function prepareImage(bytes: Uint8Array, now = new Date()): Promise<ImageResult> {
  try {
    const source = sharp(bytes, { limitInputPixels: MAX_PIXELS, failOn: "error" });
    const meta = await source.metadata();
    if (!FORMATS.has(meta.format ?? "") || (meta.pages ?? 1) > 1) {
      return { ok: false, reason: "image_type" };
    }
    /* `autoOrient` turns a phone's photograph upright before its note of how is dropped. */
    const upright = await source
      .autoOrient()
      .resize({ width: MAX_WIDTH, height: 2400, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#faf9f6" })
      .toColourspace("srgb")
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width, height, channels } = upright.info;
    if (width < MIN_IMAGE_WIDTH) return { ok: false, reason: "image_small" };
    const files = await Promise.all(
      widthsFor(width).map(async (w) => ({
        width: w,
        webp: await sharp(upright.data, { raw: { width, height, channels } })
          .resize({ width: w })
          .webp({ quality: 82, effort: 5, smartSubsample: true })
          .toBuffer(),
      })),
    );
    const id = `im_${randomBytes(12).toString("base64url")}`;
    return { ok: true, image: { id, width, height, createdAt: now.toISOString(), files } };
  } catch {
    return { ok: false, reason: "image_broken" };
  }
}
