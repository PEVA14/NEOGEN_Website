import type { Money } from "@/data/commerce";

/**
 * THE BAG — what a customer has chosen, before it becomes an order.
 *
 * KEYED BY VARIANT, NOT BY PRODUCT. A 5 mg vial and a 60 mg vial of the same
 * compound are different things at different prices; collapsing them onto a
 * product would make the bag unable to express the most ordinary purchase in
 * this catalogue.
 *
 * A LINE CARRIES A PRICE SNAPSHOT. Prices in this repository are provisional
 * and will change when the owner confirms them, so a bag that stored only a
 * variant id would silently reprice itself under the customer. `unitPrice` is
 * what they were shown when they added it; a change is DETECTED and surfaced
 * rather than applied quietly (see `reconcile`).
 */
export interface BagLine {
  /** Variant id — the key. `reta-10mg`. */
  variantId: string;
  /** Product slug, so a line can link and label itself without a lookup. */
  slug: string;
  /** Product name as shown when added. */
  name: string;
  /** Formatted presentation — "10 mg". */
  presentation: string;
  /** Price per vial at the moment of adding. */
  unitPrice: Money;
  quantity: number;
}

export interface Bag {
  lines: readonly BagLine[];
  /** Total UNITS across all lines — what the header shows. */
  count: number;
}

/**
 * What the bag costs. Shipping is included in every order and IVA is included
 * in every price (owner, 2026-12-30), so the total is the goods.
 */
export interface BagTotals {
  subtotal: Money;
  shipping: Money;
  total: Money;
}
