import { firstPaidAt } from "./sales";

import type { Order } from "./types";

/**
 * HOW OFTEN EACH PRODUCT WAS ORDERED, LATELY — what the storefront's notices
 * may speak of (`domain/notices`).
 *
 * Counted in orders, not in vials: one person buying ten is one order. An
 * order counts only while the sale stands. Left out:
 *
 *   test payments, which bought nothing
 *   an order refunded, disputed or cancelled, or with a refund on its way
 *   an order whose history does not say when it was paid
 *   the gift vials, which nobody chose (they are not lines of the order)
 *
 * The Postgres adapter says the same in SQL; `check:notices` compares the two.
 */
export interface DemandQuery {
  /** ISO instants. Orders first paid from `since` up to, not including, `to`. */
  since: string;
  /** Where the shorter count starts. */
  recentSince: string;
  to: string;
  testRefPrefixes: readonly string[];
}

export interface ProductDemand {
  slug: string;
  /** Orders with this product in the whole range, and since `recentSince`. */
  orders: number;
  recent: number;
  lastPaidAt: string;
}

export function productDemand(orders: readonly Order[], query: DemandQuery): ProductDemand[] {
  const [since, recentSince, to] = [query.since, query.recentSince, query.to].map(Date.parse);
  const found = new Map<string, ProductDemand>();
  for (const order of orders) {
    if (order.state !== "paid" || order.fulfilment.state === "cancelled") continue;
    if (order.refunds.length > 0) continue;
    if (query.testRefPrefixes.some((p) => order.providerRef?.startsWith(p))) continue;
    const paidAt = firstPaidAt(order);
    const at = paidAt ? Date.parse(paidAt) : NaN;
    if (!paidAt || !(at >= since && at < to)) continue;
    for (const slug of new Set(order.lines.map((l) => l.slug))) {
      const d = found.get(slug) ?? { slug, orders: 0, recent: 0, lastPaidAt: paidAt };
      found.set(slug, {
        slug,
        orders: d.orders + 1,
        recent: d.recent + (at >= recentSince ? 1 : 0),
        lastPaidAt: at > Date.parse(d.lastPaidAt) ? paidAt : d.lastPaidAt,
      });
    }
  }
  return [...found.values()].sort((a, b) => (a.slug < b.slug ? -1 : 1));
}
