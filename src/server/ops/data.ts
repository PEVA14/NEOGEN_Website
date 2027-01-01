import "server-only";

import { formatStrength, publishedProducts } from "@/data/catalog";
import { available } from "@/domain/inventory";

import type { StockLevel } from "@/domain/inventory";

/** At this many units left to sell, or fewer, the panel says "quedan pocos". */
export const LOW_STOCK = 5;

/** Counted, still selling, and about to run out. */
export function isLow(level: StockLevel): boolean {
  const left = available(level);
  return left > 0 && left <= LOW_STOCK;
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
