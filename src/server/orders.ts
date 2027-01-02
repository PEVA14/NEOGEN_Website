import "server-only";

import { lotsForVariant, LOTS } from "@/data/quality";
import { desiredHold, holdLines } from "@/domain/inventory";
import { after } from "next/server";

import {
  activeShipment,
  attentionReasons,
  correctDelivery,
  mutate,
  newAccessNonce,
  owesFirstBooking,
  record,
  SYSTEM,
} from "@/domain/order";
import { notifyOrder, readdressNotifications } from "@/server/notifications";
import { bookShipment, cancelLabel } from "@/server/shipping/booking";
import { signal } from "@/server/observe";
import { inventoryStore, orderRepository } from "@/server/persistence";

import type { HoldResult } from "@/domain/inventory";
import type { Actor, DeliveryCorrection, OpRefusal, OpResult, Order } from "@/domain/order";

/**
 * THE ORDER SERVICE — what runs around every order change.
 *
 * The domain decides (pure functions returning an order or a refusal); this
 * file persists the decision under the version lock and then brings the rest
 * of the world into line with the order: the shelf (inventory holds) and the
 * outbox (owed messages). Both are LEVEL-TRIGGERED — derived from where the
 * order is, not from which step just happened — so running them again is
 * harmless, and a step lost to a crash is repaired by the next change.
 */

/**
 * Hold everything the order needs, or, when that fails, what was PAID FOR.
 *
 * A gift never blocks a sale: running out of free water must not stop someone
 * from buying. `giftShort` then says the promise cannot be kept from the shelf,
 * and a paid order is flagged so a person sees it.
 */
async function holdOrder(order: Order, at: string): Promise<HoldResult & { giftShort?: boolean }> {
  const store = inventoryStore();
  const all = await store.hold(order.id, holdLines(order), at);
  if (all.ok || !order.gifts?.length) return all;
  const sold = await store.hold(order.id, holdLines({ lines: order.lines }), at);
  return sold.ok ? { ...sold, giftShort: true } : sold;
}

/**
 * HOLD STOCK FOR A PAYMENT — before the provider is called.
 *
 * All tracked lines or none. `short` names the SKUs that ran out since the
 * customer was told they were in stock: the payment must not be attempted
 * until they know it takes longer. A line sold as made-to-order is never
 * short. `error` means the store could not be asked; the caller fails closed.
 */
export type PaymentHold =
  { kind: "ok" } | { kind: "short"; variantIds: readonly string[] } | { kind: "error" };

export async function holdForPayment(order: Order): Promise<PaymentHold> {
  try {
    const result = await holdOrder(order, new Date().toISOString());
    if (result.ok) return { kind: "ok" };
    signal("inventory.short", "info", { orderId: order.id, count: result.short.length });
    return { kind: "short", variantIds: result.short.map((s) => s.variantId) };
  } catch {
    signal("inventory.hold_failed", "error", { orderId: order.id });
    return { kind: "error" };
  }
}

/**
 * Bring the shelf into line with the order. Returns the order, which gains an
 * `inventory_short` event if a hold it needed could not be made (a payment
 * that arrived late, for stock that sold in the meantime).
 */
async function syncInventory(order: Order): Promise<Order> {
  const store = inventoryStore();
  const at = new Date().toISOString();
  try {
    switch (desiredHold(order)) {
      case "consumed":
        await store.consume(order.id, holdLines(order), at);
        return order;
      case "released":
        await store.release(order.id, at);
        return order;
      case "held": {
        const held = await holdOrder(order, at);
        const giftShort = held.ok && held.giftShort === true && order.state === "paid";
        if ((held.ok && !giftShort) || attentionReasons(order).includes("stock_short")) {
          return order;
        }
        const missing = held.ok
          ? (order.gifts ?? []).map((g) => g.variantId)
          : held.short.map((s) => s.variantId);
        signal("inventory.short", "warn", { orderId: order.id, count: missing.length });
        const flagged = await mutate(orderRepository(), order.id, (current) =>
          attentionReasons(current).includes("stock_short")
            ? null
            : record(
                current,
                {
                  kind: "inventory_short",
                  axis: "inventory",
                  note: "hold_failed",
                  meta: { skus: missing.join(",") },
                },
                SYSTEM,
                at,
              ),
        );
        return flagged.ok ? flagged.order : order;
      }
    }
  } catch {
    signal("inventory.sync_failed", "error", { orderId: order.id });
    return order;
  }
}

/** Run after every persisted order change. Never throws. */
export async function afterOrderChange(order: Order): Promise<Order> {
  const synced = await syncInventory(order);
  await notifyOrder(synced);
  if (owesFirstBooking(synced)) await scheduleBooking(synced.id);
  return synced;
}

/**
 * Buy the label for a newly paid order — AFTER the response (D1), so a
 * payment webhook or the customer's card answer is never held up by the
 * shipping provider. Only for an order that needs a booking and has never had
 * one: retries of a booking that failed are the reconcile's and the console's,
 * and replacing a cancelled label is an operator's, never a loop here. Outside a request (tests, scripts) it runs inline.
 */
async function scheduleBooking(orderId: string): Promise<void> {
  const run = async () => {
    try {
      await bookShipment(orderId, { afterChange: afterOrderChange });
    } catch {
      signal("shipping.provider_error", "error", { orderId, view: "booking_crash" });
    }
  };
  try {
    after(run);
  } catch {
    await run();
  }
}

/**
 * APPLY ONE DOMAIN OPERATION to a stored order, under the version lock.
 *
 * The operation runs against the FRESH order on every retry, so a refusal is
 * decided against the current state — two operators pressing "ready to ship"
 * on one order produce one transition and one "illegal_transition".
 */
export type OperateResult =
  { ok: true; order: Order } | { ok: false; reason: OpRefusal | "not_found" | "conflict" };

export async function operate(
  orderId: string,
  op: (order: Order, at: string) => OpResult,
): Promise<OperateResult> {
  let refusal: OpRefusal | null = null;
  const result = await mutate(orderRepository(), orderId, (current) => {
    const decided = op(current, new Date().toISOString());
    if (!decided.ok) {
      refusal = decided.reason;
      return null;
    }
    refusal = null;
    return decided.order;
  });
  if (!result.ok) {
    if (result.reason !== "not_found") {
      signal("persistence.conflict", "warn", { orderId, reason: result.reason });
    }
    return { ok: false, reason: result.reason === "not_found" ? "not_found" : "conflict" };
  }
  if (refusal) return { ok: false, reason: refusal };
  return { ok: true, order: await afterOrderChange(result.order) };
}

/** Lots that could fill a line — the registry, filtered by SKU. */
export function lotsFor(variantId: string) {
  return lotsForVariant(variantId, LOTS);
}

export type CorrectionOutcome =
  | { ok: true; labelCancelled: boolean }
  | {
      ok: false;
      reason:
        | OpRefusal
        | "not_found"
        | "conflict"
        | "replace_label_required"
        | "label_cancel_refused"
        | "label_cancel_unreachable"
        | "correction_after_cancel"
        | "correction_emails";
    };

/**
 * CORRECT A PAID ORDER'S ADDRESS OR CONTACT (`correctDelivery`), with what it
 * means outside the order:
 *
 *   1. The correction is tried first, without saving, so a typo never costs a
 *      label.
 *   2. A label that carries the old data is cancelled at the carrier, and only
 *      if the operator agreed. If the carrier refuses or does not answer,
 *      NOTHING is saved: the order keeps saying where its parcel really goes.
 *   3. The order is saved, and unsent emails are rewritten BEFORE anything
 *      else may send, so none follows the old address.
 *
 * The new label is not bought here. That is the operator's next step.
 */
export async function correctOrder(
  orderId: string,
  input: DeliveryCorrection,
  replaceLabel: boolean,
  actor: Actor,
): Promise<CorrectionOutcome> {
  const repository = orderRepository();
  const order = await repository.get(orderId);
  if (!order) return { ok: false, reason: "not_found" };
  const nonce = newAccessNonce();
  const now = () => new Date().toISOString();

  let labelCancelled = false;
  const trial = correctDelivery(order, input, nonce, actor, now());
  if (!trial.ok) {
    const active = activeShipment(order);
    if (trial.reason !== "label_active" || !active) return { ok: false, reason: trial.reason };
    if (!replaceLabel) return { ok: false, reason: "replace_label_required" };
    const cancelled = await cancelLabel(orderId, active.id, actor, "Cambio de domicilio");
    if (cancelled !== "cancelled") {
      return {
        ok: false,
        reason: cancelled === "refused" ? "label_cancel_refused" : "label_cancel_unreachable",
      };
    }
    labelCancelled = true;
  }

  let refusal: OpRefusal | null = null;
  const saved = await mutate(repository, orderId, (current) => {
    const decided = correctDelivery(current, input, nonce, actor, now());
    refusal = decided.ok ? null : decided.reason;
    return decided.ok ? decided.order : null;
  });
  if (!saved.ok || refusal) {
    if (labelCancelled) return { ok: false, reason: "correction_after_cancel" };
    return { ok: false, reason: refusal ?? "conflict" };
  }
  const readdressed = await readdressNotifications(saved.order);
  await afterOrderChange(saved.order);
  return readdressed ? { ok: true, labelCancelled } : { ok: false, reason: "correction_emails" };
}
