import type { Order, PaymentState } from "./types";

/**
 * WHAT WAS CHARGED, AND WHEN — the rules behind the console's "Ventas".
 *
 * THE DATE IS THE PAYMENT'S: the first time the provider's word moved the order
 * from an unpaid state to `paid`. Not the order's creation, not its last
 * change, not its present state. So an order counts once, for ever, on one day:
 *
 *   a redelivered or refused "paid" is recorded under another event kind
 *   a dispute won moves `disputed → paid`, which is not a first payment
 *   a refund does not take the order out of the day it was paid
 *
 * `payment_event_applied` is the only kind that moves a payment to `paid`, and
 * it never carried an `axis`, old events or new, so the axis is not consulted.
 *
 * THE AMOUNT is the order's total, which is what the provider charged:
 * `reconcileSnapshot` refuses a payment for any other amount. It includes IVA
 * and whatever shipping the customer paid.
 *
 * AN ORDER WHOSE HISTORY HAS NO SUCH MOVE IS NOT GIVEN A DATE. It is counted
 * apart (`undated`) and belongs to no period.
 *
 * The Postgres adapter says the same in SQL, over every row;
 * `check:operations` compares the two.
 */

/** From `from` up to, not including, `to`. ISO instants. */
export interface SalesRange {
  from: string;
  to: string;
}

export interface SalesQuery {
  ranges: readonly SalesRange[];
  /** How the provider's TEST references begin. Those payments moved no money. */
  testRefPrefixes: readonly string[];
}

export interface SalesTotals {
  /** Orders first paid in the range, and what they were charged. Never reduced by a refund. */
  orders: number;
  gross: number;
  /** Refunds the provider confirmed in the range, whenever the order was paid. */
  refunds: number;
  refunded: number;
  /** Test payments in the range, left out of everything above. */
  tests: number;
}

export interface SalesReport {
  /** One per range asked, in the same order. */
  periods: SalesTotals[];
  /** Real payments or refunds the history cannot date. `ids` holds the first few. */
  undated: { count: number; ids: string[] };
}

/** An order that was ever paid is in one of these: nothing leads back out. */
export const ONCE_PAID: readonly PaymentState[] = ["paid", "refunded", "disputed"];
/** Where a FIRST payment comes from. `disputed` is missing on purpose. */
export const BEFORE_PAID: readonly PaymentState[] = [
  "created",
  "pending_payment",
  "payment_processing",
  "payment_failed",
];
export const UNDATED_SHOWN = 5;

const dated = (iso: string | null | undefined): string | null =>
  iso && !Number.isNaN(Date.parse(iso)) ? iso : null;

/** When the order was first paid, from its history. Null when the history does not say. */
export function firstPaidAt(order: Order): string | null {
  const move = order.events.find(
    (e) =>
      e.kind === "payment_event_applied" &&
      e.to === "paid" &&
      (BEFORE_PAID as readonly (string | null)[]).includes(e.from),
  );
  return dated(move?.at);
}

/** Every refund the provider confirmed, on its own date. */
export function confirmedRefunds(order: Order): { at: string | null; amount: number }[] {
  const confirmed = order.refunds.filter((r) => r.status === "confirmed");
  if (confirmed.length > 0) {
    return confirmed.map((r) => ({ at: dated(r.confirmedAt), amount: r.amount.amount }));
  }
  if (order.state !== "refunded") return [];
  /* Refunded before refunds had a record of their own: full, like all of them. */
  const move = order.events.find((e) => e.kind === "payment_event_applied" && e.to === "refunded");
  return [{ at: dated(move?.at), amount: order.totals.total.amount }];
}

export function salesReport(orders: readonly Order[], query: SalesQuery): SalesReport {
  const sold = orders
    .filter((o) => ONCE_PAID.includes(o.state))
    .map((o) => ({
      id: o.id,
      amount: o.totals.total.amount,
      test: query.testRefPrefixes.some((p) => o.providerRef?.startsWith(p)),
      paidAt: firstPaidAt(o),
      refunds: confirmedRefunds(o),
    }));
  const real = sold.filter((s) => !s.test);
  const undated = real
    .filter((s) => s.paidAt === null || s.refunds.some((r) => r.at === null))
    .map((s) => s.id)
    .sort();

  return {
    periods: query.ranges.map(({ from, to }) => {
      const within = (at: string | null) =>
        at !== null && Date.parse(at) >= Date.parse(from) && Date.parse(at) < Date.parse(to);
      const paid = real.filter((s) => within(s.paidAt));
      const back = real.flatMap((s) => s.refunds).filter((r) => within(r.at));
      return {
        orders: paid.length,
        gross: paid.reduce((n, s) => n + s.amount, 0),
        refunds: back.length,
        refunded: back.reduce((n, r) => n + r.amount, 0),
        tests: sold.filter((s) => s.test && within(s.paidAt)).length,
      };
    }),
    undated: { count: undated.length, ids: undated.slice(0, UNDATED_SHOWN) },
  };
}
