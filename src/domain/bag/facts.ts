import type { Availability } from "@/data/commerce";

/** A state, never a number. `null` is on the shelf; "unchecked" is that nobody could look. */
export type StockState = Availability | "unchecked" | null;

/** What is true of a presentation now, by variant id (`/api/carrito`). */
export type BagFacts = Readonly<
  Record<string, { price: number | null; stock: StockState; image: string | null }>
>;

/** What had moved since the bag was filled, so the summary can say it. */
export interface BagChanges {
  repriced: readonly { variantId: string; name: string; was: number; now: number }[];
  removed: readonly { variantId: string; name: string }[];
}

/**
 * THE ONE TIME A BAG IS TOLD, from the state of each of its lines. Anything that
 * has to be brought in first, and all of it waits for that. One line whose state
 * is not known (`undefined`: not answered yet) and there is no time to tell.
 */
export function bagDelivery(
  stock: readonly (StockState | undefined)[],
): "made-to-order" | "general" | null {
  if (stock.some((state) => state === undefined || state === "unchecked")) return null;
  return stock.includes("made-to-order") ? "made-to-order" : "general";
}
