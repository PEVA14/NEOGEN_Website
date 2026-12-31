import { siteConfig } from "@/config/site";

import type { Locale } from "@/i18n/config";

/**
 * THE FREE WATER (owner, 2026-12-30): one 3 ml vial of bacteriostatic water
 * with every vial sold.
 *
 * COUNTED HERE, ONCE. The bag, the checkout, the order, the emails and the
 * packing slip all ask this file, so the number a customer is promised is the
 * number that gets packed.
 *
 * NOT A PRICED LINE. A gift never enters a subtotal, a total or what is sent
 * to the payment provider. It is recorded on the order next to the lines.
 *
 * Safe in the browser: it reads the config and never the catalogue or prices.
 */
export interface OrderGift {
  variantId: string;
  slug: string;
  /** In the customer's language, frozen with the order. */
  name: string;
  presentation: string;
  quantity: number;
}

/** How many gift vials a set of lines earns. Waters earn none. */
export function giftUnits(lines: readonly { slug: string; quantity: number }[]): number {
  const { perUnit, notWith } = siteConfig.gift;
  return lines
    .filter((line) => !(notWith as readonly string[]).includes(line.slug))
    .reduce((n, line) => n + line.quantity * perUnit, 0);
}

/** Does buying this product come with the gift? */
export function comesWithGift(slug: string): boolean {
  return giftUnits([{ slug, quantity: 1 }]) > 0;
}

/** The gift line for a set of lines, or none. */
export function giftsFor(
  lines: readonly { slug: string; quantity: number }[],
  locale: Locale,
): OrderGift[] {
  const quantity = giftUnits(lines);
  if (quantity === 0) return [];
  const { variantId, slug, name, presentation } = siteConfig.gift;
  return [{ variantId, slug, name: name[locale], presentation, quantity }];
}
