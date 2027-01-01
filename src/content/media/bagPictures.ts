import { siteConfig } from "@/config/site";
import { publishedProducts } from "@/data/catalog";

import { frontFile } from "./presentationStills";

/**
 * EVERY PRESENTATION'S VIAL, BY ID — what the bag pictures its lines with.
 *
 * The bag lives in the browser, so the server cannot know which few it needs;
 * it hands over the addresses of all of them (no image is loaded until a line
 * uses it). Server only: it names the catalogue.
 */
export function bagPictures(): Record<string, string> {
  const { slug, variantId } = siteConfig.gift;
  const pictures: Record<string, string> = { [variantId]: frontFile(slug, variantId) };
  for (const product of publishedProducts) {
    for (const variant of product.variants) {
      pictures[variant.id] = frontFile(product.slug, variant.id);
    }
  }
  return pictures;
}
