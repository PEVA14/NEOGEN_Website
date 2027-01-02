import { activeShipment } from "@/domain/order/operations";

import { available } from "./types";

import type { Availability } from "@/data/commerce/types";
import type { Order } from "@/domain/order/types";
import type { HoldLine, HoldRequest, StockLevel } from "./types";

export * from "./types";

/**
 * WHAT THE SHELF SHOULD SAY ABOUT THIS ORDER — derived, never counted.
 *
 *   consumed   the parcel left (fulfilled, or a carrier has it)
 *   released   cancelled before dispatch, or not paid and nothing in flight
 *   held       payment in flight or taken, parcel not yet out
 *
 * The server compares this with the store after every order change and moves
 * the difference, so a missed step (a crash between the order write and the
 * stock write) is repaired by the next change rather than lost.
 */
export type DesiredHold = "held" | "released" | "consumed";

export function desiredHold(order: Order): DesiredHold {
  const shipment = activeShipment(order);
  if (
    order.fulfilment.state === "fulfilled" ||
    (shipment !== null && shipment.state !== "pending" && shipment.state !== "cancelled")
  ) {
    return "consumed";
  }
  if (order.fulfilment.state === "cancelled") return "released";
  switch (order.state) {
    case "payment_processing":
    case "pending_payment":
    case "paid":
    case "disputed":
      return "held";
    default:
      return "released";
  }
}

/**
 * One request per SKU, quantities summed. The free waters count: they leave the
 * same shelf as the ones sold. A line sold as made-to-order may take more than
 * the shelf has.
 */
export function holdLines(order: Pick<Order, "lines" | "gifts">): HoldRequest[] {
  const by = new Map<string, number>();
  for (const line of [...order.lines, ...(order.gifts ?? [])]) {
    by.set(line.variantId, (by.get(line.variantId) ?? 0) + line.quantity);
  }
  const owed = new Set(order.lines.filter((l) => l.madeToOrder).map((l) => l.variantId));
  return [...by.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([variantId, quantity]) => ({
      variantId,
      quantity,
      ...(owed.has(variantId) ? { madeToOrder: true } : {}),
    }));
}

/**
 * HOW MANY UNITS ONE ORDER STILL LACKS of one product. What is on the shelf
 * goes to whoever ordered first, so `holds` comes oldest first, as `heldBy`
 * returns it. Zero means the product for this order is here.
 */
export function unitsMissing(
  level: StockLevel,
  holds: readonly Pick<HoldLine, "orderId" | "quantity">[],
  orderId: string,
): number {
  let left = Math.max(0, level.onHand);
  for (const hold of holds) {
    if (hold.orderId === orderId) return Math.max(0, hold.quantity - left);
    left = Math.max(0, left - hold.quantity);
  }
  return 0;
}

/** Pure validation shared by both stores. */
export function validAdjustment(mode: "count" | "adjustment", quantity: number): boolean {
  if (!Number.isInteger(quantity) || Math.abs(quantity) > 100_000) return false;
  return mode === "count" ? quantity >= 0 : quantity !== 0;
}

/**
 * WHAT A CUSTOMER IS TOLD ABOUT ONE VARIANT'S STOCK (owner, 2026-10-15; B4).
 *
 * A state, never a number: customers never see quantities. The curated map
 * (`data/commerce/availability.ts`) is the base; a COUNTED variant with fewer
 * units left than `quantity` becomes "made-to-order": it can always be
 * ordered, and arrives later (owner, 2027-01-01). Only the owner's curated
 * "unavailable" stops a sale.
 *
 * An UNCOUNTED variant (no stock level) is made to order too (owner,
 * 2027-01-01): only what someone has counted is promised with the normal
 * shipping time. Before, 147 products nobody had counted were. A curated
 * "in-stock" is the owner saying otherwise by hand.
 */
export function customerAvailability(
  curated: Availability | null,
  level: StockLevel | null,
  quantity = 1,
): Availability | null {
  if (curated === "unavailable") return "unavailable";
  if (level === null) return curated === "in-stock" ? "in-stock" : "made-to-order";
  return available(level) < quantity ? "made-to-order" : curated;
}

/**
 * May an operator's change leave this many units? Fewer than the orders have
 * set aside is fine: that is product still on its way. Fewer than none is not,
 * unless the count was already below (a parcel left before its product was
 * recorded) and this change brings it back up.
 */
export function canLeave(onHand: number, before: number): boolean {
  return onHand >= 0 || onHand > before;
}
