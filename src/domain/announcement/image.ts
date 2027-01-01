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

type Rgb = readonly [number, number, number];
/** The site's ink and paper: the two colours the words may have. */
const INK: Rgb = [20, 20, 20];
const PAPER: Rgb = [250, 249, 246];
/** Above the 7:1 of AAA, because some of the picture still shows through. */
const TONE_CONTRAST = 12;

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contrast(a: Rgb, b: Rgb): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const parse = (tone: string): Rgb =>
  [1, 3, 5].map((i) => Number.parseInt(tone.slice(i, i + 2), 16)) as unknown as Rgb;

/** Whether the words on that colour are ink. Otherwise they are paper. */
export const isLight = (tone: string) => contrast(parse(tone), INK) > contrast(parse(tone), PAPER);

/** A picture's colour, moved only as far as its words need to be read. */
export function toneFrom(rgb: Rgb): string {
  const light = luminance(rgb) > 0.3;
  const [away, words]: [Rgb, Rgb] = light ? [PAPER, INK] : [[0, 0, 0], PAPER];
  let tone = rgb;
  for (let k = 0; k <= 1 && contrast(tone, words) < TONE_CONTRAST; k += 0.04) {
    tone = rgb.map((v, i) => Math.round(v + (away[i]! - v) * k)) as unknown as Rgb;
  }
  return `#${tone.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

export const PUBLIC_IMAGES = "/api/anuncios/imagen";
export const PANEL_IMAGES = "/ops/anuncios/imagen";

/** What leaves a phone is reduced in the browser first, so this is never reached by one. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Narrower than this it would be enlarged, and look it. */
export const MIN_IMAGE_WIDTH = 600;

export const isImageId = (id: string) => /^im_[A-Za-z0-9_-]{16}$/.test(id);
export const isAnnouncementId = (id: string) => /^an_[A-Za-z0-9_-]{16}$/.test(id);
