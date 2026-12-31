import SCENES from "./scenes.json" with { type: "json" };

import type { WorldId } from "@/config/worlds";

/**
 * THE FLAGSHIPS' SETS, PHOTOGRAPHED: each world as a place, with its vial cut
 * out of it so it can leave (`scripts/photo/scenes/layers.py`, provisional).
 *
 *   wide  8:5, the vial at the left third: the catalogue's double card.
 *   tall  4:5, the vial centred: the homepage's three worlds.
 *
 * Boxes are fractions of the frame. The cut-out is one file per presentation,
 * chosen on the server (`sceneFile`).
 */
export interface Scene {
  ground: string;
  frame: { width: number; height: number };
  box: { x: number; y: number; w: number; h: number };
  object: { x: number; y: number; w: number; h: number };
}

export function sceneFor(slug: string, shape: "wide" | "tall"): Scene | null {
  const scene = SCENES[slug as WorldId];
  if (!scene) return null;
  const ground = `/images/products/${slug}/scene-${shape === "tall" ? "tall-" : ""}ground.webp`;
  return { ground, ...scene[shape] };
}

/** One presentation's vial, lit by its own set. */
export const sceneFile = (slug: string, variantId: string) =>
  `/images/products/${slug}/scene-${variantId}.webp`;
