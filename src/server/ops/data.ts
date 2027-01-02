import "server-only";

import { formatStrength, publishedProducts } from "@/data/catalog";
import { available, unitsMissing } from "@/domain/inventory";
import { waitsForProduct } from "@/domain/order";
import { signal } from "@/server/observe";
import { inventoryStore } from "@/server/persistence";

import type { HoldLine, StockLevel } from "@/domain/inventory";
import type { Order } from "@/domain/order";

/** At this many units left to sell, or fewer, the panel says "quedan pocos". */
export const LOW_STOCK = 5;

/** Counted, still selling, and about to run out. */
export function isLow(level: StockLevel): boolean {
  const left = available(level);
  return left > 0 && left <= LOW_STOCK;
}

/** What one waiting order still lacks: units by SKU. Empty means it is all here. */
export type Missing = ReadonlyMap<string, number>;

/**
 * WHAT THE WAITING ORDERS LACK, by order id. Only orders that wait for
 * product are in the answer (`waitsForProduct`), and what is on the shelf is
 * given to the oldest order first. If the stock cannot be read, the answer is
 * empty and the console says "wait" without saying how much is missing.
 */
export async function missingFor(orders: readonly Order[]): Promise<ReadonlyMap<string, Missing>> {
  const waiting = orders.filter(waitsForProduct);
  const answer = new Map<string, Missing>();
  if (waiting.length === 0) return answer;
  try {
    const store = inventoryStore();
    const levels = new Map((await store.levels()).map((l) => [l.variantId, l]));
    const ids = new Set(waiting.flatMap((o) => o.lines.map((l) => l.variantId)));
    const holds = new Map<string, readonly HoldLine[]>();
    for (const id of ids) if (levels.has(id)) holds.set(id, await store.heldBy(id));
    for (const order of waiting) {
      const missing = new Map<string, number>();
      for (const { variantId, quantity, madeToOrder } of order.lines) {
        const level = levels.get(variantId);
        /* Made to order and never counted: nobody has said it is here. */
        const uncounted = madeToOrder ? quantity : 0;
        const units = level ? unitsMissing(level, holds.get(variantId) ?? [], order.id) : uncounted;
        if (units > 0) missing.set(variantId, units);
      }
      answer.set(order.id, missing);
    }
  } catch {
    signal("inventory.sync_failed", "warn", { view: "waiting_orders" });
    return new Map();
  }
  return answer;
}

/** Every sellable SKU with a readable label — the inventory form's options. */
export function skuOptions(): { id: string; label: string }[] {
  return publishedProducts
    .flatMap((p) =>
      p.variants.map((v) => ({ id: v.id, label: `${p.name} · ${formatStrength(v.strength)}` })),
    )
    .sort((a, b) => a.label.localeCompare(b.label, "es"));
}

export function skuLabel(id: string): string {
  return skuOptions().find((o) => o.id === id)?.label ?? id;
}
