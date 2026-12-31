/**
 * THE PRODUCT PAGE'S GALLERY — every presentation wearing its own label
 * (2026-12-30).
 *
 * The catalogue's still prints a product's RANGE ("5 – 60 MG"), because a card
 * stands for all of its presentations. No vial that ships carries a range, so
 * the product page shows the one selected: a cut-out per presentation for the
 * bench, and its label close up. One set and one camera for all 85 products,
 * the flagships included.
 *
 * Shot by `npm run capture:presentations`, which records what each file prints
 * in `presentationStills.json`; `check:media` holds that record to the
 * catalogue. Images are cached for a year by name: to re-shoot what has
 * shipped, raise `VERSION`.
 *
 * Renders of the 3D model, never photographs, and captioned as such.
 */
import type { Strength } from "@/data/catalog/types";

export const VERSION = "v1";

/**
 * WHERE THE RENDER IS NOT THE CONTAINER. Every picture is the 3 ml vial, the
 * only container photographed and measured. A presentation of more than that
 * ships in another one, so the page says so beside its pictures until the real
 * container can be modelled.
 */
const RENDERED_ML = 3;
export const inRenderedVial = (strength: Strength) =>
  !("ml" in strength) || strength.ml <= RENDERED_ML;

/** The close-ups' own frame; the bench cut-out uses `catalogueStills.BOX`. */
export const CLOSE_UP = { width: 1600, height: 2000 };

const folder = (slug: string) => `/images/products/${slug}`;

/** One presentation's vial, front on, cut out to `catalogueStills.BOX`. */
export const frontFile = (slug: string, variantId: string) =>
  `${folder(slug)}/front-${VERSION}-${variantId}.webp`;

/** One presentation's label, close up. */
export const labelFile = (slug: string, variantId: string) =>
  `${folder(slug)}/label-${VERSION}-${variantId}.webp`;

/** A flagship's floor and shadow on the neutral set (every other has its own). */
export const frontGround = (slug: string) => `${folder(slug)}/front-${VERSION}-ground.jpg`;

/** The closure: every product ships in one container, so one picture. */
export const CLOSURE_FILE = `/images/containers/closure-${VERSION}.webp`;
