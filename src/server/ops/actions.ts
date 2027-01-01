"use server";

import { redirect } from "next/navigation";

import { publishedProducts } from "@/data/catalog";
import { LOTS } from "@/data/quality";
import { ADJUSTMENT_REASONS } from "@/domain/inventory";
import {
  ACKNOWLEDGEABLE,
  acknowledgeAttention,
  addExternalReference,
  addNote,
  advanceFulfilment,
  assignLot,
  attentionReasons,
  cancelOrder,
  holdFulfilment,
  paymentExpired,
  recordShipment,
  requestRefund,
  resumeFulfilment,
  setTracking,
  unassignLot,
  retryBooking,
  updateShipment,
} from "@/domain/order";
import { isOrderId } from "@/payments/instrument";
import { MANUAL_SHIPPING } from "@/shipping";
import { retryNotifications } from "@/server/notifications";
import { bookShipment, cancelLabel } from "@/server/shipping/booking";
import { refreshOrderShipment } from "@/server/shipping/tracking";
import { inquirePayment, reconcileOrder, submitRefund } from "@/server/payments";
import { afterOrderChange, correctOrder, operate } from "@/server/orders";
import { inventoryStore, orderRepository } from "@/server/persistence";

import { login, logout, OPS_PATH, requireOperator } from "./auth";

import type { AdjustmentReason } from "@/domain/inventory";
import type {
  Actor,
  AttentionReason,
  CancellationReason,
  HoldReason,
  OpResult,
  Order,
  RefundReason,
  ShipmentState,
} from "@/domain/order";

/**
 * THE CONSOLE'S ACTIONS — each a public endpoint, treated as one.
 *
 * Every action re-checks the operator's session (a form rendered for an
 * operator can be replayed by anyone), validates every field against a closed
 * list or a pattern, and runs ONE pure domain operation under the order's
 * version lock (`operate`). The domain is the rule: a button the page chose
 * not to show is still refused here if it is not legal.
 *
 * Results travel back as a code in the URL (`?ok=` / `?error=`), mapped to a
 * sentence by the page — never as free text from the request.
 */

const field = (form: FormData, name: string): string => {
  const v = form.get(name);
  return typeof v === "string" ? v.trim() : "";
};

const oneOf = <T extends string>(value: string, allowed: readonly T[]): T | null =>
  (allowed as readonly string[]).includes(value) ? (value as T) : null;

function orderPath(orderId: string): string {
  return `${OPS_PATH}/pedidos/${encodeURIComponent(orderId)}`;
}

function done(orderId: string, key: string, anchor = ""): never {
  redirect(`${orderPath(orderId)}?ok=${key}${anchor}`);
}

function failed(orderId: string, reason: string, anchor = ""): never {
  redirect(`${orderPath(orderId)}?error=${encodeURIComponent(reason)}${anchor}`);
}

/** Session, then a well-formed order id — before anything else is read. */
async function begin(form: FormData): Promise<{ actor: Actor; orderId: string }> {
  const name = await requireOperator();
  const orderId = field(form, "orderId");
  if (!isOrderId(orderId)) redirect(`${OPS_PATH}/pedidos?error=not_found`);
  return { actor: { source: "operator", name }, orderId };
}

async function run(
  orderId: string,
  op: (order: Order, at: string) => OpResult,
  ok: string,
  anchor = "",
): Promise<never> {
  const result = await operate(orderId, op);
  if (!result.ok) failed(orderId, result.reason, anchor);
  done(orderId, ok, anchor);
}

/* ------------------------------------------------------------ session */

export async function loginAction(form: FormData): Promise<void> {
  const result = await login(field(form, "name"), String(form.get("password") ?? ""));
  if (result === "ok") redirect(OPS_PATH);
  redirect(`${OPS_PATH}/acceso?error=${result}`);
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect(`${OPS_PATH}/acceso`);
}

/* --------------------------------------------------------- fulfilment */

export async function advanceAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const to = oneOf(field(form, "to"), ["queued", "preparing", "ready_to_ship"] as const);
  if (!to) failed(orderId, "invalid_input");
  await run(
    orderId,
    (o, at) => advanceFulfilment(o, to, actor, at),
    `advance_${to}`,
    "#preparacion",
  );
}

export async function holdAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const reason = oneOf<HoldReason>(field(form, "reason"), [
    "operator",
    "address_check",
    "stock_short",
  ]);
  if (!reason) failed(orderId, "invalid_input");
  await run(orderId, (o, at) => holdFulfilment(o, reason, actor, at), "hold", "#preparacion");
}

export async function resumeAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  await run(orderId, (o, at) => resumeFulfilment(o, actor, at), "resume", "#preparacion");
}

const CANCEL_REASONS: readonly CancellationReason[] = [
  "customer_request",
  "payment_not_completed",
  "stock_unavailable",
  "fraud_suspected",
  "address_undeliverable",
  "operator_other",
];

export async function cancelAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  if (form.get("confirm") !== "yes") failed(orderId, "confirm_required", "#cancelar");
  const reason = oneOf(field(form, "reason"), CANCEL_REASONS);
  if (!reason) failed(orderId, "invalid_input", "#cancelar");
  await run(orderId, (o, at) => cancelOrder(o, reason, actor, at), "cancel");
}

/* ------------------------------------------------------------- refunds */

const REFUND_REASONS: readonly RefundReason[] = [
  "customer_request",
  "not_delivered",
  "returned",
  "duplicate_charge",
  "operator_other",
];

export async function requestRefundAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const reason = oneOf(field(form, "reason"), REFUND_REASONS);
  if (!reason) failed(orderId, "invalid_input", "#pago");
  await run(orderId, (o, at) => requestRefund(o, reason, actor, at), "refund_requested", "#pago");
}

/**
 * ASK THE PROCESSOR WHERE THIS PAYMENT STANDS. It applies only an answer the
 * processor itself gives, through the same path a webhook takes, and changes
 * nothing when the processor still says what we already knew. It never asks
 * for a cancellation, however long the payment has waited (`inquirePayment`).
 */
export async function reconcileAction(form: FormData): Promise<void> {
  const { orderId } = await begin(form);
  const order = await orderRepository().get(orderId);
  if (!order) failed(orderId, "not_found");
  const { outcome } = await inquirePayment(order);
  done(orderId, `reconcile_${outcome}`, "#pago");
}

/**
 * CANCEL A PAYMENT THAT NEVER RESOLVED — the act the scheduled job performs,
 * on request and confirmed. Refused before PAYMENT_EXPIRY_MS: a younger
 * payment may still be approved. The processor is asked how it stands first,
 * so one that has just been paid is recorded as paid, not cancelled.
 */
export async function expirePaymentAction(form: FormData): Promise<void> {
  const { orderId } = await begin(form);
  if (form.get("confirm") !== "yes") failed(orderId, "confirm_required", "#pago");
  const order = await orderRepository().get(orderId);
  if (!order) failed(orderId, "not_found");
  if (!paymentExpired(order, new Date().toISOString())) {
    failed(orderId, "payment_too_recent", "#pago");
  }
  const { outcome } = await reconcileOrder(order);
  done(orderId, `payment_cancel_${outcome}`, "#pago");
}

export async function submitRefundAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  if (form.get("confirm") !== "yes") failed(orderId, "confirm_required", "#pago");
  const refundId = field(form, "refundId");
  if (!refundId.startsWith(`${orderId}:refund:`)) failed(orderId, "refund_not_found", "#pago");
  const result = await submitRefund(orderId, refundId, actor);
  if (!result.ok) failed(orderId, result.reason, "#pago");
  if (result.state !== "refunded") done(orderId, "refund_submitted", "#pago");
  /* The refund stopped the order; its label is the next thing to settle. */
  const order = await orderRepository().get(orderId);
  if (order && attentionReasons(order).includes("carrier_cancel_pending")) {
    done(orderId, "refund_confirmed_label", "#envio");
  }
  done(orderId, "refund_confirmed", "#pago");
}

/* ---------------------------------------------------------------- lots */

export async function assignLotAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const line = Number(field(form, "line"));
  const quantity = Number(field(form, "quantity"));
  const lotId = field(form, "lotId").slice(0, 80);
  await run(
    orderId,
    (o, at) => assignLot(o, { line, lotId, quantity }, LOTS, actor, at),
    "lot",
    "#articulos",
  );
}

export async function unassignLotAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const line = Number(field(form, "line"));
  const lotId = field(form, "lotId").slice(0, 80);
  await run(orderId, (o, at) => unassignLot(o, { line, lotId }, actor, at), "lot", "#articulos");
}

/* ----------------------------------------------------------- shipments */

export async function recordShipmentAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const input = {
    provider: MANUAL_SHIPPING,
    carrier: field(form, "carrier") || null,
    service: field(form, "service") || null,
    trackingNumber: field(form, "trackingNumber") || null,
    trackingUrl: field(form, "trackingUrl") || null,
    dispatched: form.get("dispatched") === "yes",
  };
  await run(orderId, (o, at) => recordShipment(o, input, actor, at), "shipment", "#envio");
}

export async function shipmentStateAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const shipmentId = field(form, "shipmentId");
  const to = oneOf<ShipmentState>(field(form, "to"), [
    "in_transit",
    "exception",
    "delivered",
    "returned",
    "cancelled",
  ]);
  if (!to) failed(orderId, "invalid_input", "#envio");
  /* Each of these tells the customer, moves stock or cannot be undone. A
     problem being marked, or solved, is neither. */
  if (to !== "exception" && form.get("confirm") !== "yes") {
    const order = await orderRepository().get(orderId);
    const from = order?.shipments.find((s) => s.id === shipmentId)?.state;
    if (!(to === "in_transit" && from === "exception")) {
      failed(orderId, "confirm_required", "#envio");
    }
  }
  await run(
    orderId,
    (o, at) => updateShipment(o, shipmentId, to, actor, at),
    to === "in_transit" || to === "delivered" ? `shipment_state_${to}` : "shipment_state",
    "#envio",
  );
}

export async function trackingAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const shipmentId = field(form, "shipmentId");
  const input = {
    carrier: field(form, "carrier") || null,
    trackingNumber: field(form, "trackingNumber") || null,
    trackingUrl: field(form, "trackingUrl") || null,
  };
  await run(orderId, (o, at) => setTracking(o, shipmentId, input, actor, at), "tracking", "#envio");
}

/* ------------------------------------------- provider labels (D1, Skydropx) */

/**
 * BUY THE LABEL — or try a failed one again. The same idempotent path the
 * payment uses (`bookShipment`): an order that already has its label gets
 * it back, never a second one. A failed booking is sent back to `requested`
 * first, by the operator, so the attempt is on the record.
 */
export async function bookLabelAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const shipmentId = field(form, "shipmentId");
  if (shipmentId) {
    const retried = await operate(orderId, (o, at) => retryBooking(o, shipmentId, actor, at));
    if (!retried.ok && retried.reason !== "booking_settled")
      failed(orderId, retried.reason, "#envio");
  }
  const outcome = await bookShipment(orderId, { afterChange: afterOrderChange });
  done(orderId, `label_${outcome}`, "#envio");
}

/** Ask the provider where the label and the parcel stand, now. */
export async function refreshShipmentAction(form: FormData): Promise<void> {
  const { orderId } = await begin(form);
  const outcome = await refreshOrderShipment(orderId);
  done(orderId, `shipment_${outcome}`, "#envio");
}

/**
 * CANCEL THE LABEL AT THE PROVIDER — separate from cancelling the order,
 * and confirmed by the operator. A refusal is recorded and the console
 * keeps asking; the order's money is never decided here.
 */
export async function cancelLabelAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  if (form.get("confirm") !== "yes") failed(orderId, "confirm_required", "#envio");
  const outcome = await cancelLabel(orderId, field(form, "shipmentId"), actor);
  if (outcome === "cancelled") {
    const order = await orderRepository().get(orderId);
    if (order) await afterOrderChange(order);
  }
  done(orderId, `label_cancel_${outcome}`, "#envio");
}

/* ------------------------------------------------ correcting the delivery */

/** Fix the address or contact of a paid order that has not left (`correctOrder`). */
export async function correctDeliveryAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const input = {
    contact: {
      name: field(form, "name"),
      email: field(form, "email"),
      phone: field(form, "phone"),
    },
    shipping: {
      recipient: field(form, "recipient"),
      street: field(form, "street"),
      numeroExterior: field(form, "numeroExterior"),
      numeroInterior: field(form, "numeroInterior"),
      colonia: field(form, "colonia"),
      postalCode: field(form, "postalCode"),
      city: field(form, "city"),
      state: field(form, "state"),
      notes: field(form, "notes"),
    },
  };
  const result = await correctOrder(orderId, input, form.get("replaceLabel") === "yes", actor);
  if (!result.ok) failed(orderId, result.reason, "#envio");
  done(orderId, result.labelCancelled ? "corrected_label" : "corrected", "#envio");
}

/* ------------------------------------------------------ notes and refs */

export async function noteAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const text = String(form.get("text") ?? "");
  await run(orderId, (o, at) => addNote(o, text, actor, at), "note", "#notas");
}

export async function ackAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  const reason = oneOf<AttentionReason>(field(form, "reason"), ACKNOWLEDGEABLE);
  if (!reason) failed(orderId, "invalid_input");
  await run(orderId, (o, at) => acknowledgeAttention(o, reason, actor, at), "ack");
}

export async function externalRefAction(form: FormData): Promise<void> {
  const { actor, orderId } = await begin(form);
  /* Typed as a person writes it ("Facturación"); stored as the domain wants it. */
  const system = field(form, "system")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-");
  const input = { system, ref: field(form, "ref") };
  await run(orderId, (o, at) => addExternalReference(o, input, actor, at), "external", "#notas");
}

/* ------------------------------------------------------------- stock */

/** Every sellable SKU, from the catalogue — the only ids stock may be counted for. */
function knownSku(id: string): boolean {
  return publishedProducts.some((p) => p.variants.some((v) => v.id === id));
}

export async function stockAction(form: FormData): Promise<void> {
  const name = await requireOperator();
  const variantId = field(form, "variantId");
  const mode = oneOf(field(form, "mode"), ["count", "adjustment"] as const);
  const reason = oneOf<AdjustmentReason>(field(form, "reason"), ADJUSTMENT_REASONS);
  const quantity = Number(field(form, "quantity"));
  const lotId = field(form, "lotId") || null;
  const key = field(form, "key");
  const back = (q: string) => redirect(`${OPS_PATH}/inventario?${q}`);

  if (!knownSku(variantId) || !mode || !reason || !/^[A-Za-z0-9_-]{8,64}$/.test(key)) {
    back("error=invalid_input");
  }
  if (lotId && !LOTS.some((l) => l.id === lotId && l.variantId === variantId)) {
    back("error=lot_wrong_variant");
  }
  const result = await inventoryStore().adjust({
    id: `adj:${key}`,
    variantId,
    mode: mode!,
    quantity,
    reason: reason!,
    lotId,
    actor: name,
    note:
      String(form.get("note") ?? "")
        .trim()
        .slice(0, 300) || null,
    at: new Date().toISOString(),
  });
  /* A refusal reopens the form on the same product: nothing was saved. */
  if (!result.ok) {
    back(`producto=${encodeURIComponent(variantId)}&error=${result.reason}#registrar`);
  }
  back("ok=stock");
}

/* ------------------------------------------------------------ messages */

/** Send every owed email now, instead of waiting for the daily job (B6). */
export async function retryEmailsAction(): Promise<void> {
  await requireOperator();
  const { sent, failed } = await retryNotifications();
  redirect(`${OPS_PATH}/mensajes?sent=${sent}&failed=${failed}`);
}
