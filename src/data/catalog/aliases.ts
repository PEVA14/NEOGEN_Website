import { siteConfig } from "@/config/site";

import type { Product } from "./types";

/**
 * OTHER NAMES A PRODUCT IS FOUND BY — approved ones only (BUS-02).
 *
 * The alternative name its own record states (`subtitle`) is one already. The
 * rest are listed here by slug, and each is a name the site already prints for
 * that product: the free water's, in `config/site`, and the one in the
 * glossary. Case, accents, spaces, hyphens and the Spanish ending need no alias
 * (`lib/search`): "TB-500", "ghk cu" and "tirzepatida" are found without one.
 *
 * ADDING ONE IS THE OWNER'S DECISION. An alias says two names are the same
 * compound, which is a statement about the product. Nothing here is shown:
 * results always print the official name.
 */
const APPROVED: Readonly<Record<string, readonly string[]>> = {
  [siteConfig.gift.slug]: Object.values(siteConfig.gift.name),
  "sterile-water": ["Agua estéril", "Sterile water"],
};

export function searchAliases(product: Product): readonly string[] {
  return [...(product.subtitle ? [product.subtitle] : []), ...(APPROVED[product.slug] ?? [])];
}
