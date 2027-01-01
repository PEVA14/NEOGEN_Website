import type { AnnouncementImage } from "./types";

/** The sizes a picture is stored in. One smaller than the first keeps its own width. */
export const IMAGE_WIDTHS = [640, 1080, 1760] as const;

/** Which files exist for a picture this wide. */
export function widthsFor(width: number): number[] {
  const smaller = IMAGE_WIDTHS.filter((w) => w < width);
  return [...smaller, width];
}

/**
 * A picture's `src` and `srcSet` under `base`: `/api/anuncios/imagen` for
 * visitors, `/ops/anuncios/imagen` for a signed-in operator.
 */
export function imageSource(image: AnnouncementImage, base: string) {
  const url = (w: number) => `${base}/${image.id}/${w}`;
  const widths = widthsFor(image.width);
  return {
    src: url(widths.at(-1)!),
    srcSet: widths.map((w) => `${url(w)} ${w}w`).join(", "),
  };
}

export const PUBLIC_IMAGES = "/api/anuncios/imagen";
export const PANEL_IMAGES = "/ops/anuncios/imagen";

/** What leaves a phone is reduced in the browser first, so this is never reached by one. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Narrower than this it would be enlarged, and look it. */
export const MIN_IMAGE_WIDTH = 600;

export const isImageId = (id: string) => /^im_[A-Za-z0-9_-]{16}$/.test(id);
export const isAnnouncementId = (id: string) => /^an_[A-Za-z0-9_-]{16}$/.test(id);
