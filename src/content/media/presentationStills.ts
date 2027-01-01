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
import type { Product, Strength } from "@/data/catalog/types";

import PHOTO from "./photoStills.json" with { type: "json" };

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

/**
 * WHERE THE RENDER IS NOT THE CONTENTS. Every picture shows liquid, and
 * everything but the waters ships as powder (owner, 2026-12-31), so the page
 * says so beside its pictures. That includes the four 10 ml products that are
 * not waters (owner, 2027-01-01): a volume in the strength does not mean liquid.
 */
export const shipsAsPowder = (product: Pick<Product, "category">) =>
  product.category !== "solvents";

/** The close-ups' own frame; the bench cut-out uses `catalogueStills.BOX`. */
export const CLOSE_UP = { width: 1600, height: 2000 };

const folder = (slug: string) => `/images/products/${slug}`;

/*
 * THE PHOTOGRAPHED SET (`scripts/photo`, provisional). One take of the vial per
 * angle in the catalogue's own light, wearing each presentation's label: the
 * same camera and the same `catalogueStills.BOX` as v1, so either can stand on
 * the same ground. Presentations with no agreed label file (the 10 ml ones and
 * the waters) keep v1. SERVER ONLY: it names variants, which client bundles may
 * not carry.
 */
const PHOTOGRAPHED = new Set(Object.values(PHOTO).flat());
export const isPhotographed = (variantId: string) => PHOTOGRAPHED.has(variantId);

/** One presentation's vial, front on, cut out to `catalogueStills.BOX`. */
export const frontFile = (slug: string, variantId: string) =>
  `${folder(slug)}/front-${isPhotographed(variantId) ? "v3" : VERSION}-${variantId}.webp`;

/** Three quarters, from above; null where it was not photographed. */
export const angleFile = (slug: string, variantId: string) =>
  isPhotographed(variantId) ? `${folder(slug)}/angle-v1-${variantId}.webp` : null;

/** One presentation's label, close up and whole: the longest name reads to its end. */
export const labelFile = (slug: string, variantId: string) =>
  `${folder(slug)}/label-${isPhotographed(variantId) ? "v3" : VERSION}-${variantId}.webp`;

/** v1's own floor and shadow for a flagship; the photographed set stands on `SHELF_GROUND`. */
export const frontGround = (slug: string) => `${folder(slug)}/front-${VERSION}-ground.jpg`;

/** The closure: every product ships in one container, so one picture. */
export const CLOSURE_FILE = "/images/containers/closure-v3.webp";
