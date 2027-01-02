import "server-only";

import { siteConfig } from "@/config/site";
import { bagPictures } from "@/content/media/bagPictures";
import { publishedProducts } from "@/data/catalog";
import { getPrices } from "@/data/commerce";
import { readAvailability } from "@/server/availability";

import type { BagFacts } from "@/domain/bag/facts";

/**
 * WHAT A BAG IN THE BROWSER IS CHECKED AGAINST — every published presentation's
 * price, stock state and picture, all of them printed on its page already. A
 * bag can be weeks old; its summary reads this before anyone continues, and the
 * checkout asks the registry again regardless.
 *
 * When the shelf could not be read, that is what each one says ("unchecked"),
 * unless the owner stopped its sale by hand.
 */
export async function bagFacts(): Promise<BagFacts> {
  const ids = publishedProducts.flatMap((p) => p.variants.map((v) => v.id));
  const pictures = bagPictures();
  const [prices, { states, read }] = await Promise.all([getPrices(ids), readAvailability(ids)]);
  const stock = (id: string) => {
    const state = states.get(id) ?? null;
    return read || state === "unavailable" ? state : "unchecked";
  };
  return Object.fromEntries(
    [...new Set([...ids, siteConfig.gift.variantId])].map((id) => [
      id,
      {
        price: prices.get(id)?.amount ?? null,
        stock: stock(id),
        image: pictures[id] ?? null,
      },
    ]),
  );
}
