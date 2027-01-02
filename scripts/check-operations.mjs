/**
 * OPERATIONS INVARIANTS — everything that happens to an order after checkout.
 *
 * The payment path has its own suite (`check:payments`); this one proves the
 * layer around it: fulfilment, lots, shipments, cancellations, refunds,
 * attention, inventory (memory AND a real Postgres engine), notifications,
 * guest order access, the operator login, and the email templates.
 *
 * WHAT IS PROVEN, because each is a way to ship, charge or say the wrong thing:
 *
 *   an unpaid order cannot enter fulfilment, be packed or be dispatched
 *   `fulfilled` is reachable only by dispatching a shipment
 *   invalid fulfilment / shipment transitions are refused
 *   a lot must match the line's SKU, be in stock, unexpired, within quantity
 *   cancelling a paid order REQUESTS a refund; it never claims money moved
 *   a refund is confirmed only by the provider's payment state
 *   a refund of an unshipped order asks for its label to be cancelled, too
 *   the Postgres list of orders that need help agrees with the domain, order by order
 *   an address is corrected only before the parcel leaves, never under a live label,
 *     and the history never keeps the address itself
 *   a disputed payment stops work and lifts itself when resolved
 *   nothing dispatched is cancelled, and no stock is restored after dispatch
 *   duplicate carrier events apply once
 *   two checkouts racing for the last unit: exactly one wins
 *   messages are owed by state, queued once, and never marked sent without a provider
 *   an order-status link cannot be forged, guessed or reused across orders
 *   sales are counted by payment date, once, over every order, in Mexico City's days
 *
 *   npm run check:operations
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

delete process.env.DATABASE_URL;
const signals = [];
globalThis.__neogen_signal_sinks__ = [{ write: (r) => signals.push(r) }];

const failures = [];
let passed = 0;
const fail = (what, detail) => failures.push(`${what}: ${detail}`);
const eq = (actual, expected, what) => {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) fail(what, `expected ${e}, got ${a}`);
  else passed += 1;
};
const ok = (cond, what) => {
  if (!cond) fail(what, "expected true");
  else passed += 1;
};

const order$ = await import("../src/domain/order/index.ts");
const {
  upgradeOrder,
  followPayment,
  advanceFulfilment,
  holdFulfilment,
  resumeFulfilment,
  assignLot,
  unassignLot,
  recordShipment,
  updateShipment,
  setTracking,
  cancelOrder,
  requestRefund,
  requestBooking,
  answerBooking,
  failBooking,
  carrierCancelled,
  correctDelivery,
  needsBooking,
  markMadeToOrder,
  labelUnknown,
  markRefundSubmitted,
  markRefundFailed,
  attentionReasons,
  acknowledgeAttention,
  orderColumns,
  matchesView,
  shipmentSummary,
  safeTrackingUrl,
  addNote,
  addExternalReference,
  FULFILMENT_TRANSITIONS,
  SHIPMENT_TRANSITIONS,
  ORDER_VIEWS,
} = order$;
const { applyPaymentEvent } = await import("../src/domain/order/events.ts");
const { desiredHold, holdLines, customerAvailability, unitsMissing } =
  await import("../src/domain/inventory/index.ts");
const { memoryInventoryStore, __resetInventory } =
  await import("../src/domain/inventory/adapters/memory.ts");
const { createPostgresInventoryStore } =
  await import("../src/domain/inventory/adapters/postgres.ts");
const { createPostgresOrderRepository } = await import("../src/domain/order/adapters/postgres.ts");
const { messagesOwed, dispatch } = await import("../src/domain/notifications/index.ts");
const { memoryOutbox, __resetOutbox } =
  await import("../src/domain/notifications/adapters/memoryOutbox.ts");
const { createPostgresOutbox } =
  await import("../src/domain/notifications/adapters/postgresOutbox.ts");
const { noneChannel } = await import("../src/domain/notifications/adapters/none.ts");
const { noneShippingProvider } = await import("../src/shipping/adapters/none.ts");

/* ---- fixtures ------------------------------------------------------------ */

const OP = { source: "operator", name: "ana" };
const T0 = "2026-09-20T10:00:00.000Z";
const at = (min) => new Date(Date.parse(T0) + min * 60_000).toISOString();
const mxn = (amount) => ({ amount, currency: "MXN" });

let seq = 0;
/** A schema-1 order, exactly as one was stored before operations existed. */
function legacyOrder(state = "created", extra = {}) {
  seq += 1;
  return {
    id: `NG-OPS${String(seq).padStart(4, "0")}-X${String(seq % 36).padStart(2, "0")}`,
    createdAt: T0,
    updatedAt: T0,
    version: 1,
    state,
    status: "placed",
    lines: [
      {
        variantId: "reta-10mg",
        slug: "reta",
        name: "RETA",
        presentation: "10 mg",
        unitPrice: mxn(6000),
        quantity: 2,
        lineTotal: mxn(12000),
      },
    ],
    totals: { subtotal: mxn(12000), shipping: mxn(0), total: mxn(12000) },
    contact: { email: "cliente@example.mx", name: "Cliente", phone: "523300000000" },
    shipping: {
      recipient: "Cliente",
      street: "Calle",
      numeroExterior: "1",
      numeroInterior: null,
      colonia: "Centro",
      postalCode: "44100",
      city: "Guadalajara",
      state: "JAL",
      country: "MX",
      notes: null,
    },
    delivery: { methodId: "local-priority", route: "priority", estimateDays: 1, price: mxn(0) },
    route: "priority",
    acknowledged: [],
    locale: "es",
    providerRef: state === "created" ? null : "ORD-MP-1",
    provider: state === "created" ? null : "mercadopago",
    attempts: [],
    events: [
      {
        seq: 1,
        at: T0,
        kind: "created",
        providerEventId: null,
        from: null,
        to: "created",
        note: null,
      },
    ],
    ...extra,
  };
}
const fresh = (state = "created") => upgradeOrder(legacyOrder(state));

/** Pay an order the only way the system can: a provider event, then its consequences. */
function pay(order, when = at(1)) {
  const applied = applyPaymentEvent(order, {
    providerEventId: `mp:${order.id}:paid:${when}`,
    provider: "mercadopago",
    providerRef: order.providerRef ?? "ORD-MP-1",
    state: "paid",
    detail: null,
    receivedAt: when,
  });
  return followPayment(applied.order, order.state, when);
}
function providerMoves(order, state, when) {
  const applied = applyPaymentEvent(order, {
    providerEventId: `mp:${order.id}:${state}:${when}`,
    provider: "mercadopago",
    providerRef: order.providerRef ?? "ORD-MP-1",
    state,
    detail: null,
    receivedAt: when,
  });
  eq(applied.outcome, "applied", `provider moves ${order.state} → ${state}`);
  return followPayment(applied.order, order.state, when);
}
const must = (r, what) => {
  if (!r.ok) {
    fail(what, `refused: ${r.reason}`);
    return null;
  }
  passed += 1;
  return r.order;
};
const refused = (r, reason, what) => eq(r.ok ? "accepted" : r.reason, reason, what);

/** Test-only lots. The real registry is empty and stays empty. */
const LOTS = [
  {
    id: "L-A",
    slug: "l-a",
    variantId: "reta-10mg",
    internalReference: "PO-1",
    supplierBatchReference: "SUP-9",
    manufacturedOn: null,
    receivedOn: "2026-09-01",
    expiresOn: "2027-09-01",
    retestOn: null,
    status: "in-stock",
    publicVisibility: false,
  },
  {
    id: "L-B",
    slug: "l-b",
    variantId: "reta-5mg",
    internalReference: "PO-2",
    supplierBatchReference: null,
    manufacturedOn: null,
    receivedOn: null,
    expiresOn: null,
    retestOn: null,
    status: "in-stock",
    publicVisibility: false,
  },
  {
    id: "L-Q",
    slug: "l-q",
    variantId: "reta-10mg",
    internalReference: "PO-3",
    supplierBatchReference: null,
    manufacturedOn: null,
    receivedOn: null,
    expiresOn: null,
    retestOn: null,
    status: "quarantined",
    publicVisibility: false,
  },
  {
    id: "L-X",
    slug: "l-x",
    variantId: "reta-10mg",
    internalReference: "PO-4",
    supplierBatchReference: null,
    manufacturedOn: null,
    receivedOn: null,
    expiresOn: "2026-01-01",
    retestOn: null,
    status: "in-stock",
    publicVisibility: false,
  },
];

/* ======================================================================== */
/* 1. SCHEMA — orders written before operations existed                       */
/* ======================================================================== */

{
  const created = upgradeOrder(legacyOrder("created"));
  eq(created.schema, 2, "a schema-1 order reads as schema 2");
  ok(!("status" in created), "the dormant `status` field is dropped");
  eq(created.fulfilment.state, "unfulfilled", "an unpaid legacy order is not in the queue");
  eq(
    upgradeOrder(legacyOrder("paid")).fulfilment.state,
    "queued",
    "a paid legacy order joins the queue",
  );
  eq(
    upgradeOrder(legacyOrder("refunded")).fulfilment.state,
    "cancelled",
    "a refunded one is cancelled",
  );
  const disputed = upgradeOrder(legacyOrder("disputed"));
  eq(
    [disputed.fulfilment.state, disputed.fulfilment.hold?.reason],
    ["on_hold", "payment_disputed"],
    "a disputed one is held",
  );
  eq(upgradeOrder(created), created, "upgrading is idempotent");
  eq(
    [created.shipments, created.refunds, created.cancellation],
    [[], [], null],
    "nothing is invented",
  );
}

/* ======================================================================== */
/* 2. FULFILMENT — only paid orders, only legal moves                         */
/* ======================================================================== */

{
  const unpaid = fresh("created");
  refused(
    advanceFulfilment(unpaid, "preparing", OP, at(1)),
    "not_paid",
    "an unpaid order cannot be prepared",
  );
  refused(
    advanceFulfilment(unpaid, "queued", OP, at(1)),
    "not_paid",
    "an unpaid order cannot be queued by hand",
  );

  const paid = pay(unpaid);
  eq(paid.state, "paid", "the provider's answer pays the order");
  eq(paid.fulfilment.state, "queued", "a paid order enters the queue on its own");
  ok(paid.milestones.paid && paid.milestones.queued, "paid and queued are stamped");
  eq(paid.events.at(-1).kind, "fulfilment_changed", "queueing is an event");
  eq(paid.events.at(-1).source, "system", "attributed to the system, not an operator");

  refused(
    advanceFulfilment(paid, "ready_to_ship", OP, at(2)),
    "illegal_transition",
    "queued cannot skip to ready_to_ship",
  );
  refused(
    advanceFulfilment(paid, "fulfilled", OP, at(2)),
    "illegal_transition",
    "fulfilled cannot be set by hand",
  );
  const preparing = must(advanceFulfilment(paid, "preparing", OP, at(2)), "queued → preparing");
  eq(preparing.events.at(-1).actor, "ana", "the operator is recorded on the event");
  const back = must(
    advanceFulfilment(preparing, "queued", OP, at(3)),
    "preparing → queued (reopen)",
  );
  eq(back.fulfilment.state, "queued", "a step back is allowed and recorded");
  const ready = must(
    advanceFulfilment(preparing, "ready_to_ship", OP, at(3)),
    "preparing → ready_to_ship",
  );
  refused(
    advanceFulfilment(ready, "ready_to_ship", OP, at(4)),
    "illegal_transition",
    "a double click is refused, not repeated",
  );

  const held = must(holdFulfilment(ready, "operator", OP, at(4)), "an operator can hold work");
  refused(
    advanceFulfilment(held, "preparing", OP, at(5)),
    "illegal_transition",
    "a held order cannot be advanced",
  );
  const resumed = must(resumeFulfilment(held, OP, at(5)), "a hold lifts");
  eq(resumed.fulfilment.state, "ready_to_ship", "back to where the hold began");
  refused(resumeFulfilment(resumed, OP, at(6)), "not_on_hold", "only a held order resumes");

  for (const [from, tos] of Object.entries(FULFILMENT_TRANSITIONS)) {
    if (tos.includes("fulfilled"))
      eq(from, "ready_to_ship", "only ready_to_ship leads to fulfilled");
  }
  eq(FULFILMENT_TRANSITIONS.fulfilled, [], "fulfilled is final");
  eq(FULFILMENT_TRANSITIONS.cancelled, [], "cancelled is final");
}

/* ======================================================================== */
/* 3. LOTS — traceability without inventing provenance                        */
/* ======================================================================== */

{
  const unpaid = fresh();
  refused(
    assignLot(unpaid, { line: 0, lotId: "L-A", quantity: 1 }, LOTS, OP, at(1)),
    "not_paid",
    "no lot on an unpaid order",
  );
  const paid = pay(unpaid);
  refused(
    assignLot(paid, { line: 3, lotId: "L-A", quantity: 1 }, LOTS, OP, at(2)),
    "line_not_found",
    "the line must exist",
  );
  refused(
    assignLot(paid, { line: 0, lotId: "NOPE", quantity: 1 }, LOTS, OP, at(2)),
    "lot_not_found",
    "the lot must exist",
  );
  refused(
    assignLot(paid, { line: 0, lotId: "L-B", quantity: 1 }, LOTS, OP, at(2)),
    "lot_wrong_variant",
    "a 5 mg lot cannot fill a 10 mg line",
  );
  refused(
    assignLot(paid, { line: 0, lotId: "L-Q", quantity: 1 }, LOTS, OP, at(2)),
    "lot_unavailable",
    "a quarantined lot is refused",
  );
  refused(
    assignLot(paid, { line: 0, lotId: "L-X", quantity: 1 }, LOTS, OP, at(2)),
    "lot_expired",
    "an expired lot is refused",
  );
  refused(
    assignLot(paid, { line: 0, lotId: "L-A", quantity: 3 }, LOTS, OP, at(2)),
    "lot_quantity",
    "never more than the line ordered",
  );
  refused(
    assignLot(paid, { line: 0, lotId: "L-A", quantity: 0 }, LOTS, OP, at(2)),
    "invalid_input",
    "a positive whole quantity",
  );
  const one = must(
    assignLot(paid, { line: 0, lotId: "L-A", quantity: 2 }, LOTS, OP, at(2)),
    "a matching lot is assigned",
  );
  refused(
    assignLot(one, { line: 0, lotId: "L-A", quantity: 1 }, LOTS, OP, at(3)),
    "lot_quantity",
    "the line is full",
  );
  eq(one.events.at(-1).ref, "L-A", "the event names the public lot id");
  ok(
    !JSON.stringify(one).includes("SUP-9"),
    "the supplier batch reference never reaches the order",
  );
  const none = must(
    unassignLot(one, { line: 0, lotId: "L-A" }, OP, at(3)),
    "a lot can be unassigned",
  );
  eq(none.fulfilment.lots.length, 0, "and the line is empty again");
  refused(
    unassignLot(none, { line: 0, lotId: "L-A" }, OP, at(4)),
    "lot_not_assigned",
    "nothing to unassign twice",
  );
}

/* ======================================================================== */
/* 4. SHIPMENTS — dispatch fulfils; carrier events apply once                 */
/* ======================================================================== */

{
  eq(
    safeTrackingUrl("https://example.com/t?n=1"),
    "https://example.com/t?n=1",
    "an https tracking URL is kept",
  );
  eq(safeTrackingUrl("http://example.com"), false, "http is refused");
  eq(safeTrackingUrl("javascript:alert(1)"), false, "a script URL is refused");
  eq(safeTrackingUrl("https://user:pw@example.com"), false, "credentials in the URL are refused");
  eq(safeTrackingUrl(""), null, "empty is simply absent");

  const paid = pay(fresh());
  const input = {
    provider: "manual",
    carrier: "Paquetería",
    trackingNumber: null,
    dispatched: false,
  };
  refused(recordShipment(fresh(), input, OP, at(2)), "not_paid", "no shipment for an unpaid order");
  refused(
    recordShipment(paid, input, OP, at(2)),
    "not_ready_to_ship",
    "no shipment before packing",
  );
  const ready = must(
    advanceFulfilment(
      must(advanceFulfilment(paid, "preparing", OP, at(2)), "prep"),
      "ready_to_ship",
      OP,
      at(3),
    ),
    "ready",
  );
  refused(
    recordShipment(ready, { ...input, trackingUrl: "http://x.mx" }, OP, at(4)),
    "invalid_tracking_url",
    "an unsafe tracking URL is refused",
  );
  const booked = must(recordShipment(ready, input, OP, at(4)), "a pending shipment is recorded");
  eq(shipmentSummary(booked), "pending", "the order shows it as pending");
  eq(booked.fulfilment.state, "ready_to_ship", "a booking alone does not fulfil the order");
  refused(
    recordShipment(booked, input, OP, at(5)),
    "shipment_active",
    "…and cannot be booked twice",
  );
  const s = booked.shipments[0];
  eq(s.id, `${booked.id}-S1`, "shipment ids are NEOGEN's own");

  refused(
    updateShipment(booked, s.id, "delivered", OP, at(5)),
    "illegal_transition",
    "pending cannot jump to delivered",
  );
  const out = must(updateShipment(booked, s.id, "in_transit", OP, at(5)), "dispatch");
  eq(out.fulfilment.state, "fulfilled", "dispatching fulfils the order in the same write");
  ok(out.milestones.shipped && out.milestones.fulfilled, "shipped and fulfilled are stamped");
  eq(out.shipments[0].shippedAt, at(5), "the dispatch time is recorded");

  const tracked = must(
    setTracking(out, s.id, { trackingNumber: "TRK123" }, OP, at(6)),
    "tracking after dispatch",
  );
  eq(
    tracked.shipments[0].trackingAddedAt,
    at(6),
    "tracking arriving after dispatch is marked for a message",
  );

  const ev = "carrier:TRK123:delivered";
  const delivered = must(
    updateShipment(tracked, s.id, "delivered", { source: "provider", name: null }, at(7), ev),
    "a carrier reports delivery",
  );
  refused(
    updateShipment(delivered, s.id, "delivered", { source: "provider", name: null }, at(8), ev),
    "duplicate",
    "the same carrier event applies once",
  );
  eq(delivered.milestones.delivered, at(7), "delivered is stamped");
  refused(
    cancelOrder(delivered, "customer_request", OP, at(9)),
    "already_dispatched",
    "a delivered order cannot be cancelled — that is a return",
  );
  eq(SHIPMENT_TRANSITIONS.cancelled, [], "a cancelled booking is final");

  const dispatchedAtOnce = must(
    recordShipment(ready, { ...input, dispatched: true, trackingNumber: "T9" }, OP, at(4)),
    "record an already-dispatched parcel",
  );
  eq(
    [dispatchedAtOnce.fulfilment.state, shipmentSummary(dispatchedAtOnce)],
    ["fulfilled", "in_transit"],
    "recorded and fulfilled together",
  );
  eq(
    dispatchedAtOnce.shipments[0].trackingAddedAt,
    null,
    "tracking present at dispatch owes no separate message",
  );
}

/* ======================================================================== */
/* 5. CANCEL AND REFUND — money is never claimed, only requested              */
/* ======================================================================== */

{
  const unpaid = fresh();
  const c1 = must(
    cancelOrder(unpaid, "payment_not_completed", OP, at(1)),
    "an unpaid order is cancelled",
  );
  eq(
    [c1.state, c1.fulfilment.state, c1.refunds.length],
    ["cancelled", "cancelled", 0],
    "payment cancelled, nothing to refund",
  );
  refused(
    cancelOrder(c1, "customer_request", OP, at(2)),
    "already_cancelled",
    "cancelling twice is refused",
  );

  const inFlight = { ...fresh(), state: "payment_processing" };
  refused(
    cancelOrder(inFlight, "customer_request", OP, at(1)),
    "payment_in_flight",
    "money in flight blocks cancellation",
  );

  const paid = pay(fresh());
  const c2 = must(cancelOrder(paid, "customer_request", OP, at(2)), "a paid order is cancelled");
  eq(c2.state, "paid", "cancelling does NOT change the payment state");
  eq(c2.fulfilment.state, "cancelled", "work stops");
  eq(
    [c2.refunds.length, c2.refunds[0].status, c2.refunds[0].amount.amount],
    [1, "requested", 12000],
    "a full refund is REQUESTED",
  );
  ok(attentionReasons(c2).includes("refund_open"), "and an operator is asked to act");
  refused(
    requestRefund(c2, "customer_request", OP, at(3)),
    "refund_open",
    "one open refund at a time",
  );

  const submitted = must(markRefundSubmitted(c2, c2.refunds[0].id, OP, at(3)), "submitted");
  eq(submitted.state, "paid", "submitting to the provider still claims nothing");
  ok(
    attentionReasons(submitted).includes("refund_unconfirmed"),
    "an unconfirmed refund stays flagged",
  );
  refused(
    markRefundSubmitted(submitted, c2.refunds[0].id, OP, at(4)),
    "refund_state",
    "submitted twice is refused",
  );

  const confirmed = providerMoves(submitted, "refunded", at(5));
  eq(confirmed.refunds[0].status, "confirmed", "only the provider's `refunded` confirms it");
  eq(attentionReasons(confirmed), [], "and the flags clear");

  const failed = must(
    markRefundFailed(c2, c2.refunds[0].id, "provider_error", OP, at(3)),
    "a failed submission is recorded",
  );
  eq(failed.refunds[0].status, "failed", "as failed, retryable");
  ok(
    must(markRefundSubmitted(failed, c2.refunds[0].id, OP, at(4)), "retry after failure"),
    "a failed refund can be retried",
  );

  /* A refund made at the provider directly, with no NEOGEN request. */
  const preparing = must(advanceFulfilment(pay(fresh()), "preparing", OP, at(2)), "prep");
  const direct = providerMoves(preparing, "refunded", at(3));
  eq(
    [direct.refunds.length, direct.refunds[0].status],
    [1, "confirmed"],
    "a provider-side refund is recorded as confirmed",
  );
  eq(
    [direct.fulfilment.state, direct.cancellation?.reason],
    ["cancelled", "payment_refunded"],
    "undispatched work is cancelled",
  );

  /* A refund after dispatch restores nothing and cancels nothing. */
  const readyO = must(
    advanceFulfilment(
      must(advanceFulfilment(pay(fresh()), "preparing", OP, at(2)), "p"),
      "ready_to_ship",
      OP,
      at(3),
    ),
    "r",
  );
  const shipped = must(
    recordShipment(readyO, { provider: "manual", dispatched: true }, OP, at(4)),
    "shipped",
  );
  const late = providerMoves(shipped, "refunded", at(5));
  eq(
    [late.fulfilment.state, shipmentSummary(late)],
    ["fulfilled", "in_transit"],
    "a parcel already out keeps its state",
  );
  eq(desiredHold(late), "consumed", "and its stock stays consumed");
  ok(attentionReasons(late).includes("refunded_after_dispatch"), "an operator is told");
  const acked = must(
    acknowledgeAttention(late, "refunded_after_dispatch", OP, at(6)),
    "acknowledge",
  );
  ok(
    !attentionReasons(acked).includes("refunded_after_dispatch"),
    "an acknowledgement clears an event reason",
  );
  refused(
    acknowledgeAttention(acked, "payment_disputed", OP, at(7)),
    "invalid_input",
    "a STATE reason cannot be acknowledged away",
  );

  /* A pending booking is cancelled with the order. */
  const bookedO = must(
    recordShipment(readyO, { provider: "manual", dispatched: false }, OP, at(4)),
    "booked",
  );
  const c3 = must(
    cancelOrder(bookedO, "customer_request", OP, at(5)),
    "cancel with a pending booking",
  );
  eq(c3.shipments[0].state, "cancelled", "the uncollected booking is cancelled too");
}

/* ======================================================================== */
/* 6. DISPUTES — work stops, and resumes only when the dispute is won         */
/* ======================================================================== */

{
  const preparing = must(advanceFulfilment(pay(fresh()), "preparing", OP, at(2)), "prep");
  const disputed = providerMoves(preparing, "disputed", at(3));
  eq(
    [disputed.fulfilment.state, disputed.fulfilment.hold?.reason],
    ["on_hold", "payment_disputed"],
    "a chargeback holds the work",
  );
  refused(
    resumeFulfilment(disputed, OP, at(4)),
    "not_paid",
    "an operator cannot lift a dispute hold",
  );
  refused(
    requestRefund(disputed, "customer_request", OP, at(4)),
    "payment_disputed",
    "no refund on top of a chargeback",
  );
  eq(desiredHold(disputed), "held", "the stock stays reserved while it is decided");
  const won = providerMoves(disputed, "paid", at(5));
  eq(won.fulfilment.state, "preparing", "a dispute resolved in NEOGEN's favour resumes the work");
  const c = must(
    cancelOrder(disputed, "fraud_suspected", OP, at(4)),
    "a disputed order can be cancelled",
  );
  eq(c.refunds.length, 0, "without a refund — the dispute is already moving the money");
}

/* ======================================================================== */
/* 7. ATTENTION AND VIEWS                                                     */
/* ======================================================================== */

{
  const cols = (o, now) => orderColumns(o, now);
  const paid = pay(fresh());
  ok(matchesView(cols(paid), "to_fulfil"), "a paid, queued order is ready for fulfilment");
  ok(!matchesView(cols(paid), "awaiting_payment"), "…and not awaiting payment");
  ok(matchesView(cols(fresh()), "awaiting_payment"), "a new order awaits payment");
  ok(
    !matchesView(
      cols(must(cancelOrder(fresh(), "payment_not_completed", OP, at(1)), "c")),
      "awaiting_payment",
    ),
    "a cancelled unpaid order no longer awaits payment",
  );
  ok(
    ORDER_VIEWS.every((v) => typeof v === "string") && ORDER_VIEWS.includes("all"),
    "views are enumerated",
  );

  const stalled = { ...fresh(), state: "payment_processing", providerRef: "ORD-1", updatedAt: T0 };
  eq(attentionReasons(stalled), [], "without a clock, a processing payment is not stalled");
  ok(
    attentionReasons(stalled, at(31)).includes("payment_stalled"),
    "unsettled for 30 minutes needs a look",
  );
  ok(matchesView(cols(stalled, at(31)), "attention"), "and shows under attention");

  const noted = must(addNote(paid, "  Cliente llamó  ", OP, at(3)), "note");
  eq(noted.notes[0].text, "Cliente llamó", "notes are trimmed and kept internal");
  refused(addNote(paid, "   ", OP, at(3)), "invalid_input", "an empty note is refused");
  const ext = must(
    addExternalReference(paid, { system: "erp", ref: "SO-1" }, OP, at(3)),
    "external ref",
  );
  refused(
    addExternalReference(ext, { system: "erp", ref: "SO-1" }, OP, at(4)),
    "duplicate",
    "an external reference is recorded once",
  );
  refused(
    addExternalReference(paid, { system: "Bad System", ref: "x" }, OP, at(4)),
    "invalid_input",
    "system names are codes",
  );
  eq(ext.id, paid.id, "an external id never replaces NEOGEN's order id");
}

/* ======================================================================== */
/* 8. INVENTORY — memory: tracking is opt-in, holds are all-or-nothing        */
/* ======================================================================== */

async function inventorySuite(store, label) {
  const count = (variantId, quantity, id) =>
    store.adjust({
      id,
      variantId,
      mode: "count",
      quantity,
      reason: "initial_count",
      lotId: null,
      actor: "ana",
      note: null,
      at: T0,
    });

  eq(
    (await store.hold("O-UNTRACKED", [{ variantId: "ghost-1mg", quantity: 50 }], T0)).ok,
    true,
    `${label}: an untracked SKU is never limited`,
  );
  eq(await store.level("ghost-1mg"), null, `${label}: and holding it creates no stock record`);
  refused(
    await store.adjust({
      id: "adj-0",
      variantId: "ghost-1mg",
      mode: "adjustment",
      quantity: 5,
      reason: "receipt",
      lotId: null,
      actor: "ana",
      note: null,
      at: T0,
    }),
    "untracked",
    `${label}: a delta needs a first count`,
  );
  refused(
    await count("reta-10mg", -1, "c-bad"),
    "invalid",
    `${label}: a negative count is refused`,
  );

  const c = await count("reta-10mg", 5, "c-1");
  eq(
    [c.ok, c.level.onHand, c.level.reserved],
    [true, 5, 0],
    `${label}: a first count starts tracking`,
  );
  eq(
    (await count("reta-10mg", 99, "c-1")).duplicate,
    true,
    `${label}: a retried count is recorded once`,
  );
  eq((await store.level("reta-10mg")).onHand, 5, `${label}: and changes nothing`);
  await count("reta-5mg", 1, "c-2");

  /* All or nothing: one short line refuses the whole order. */
  const mixed = await store.hold(
    "O-MIX",
    [
      { variantId: "reta-10mg", quantity: 2 },
      { variantId: "reta-5mg", quantity: 2 },
    ],
    T0,
  );
  eq(mixed.ok, false, `${label}: one short line refuses the order`);
  eq(
    mixed.short,
    [{ variantId: "reta-5mg", requested: 2, available: 1 }],
    `${label}: and says which, with what is available`,
  );
  eq(
    (await store.level("reta-10mg")).reserved,
    0,
    `${label}: nothing was reserved for the other line`,
  );
  eq(await store.heldBy("reta-10mg"), [], `${label}: so nobody holds it`);
  await store.hold("O-HOLDER", [{ variantId: "reta-10mg", quantity: 2 }], T0);
  eq(
    (await store.heldBy("reta-10mg")).map((h) => [h.orderId, h.quantity]),
    [["O-HOLDER", 2]],
    `${label}: a held product names the order that holds it`,
  );
  await store.release("O-HOLDER", T0);
  eq(await store.heldBy("reta-10mg"), [], `${label}: and forgets it once released`);

  /* THE RACE: 12 orders for 1 unit each, 5 units on the shelf. */
  const results = await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      store.hold(`O-RACE-${i}`, [{ variantId: "reta-10mg", quantity: 1 }], T0),
    ),
  );
  eq(
    results.filter((r) => r.ok).length,
    5,
    `${label}: 12 concurrent checkouts for 5 units — exactly 5 win`,
  );
  const level = await store.level("reta-10mg");
  eq([level.onHand, level.reserved], [5, 5], `${label}: nothing oversold, nothing lost`);

  eq(
    (await store.hold("O-RACE-0", [{ variantId: "reta-10mg", quantity: 1 }], T0)).ok,
    true,
    `${label}: holding an order already held is a no-op`,
  );
  eq((await store.level("reta-10mg")).reserved, 5, `${label}: …that reserves nothing twice`);

  refused(
    await store.adjust({
      id: "adj-dmg",
      variantId: "reta-10mg",
      mode: "adjustment",
      quantity: -6,
      reason: "damaged",
      lotId: null,
      actor: "ana",
      note: null,
      at: T0,
    }),
    "below_zero",
    `${label}: more units than there are cannot be written off`,
  );

  /* MADE TO ORDER: sold past the shelf, and only when the line says so. */
  {
    const sku = "glow-70mg";
    const change = (id, quantity, reason = "receipt") =>
      store.adjust({
        id,
        variantId: sku,
        mode: "adjustment",
        quantity,
        reason,
        lotId: null,
        actor: "ana",
        note: null,
        at: T0,
      });
    await count(sku, 1, "mto-count");
    eq(
      (await store.hold("O-PLAIN", [{ variantId: sku, quantity: 3 }], T0)).ok,
      false,
      `${label}: a line promised from stock is still short`,
    );
    eq(
      (await store.hold("O-MTO-1", [{ variantId: sku, quantity: 3, madeToOrder: true }], T0)).ok,
      true,
      `${label}: a made-to-order line is held with too few units`,
    );
    await store.hold("O-MTO-2", [{ variantId: sku, quantity: 2, madeToOrder: true }], at(1));
    const owed = await store.level(sku);
    eq([owed.onHand, owed.reserved], [1, 5], `${label}: and what is owed is on record`);
    const lacks = async (id) => unitsMissing(await store.level(sku), await store.heldBy(sku), id);
    eq(
      [await lacks("O-MTO-1"), await lacks("O-MTO-2")],
      [2, 2],
      `${label}: the shelf goes to the oldest order first`,
    );
    eq((await change("mto-in", 2)).ok, true, `${label}: a receipt smaller than the debt is saved`);
    eq(
      [await lacks("O-MTO-1"), await lacks("O-MTO-2")],
      [0, 2],
      `${label}: and completes the oldest order`,
    );
    eq(
      (await change("mto-broken", -1, "damaged")).ok,
      true,
      `${label}: damage is recorded even when orders need the unit`,
    );
    await store.release("O-MTO-2", at(2));
    await store.consume("O-MTO-1", [{ variantId: sku, quantity: 3 }], at(3));
    const gone = await store.level(sku);
    eq(
      [gone.onHand, gone.reserved],
      [-1, 0],
      `${label}: a parcel that left before its product was recorded leaves the count below zero`,
    );
    refused(
      await change("mto-worse", -1, "damaged"),
      "below_zero",
      `${label}: which cannot be pushed further down`,
    );
    eq((await change("mto-late", 1)).ok, true, `${label}: and the late receipt settles`);
    eq((await store.level(sku)).onHand, 0, `${label}: back to zero`);
  }

  /* NEVER COUNTED: sold as made to order, so what it is owed is on record. */
  {
    const sku = "ghk-cu-50mg";
    const wants = (quantity) => [{ variantId: sku, quantity, madeToOrder: true }];
    await store.hold("O-GIFT", [{ variantId: sku, quantity: 1 }], T0);
    eq(await store.level(sku), null, `${label}: a line that says nothing does not start a count`);
    eq((await store.hold("O-NEW-1", wants(2), T0)).ok, true, `${label}: an uncounted one is held`);
    await store.hold("O-NEW-1", wants(2), T0);
    await store.hold("O-NEW-2", wants(1), at(1));
    const owed = await store.level(sku);
    eq([owed.onHand, owed.reserved], [0, 3], `${label}: from zero, once per order`);
    await count(sku, 2, "new-count");
    const lacks = async (id) => unitsMissing(await store.level(sku), await store.heldBy(sku), id);
    eq(
      [await lacks("O-NEW-1"), await lacks("O-NEW-2")],
      [0, 1],
      `${label}: its first count goes to whoever was waiting, oldest first`,
    );
    eq(
      customerAvailability(null, await store.level(sku)),
      "made-to-order",
      `${label}: and the next customer is not promised those units`,
    );
    await store.release("O-NEW-1", at(2));
    eq((await store.level(sku)).reserved, 1, `${label}: a cancelled order gives its units back`);
  }

  await store.release("O-RACE-0", at(1));
  await store.release("O-RACE-0", at(2));
  eq(
    (await store.level("reta-10mg")).reserved,
    4,
    `${label}: a release gives back once, however often it runs`,
  );
  eq(
    (await store.hold("O-RACE-11", [{ variantId: "reta-10mg", quantity: 1 }], at(3))).ok,
    true,
    `${label}: the released unit can be sold again`,
  );

  await store.consume("O-RACE-1", [{ variantId: "reta-10mg", quantity: 1 }], at(4));
  await store.consume("O-RACE-1", [{ variantId: "reta-10mg", quantity: 1 }], at(5));
  const after = await store.level("reta-10mg");
  eq(
    [after.onHand, after.reserved],
    [4, 4],
    `${label}: dispatch takes the unit off the shelf once`,
  );
  await store.release("O-RACE-1", at(6));
  eq(
    (await store.level("reta-10mg")).reserved,
    4,
    `${label}: a consumed hold is not released afterwards`,
  );

  const moves = await store.movements({ orderId: "O-RACE-1" });
  eq(
    moves.map((m) => m.kind).sort(),
    ["consume", "hold"],
    `${label}: the ledger records hold and consume for the order`,
  );
  ok(
    (await store.movements({ variantId: "reta-10mg" })).some(
      (m) => m.reason === "initial_count" && m.actor === "ana",
    ),
    `${label}: counts are attributed`,
  );
}

__resetInventory();
await inventorySuite(memoryInventoryStore, "memory");

/* The order → shelf mapping. */
{
  const o = fresh();
  eq(desiredHold(o), "released", "an order nobody is paying for holds nothing");
  eq(desiredHold({ ...o, state: "payment_processing" }), "held", "money in flight holds the stock");
  eq(desiredHold({ ...o, state: "payment_failed" }), "released", "a failed payment gives it back");
  eq(desiredHold(pay(o)), "held", "a paid order keeps it");
  eq(
    desiredHold(must(cancelOrder(pay(fresh()), "customer_request", OP, at(2)), "c")),
    "released",
    "cancelling before dispatch releases it",
  );
  eq(
    holdLines({ ...o, lines: [...o.lines, { ...o.lines[0], quantity: 1 }] }),
    [{ variantId: "reta-10mg", quantity: 3 }],
    "a SKU listed twice is held as one",
  );
  const water = { variantId: "bac-water-3ml", slug: "bac-water", quantity: 2 };
  eq(
    holdLines({ lines: o.lines, gifts: [water] }),
    [
      { variantId: "bac-water-3ml", quantity: 2 },
      { variantId: "reta-10mg", quantity: 2 },
    ],
    "the free water comes off the shelf too",
  );
  eq(
    holdLines({
      lines: [...o.lines, { ...o.lines[0], variantId: "bac-water-3ml", quantity: 1 }],
      gifts: [water],
    }).find((l) => l.variantId === "bac-water-3ml").quantity,
    3,
    "…added to any water that was bought",
  );
}

/* ======================================================================== */
/* 9. POSTGRES — the same, on a real engine                                   */
/* ======================================================================== */

const { PGlite } = await import("@electric-sql/pglite");
const db = new PGlite();
const client = {
  async query(text, params) {
    const r = await db.query(text, params ? [...params] : []);
    return { rows: r.rows };
  },
  async transaction(fn) {
    return db.transaction(async (tx) =>
      fn({
        async query(text, params) {
          const r = await tx.query(text, params ? [...params] : []);
          return { rows: r.rows };
        },
        transaction: (inner) => inner(this),
      }),
    );
  },
};
{
  const dir = path.resolve(import.meta.dirname, "../db/migrations");
  const sqlText = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => readFileSync(path.join(dir, f), "utf8"))
    .join("\n");
  /* A row written by the Phase-t schema, before 002 existed. */
  await db.exec(readFileSync(path.join(dir, "001_orders.sql"), "utf8"));
  const legacy = legacyOrder("paid");
  await db.query(
    `insert into neogen_orders (id, version, state, provider, provider_ref, total_amount, created_at, updated_at, data)
     values ($1, 1, 'paid', 'mercadopago', 'ORD-MP-1', 12000, $2, $2, $3::jsonb)`,
    [legacy.id, T0, JSON.stringify({ ...legacy, version: undefined })],
  );
  await db.exec(sqlText);
  await db.exec(sqlText);
  passed += 1; /* every migration applies twice without error */
  const row = (
    await db.query(`select fulfilment_state, shipment_state from neogen_orders where id = $1`, [
      legacy.id,
    ])
  ).rows[0];
  eq(
    [row.fulfilment_state, row.shipment_state],
    ["queued", "not_shipped"],
    "002 backfills existing rows the way `upgradeOrder` reads them",
  );

  const repo = createPostgresOrderRepository(client);
  const read = await repo.get(legacy.id);
  eq([read.schema, read.fulfilment.state], [2, "queued"], "a legacy row reads back upgraded");

  const readyish = must(advanceFulfilment(read, "preparing", OP, at(2)), "prep");
  ok((await repo.save(readyish)).ok, "an operations change persists");
  const now = at(60);
  eq(
    (await repo.list({ view: "preparing", now })).orders.map((o) => o.id),
    [legacy.id],
    "the preparing view finds it",
  );
  eq(
    (await repo.list({ view: "to_fulfil", now })).orders.length,
    0,
    "and the queue no longer does",
  );
  eq(
    (await repo.list({ view: "all", search: legacy.id.slice(0, 7).toLowerCase(), now })).orders
      .length,
    1,
    "search by part of the order number, case-insensitive",
  );
  eq(
    (await repo.list({ view: "all", search: "CLIENTE@example.mx", now })).orders.length,
    1,
    "search by email, case-insensitive",
  );
  eq(
    (await repo.list({ view: "all", search: "cliente@", now })).orders.length,
    1,
    "and by part of an email",
  );
  eq(
    (await repo.list({ view: "all", search: "%", now })).orders.length,
    0,
    "LIKE wildcards in a search are literal",
  );

  /* ONE SEARCH RULE, TWO STORES: the SQL and `matchesSearch` must agree. */
  {
    const { matchesSearch } = await import("../src/domain/order/index.ts");
    const found = upgradeOrder(
      structuredClone({
        ...legacyOrder("paid"),
        id: "NG-BUSCA01-NU1",
        contact: {
          name: "Mariana Ríos Núñez",
          email: "mariana.rios@example.test",
          phone: "525511110001",
        },
      }),
    );
    found.shipping = { ...found.shipping, recipient: "Óscar Peña" };
    const shipped = {
      ...found,
      shipments: [
        {
          ...must(
            recordShipment(
              must(
                advanceFulfilment(
                  must(advanceFulfilment(found, "preparing", OP, at(2)), "p"),
                  "ready_to_ship",
                  OP,
                  at(3),
                ),
                "r",
              ),
              { provider: "manual", trackingNumber: "EJ7700123" },
              OP,
              at(4),
            ),
            "s",
          ).shipments[0],
        },
      ],
    };
    ok((await repo.create(shipped)).ok, "a searchable order is stored");
    for (const [query, expected, why] of [
      ["mariana", true, "first name"],
      ["RIOS", true, "surname, without accent or case"],
      ["nunez mariana", true, "both words, in any order"],
      ["oscar pena", true, "who receives it"],
      ["mariana lopez", false, "every word must match"],
      ["55 1111 0001", true, "phone, with spaces"],
      ["+52 55 1111 0001", true, "phone, with country code"],
      ["0001", true, "the phone's last digits"],
      ["999", false, "three digits are not a phone"],
      ["ej7700123", true, "tracking number"],
      ["busca01", true, "part of the order number"],
      ["rios@example", true, "part of the email"],
      ["%", false, "a wildcard is a literal"],
      ["_____", false, "so is an underscore"],
      ["'; drop table neogen_orders; --", false, "and a quote is only a quote"],
    ]) {
      const inSql = (await repo.list({ view: "all", search: query, now })).orders.some(
        (o) => o.id === shipped.id,
      );
      eq([inSql, matchesSearch(shipped, query)], [expected, expected], `search: ${why}`);
    }
    await db.query(`delete from neogen_orders where id = $1`, [shipped.id]);
  }

  const counts = await repo.counts(now);
  eq(
    [counts.all, counts.preparing, counts.to_fulfil],
    [1, 1, 0],
    "counts per view agree with the lists",
  );

  const stalledOrder = {
    ...upgradeOrder(legacyOrder("created")),
    state: "payment_processing",
    providerRef: "ORD-STALL",
    provider: "mercadopago",
  };
  await repo.create(stalledOrder);
  eq(
    (await repo.list({ view: "attention", now: at(10) })).orders.length,
    0,
    "a fresh processing payment is not flagged",
  );
  eq(
    (await repo.list({ view: "attention", now: at(45) })).orders.map((o) => o.id),
    [stalledOrder.id],
    "a stalled one is, from SQL alone",
  );

  await inventorySuite(createPostgresInventoryStore(client), "postgres");

  const outbox = createPostgresOutbox(client);
  const paidO = pay(fresh());
  const owed = messagesOwed(paidO, () => "Calle 1");
  const first = await dispatch(owed, outbox, noneChannel);
  eq(
    first.map((r) => r.status),
    ["queued", "queued"],
    "postgres outbox: owed messages are queued, not sent",
  );
  const again = await dispatch(owed, outbox, noneChannel);
  eq(
    again.map((r) => r.status),
    ["queued", "queued"],
    "postgres outbox: re-dispatch queues nothing new",
  );
  eq((await outbox.forOrder(paidO.id)).length, 2, "postgres outbox: one row per message, ever");
  ok(
    (await outbox.forOrder(paidO.id)).every(
      (e) => e.status === "pending" && e.providerMessageId === null,
    ),
    "nothing is marked sent without a provider",
  );
}

/* ======================================================================== */
/* 10. NOTIFICATIONS — owed by state, never spammed                           */
/* ======================================================================== */

{
  const kinds = (o) => messagesOwed(o, () => "Calle 1").map((m) => m.kind);
  eq(kinds(fresh()), [], "an unpaid order is owed nothing");
  eq(
    kinds(must(cancelOrder(fresh(), "payment_not_completed", OP, at(1)), "c")),
    [],
    "cancelling an unpaid order emails nobody",
  );
  const paid = pay(fresh());
  eq(
    kinds(paid),
    ["order.placed.customer", "order.placed.internal"],
    "payment confirmed → the order-placed pair",
  );
  const prep = must(advanceFulfilment(paid, "preparing", OP, at(2)), "p");
  eq(kinds(prep), kinds(paid), "preparing is not a message");
  const ready = must(advanceFulfilment(prep, "ready_to_ship", OP, at(3)), "r");
  const out = must(
    recordShipment(ready, { provider: "manual", dispatched: true }, OP, at(4)),
    "out",
  );
  ok(kinds(out).includes("order.shipped.customer"), "dispatch → shipped");
  const tracked = must(
    setTracking(out, out.shipments[0].id, { trackingNumber: "T1" }, OP, at(5)),
    "t",
  );
  ok(kinds(tracked).includes("order.tracking.customer"), "late tracking → its own message");
  const shippedMsg = messagesOwed(tracked, () => "").find(
    (m) => m.kind === "order.shipped.customer",
  );
  eq(shippedMsg.recipient.role, "customer", "shipping messages go to the customer");
  ok(!("fulfilment" in shippedMsg), "and do not carry the address back");
  const cancelled = must(cancelOrder(paid, "customer_request", OP, at(2)), "c");
  ok(
    kinds(cancelled).includes("order.cancelled.customer"),
    "a paid customer is told of a cancellation",
  );
  ok(
    !kinds(cancelled).includes("order.refunded.customer"),
    "a refund REQUEST is not a refund message",
  );
  const refunded = providerMoves(cancelled, "refunded", at(3));
  ok(kinds(refunded).includes("order.refunded.customer"), "the provider's confirmation is");
  const disputed = providerMoves(paid, "disputed", at(3));
  eq(
    messagesOwed(disputed, () => "").find((m) => m.kind === "order.disputed.internal")?.recipient,
    { role: "internal" },
    "a dispute goes to operations only",
  );

  const ids = messagesOwed(tracked, () => "").map((m) => m.id);
  eq(
    messagesOwed(tracked, () => "").map((m) => m.id),
    ids,
    "message ids are stable — the basis of dedup",
  );
  eq(new Set(ids).size, ids.length, "and unique");

  __resetOutbox();
  const outbox = memoryOutbox();
  await dispatch(
    messagesOwed(paid, () => ""),
    outbox,
    noneChannel,
  );
  await dispatch(
    messagesOwed(tracked, () => ""),
    outbox,
    noneChannel,
  );
  eq(
    (await outbox.forOrder(paid.id)).length,
    4,
    "four owed messages, queued once each across two changes",
  );
  eq(noneChannel.isConfigured(), false, "no email provider is configured");
}

/* ======================================================================== */
/* 11. SHIPPING PROVIDER — honest absence                                     */
/* ======================================================================== */

{
  eq(noneShippingProvider.isConfigured(), false, "no carrier is integrated");
  for (const call of ["quote", "createShipment", "getShipment", "getLabel", "cancelShipment"]) {
    const r = await noneShippingProvider[call](fresh(), {}, "", "");
    eq(
      [r.ok, r.error?.code],
      [false, "unconfigured"],
      `shipping ${call} answers unconfigured, never a made-up value`,
    );
  }
}

/* ======================================================================== */
/* 12. CUSTOMER VIEW — never a step the order has not reached                 */
/* ======================================================================== */

{
  const { customerView } = await import("../src/domain/order/customer.ts");
  const steps = (o) =>
    customerView(o)
      .steps?.map((s) => `${s.id}:${s.status}`)
      .join(" ") ?? null;
  eq(customerView(fresh()).headline, "unpaid", "an unpaid order says so");
  eq(steps(fresh()), null, "and draws no progress bar");
  const paid = pay(fresh());
  eq(customerView(paid).headline, "confirmed", "paid → confirmed");
  eq(
    steps(paid),
    "paid:done preparing:upcoming shipped:upcoming delivered:upcoming",
    "paying does not make anything shipped",
  );
  const prep = must(advanceFulfilment(paid, "preparing", OP, at(2)), "p");
  eq(
    steps(prep),
    "paid:done preparing:current shipped:upcoming delivered:upcoming",
    "preparing is the current step",
  );
  const ready = must(advanceFulfilment(prep, "ready_to_ship", OP, at(3)), "r");
  eq(
    [customerView(ready).headline, steps(ready)],
    ["ready", "paid:done preparing:current shipped:upcoming delivered:upcoming"],
    "ready to ship is still preparing to a customer",
  );
  const out = must(
    recordShipment(
      ready,
      { provider: "manual", dispatched: true, trackingNumber: "T1" },
      OP,
      at(4),
    ),
    "o",
  );
  eq(
    steps(out),
    "paid:done preparing:done shipped:current delivered:upcoming",
    "dispatch → on its way",
  );
  eq(customerView(out).shipment?.trackingNumber, "T1", "with its tracking");
  const del = must(updateShipment(out, out.shipments[0].id, "delivered", OP, at(5)), "d");
  eq(
    steps(del),
    "paid:done preparing:done shipped:done delivered:done",
    "delivered completes the bar",
  );
  const held = must(holdFulfilment(prep, "stock_short", OP, at(3)), "h");
  eq(
    [customerView(held).headline, steps(held)],
    ["review", null],
    "a hold is 'under review', with no internal reason and no bar",
  );
  const cancelled = must(cancelOrder(paid, "customer_request", OP, at(2)), "c");
  eq(
    [customerView(cancelled).headline, customerView(cancelled).refund?.status],
    ["cancelled", "requested"],
    "a cancelled paid order shows its refund as not yet confirmed",
  );
  eq(
    customerView(providerMoves(prep, "disputed", at(4))).headline,
    "disputed",
    "a dispute is stated, not hidden",
  );
}

/* ======================================================================== */
/* 13. GUEST ACCESS — links and cookies that cannot be guessed or forged     */
/* ======================================================================== */

{
  const { accessToken, verifyAccessToken } = await import("../src/server/orderAccess.ts");
  const KEY = "k".repeat(40);
  const a = { id: "NG-AAAA-001", access: { nonce: "nonce-a-0123456789abcdef" } };
  const b = { id: "NG-BBBB-002", access: { nonce: "nonce-b-0123456789abcdef" } };
  const t = accessToken(a, KEY);
  ok(/^[A-Za-z0-9_-]{43}$/.test(t), "a token is 256 bits, base64url");
  ok(verifyAccessToken(a, t, KEY), "it opens its own order");
  ok(!verifyAccessToken(b, t, KEY), "it does not open another order");
  ok(
    !verifyAccessToken({ ...a, access: { nonce: "rotated" } }, t, KEY),
    "rotating the nonce revokes it",
  );
  ok(!verifyAccessToken(a, t, "x".repeat(40)), "another secret cannot verify it");
  ok(
    !verifyAccessToken(a, t.slice(0, -1) + (t.at(-1) === "A" ? "B" : "A"), KEY),
    "a one-character change fails",
  );
  ok(!verifyAccessToken(a, null, KEY) && !verifyAccessToken(a, "", KEY), "no token, no access");
  eq(accessToken(a, null), null, "without a secret, no link is issued");
  eq(
    accessToken({ id: "NG-X-001", access: null }, KEY),
    null,
    "an order without a nonce has no link",
  );
  ok(
    !t.includes(a.id) && !t.includes(a.access.nonce),
    "the token reveals neither the order nor the nonce",
  );

  /* Browser-held proofs: an order id in a cookie opens nothing without one. */
  const { orderProof, verifyOrderProof } = await import("../src/server/orderAccess.ts");
  const owner = orderProof("owner", a.id, KEY);
  ok(verifyOrderProof("owner", a.id, owner, KEY), "an owner proof opens its own order");
  ok(!verifyOrderProof("owner", b.id, owner, KEY), "and no other order");
  ok(!verifyOrderProof("track", a.id, owner, KEY), "an owner proof is not a tracking proof");
  ok(
    !verifyOrderProof("owner", a.id, orderProof("track", a.id, KEY), KEY),
    "and a tracking proof cannot be promoted to ownership",
  );
  ok(!verifyOrderProof("owner", a.id, owner, "x".repeat(40)), "another secret cannot verify it");
  ok(
    !verifyOrderProof("owner", a.id, "", KEY) && !verifyOrderProof("owner", a.id, undefined, KEY),
    "a bare order id — the old cookie — opens nothing",
  );
  eq(orderProof("owner", a.id, null), null, "without a key, no proof is issued");

  const { normaliseOrderNumber } = await import("../src/payments/instrument.ts");
  eq(normaliseOrderNumber(" ng-mv0i 9pjd-fqd "), "NG-MV0I9PJD-FQD", "an order number as typed");
  eq(normaliseOrderNumber("MV0I9PJD-FQD"), "NG-MV0I9PJD-FQD", "the NG- prefix may be left off");
  eq(normaliseOrderNumber(42), "", "anything else is nothing");

  /* Deployments refuse payment without the key that signs ownership. */
  const payments = await import("../src/payments/index.ts");
  const savedEnv = { node: process.env.NODE_ENV, secret: process.env.ORDER_ACCESS_SECRET };
  process.env.NODE_ENV = "production";
  delete process.env.ORDER_ACCESS_SECRET;
  ok(
    payments.paymentBlockers().includes("order_access_unconfigured"),
    "a production build without ORDER_ACCESS_SECRET takes no payments",
  );
  process.env.ORDER_ACCESS_SECRET = KEY;
  ok(
    !payments.paymentBlockers().includes("order_access_unconfigured"),
    "with it, that blocker clears",
  );
  if (savedEnv.node === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = savedEnv.node;
  if (savedEnv.secret === undefined) delete process.env.ORDER_ACCESS_SECRET;
  else process.env.ORDER_ACCESS_SECRET = savedEnv.secret;
}

/* ======================================================================== */
/* 14. OPERATOR SIGN-IN — scrypt, signed session, lockout                     */
/* ======================================================================== */

{
  const { randomBytes } = await import("node:crypto");
  const auth = await import("../src/server/ops/auth.ts");
  const salt = randomBytes(16);
  const entry = `ana:${salt.toString("base64url")}:${auth.hashPassword("correct horse battery", salt).toString("base64url")}`;
  const accounts = auth.parseAccounts(`${entry}, broken:entry, Bad:x:y`);
  eq(
    accounts.map((x) => x.name),
    ["ana"],
    "only well-formed accounts are read",
  );
  eq(
    auth.verifyPassword(accounts, "ana", "correct horse battery"),
    "ana",
    "the right password signs in",
  );
  eq(
    auth.verifyPassword(accounts, "ANA ", "correct horse battery"),
    "ana",
    "names are case- and space-insensitive",
  );
  eq(
    auth.verifyPassword(accounts, "ana", "correct horse batterY"),
    null,
    "a wrong password does not",
  );
  eq(
    auth.verifyPassword(accounts, "nobody", "correct horse battery"),
    null,
    "an unknown name does not",
  );

  const KEY = "s".repeat(40);
  const now = Date.parse(T0);
  const cookie = auth.issueSession("ana", KEY, now);
  eq(auth.readSession(cookie, KEY, accounts, now + 1000), "ana", "a fresh session reads back");
  eq(
    auth.readSession(cookie, KEY, accounts, now + 13 * 3600_000),
    null,
    "it expires after 12 hours",
  );
  eq(auth.readSession(cookie, "t".repeat(40), accounts, now), null, "a rotated secret revokes it");
  eq(auth.readSession(cookie, KEY, [], now), null, "removing the account revokes it");
  const [payload, sig] = cookie.split(".");
  const forged = Buffer.from(JSON.stringify({ n: "ana", e: now + 99e9 })).toString("base64url");
  eq(
    auth.readSession(`${forged}.${sig}`, KEY, accounts, now),
    null,
    "an edited payload fails the signature",
  );
  eq(auth.readSession(`${payload}.`, KEY, accounts, now), null, "a missing signature fails");
  eq(auth.readSession(undefined, KEY, accounts, now), null, "no cookie, no session");

  auth.__resetLockout();
  const keys = ["ip:1.2.3.4", "name:ana"];
  for (let i = 0; i < 4; i += 1) await auth.recordFailure(keys, now);
  ok(!(await auth.isLocked(keys, now)), "four failures do not lock");
  await auth.recordFailure(keys, now);
  ok(await auth.isLocked(keys, now), "the fifth locks the name and the address");
  ok(await auth.isLocked(["name:ana"], now), "the name alone is locked");
  ok(await auth.isLocked(["ip:1.2.3.4", "name:bea"], now), "so is the address, for any name");
  ok(!(await auth.isLocked(keys, now + 16 * 60_000)), "for 15 minutes");
  await auth.clearFailures(keys);
  ok(!(await auth.isLocked(keys, now)), "a successful sign-in clears the count");

  delete process.env.OPS_ACCOUNTS;
  delete process.env.OPS_SESSION_SECRET;
  eq(auth.opsConfigured(), false, "without configuration the console is off (every route 404s)");
  process.env.OPS_ACCOUNTS = entry;
  process.env.OPS_SESSION_SECRET = "short";
  eq(auth.opsConfigured(), false, "a short session secret keeps it off");
  delete process.env.OPS_ACCOUNTS;
  delete process.env.OPS_SESSION_SECRET;
}

/* ======================================================================== */
/* 15. EMAIL — escaped, restrained, and never a promise                       */
/* ======================================================================== */

{
  const { renderEmail, escapeHtml } = await import("../src/domain/notifications/render.ts");
  const { EMAIL_COPY } = await import("../src/domain/notifications/copy.ts");
  eq(escapeHtml(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;", "HTML is escaped");
  const ctx = {
    statusUrl: "https://neogen.mx/es/pedido/NG-1/acceso?t=abc",
    phoneDisplay: "+52 33",
    phoneHref: "tel:+5233",
  };
  const hostile = pay(
    upgradeOrder({
      ...legacyOrder(),
      contact: { email: "x@y.mx", name: "<script>alert(1)</script>", phone: "52" },
    }),
  );
  const [placed] = messagesOwed(hostile, () => "Calle 1");
  const r = renderEmail(placed, ctx);
  ok(!r.html.includes("<script>"), "a customer-supplied name cannot inject markup");
  ok(r.html.includes("&lt;script&gt;"), "it is shown escaped");
  ok(
    !/<img|<script|<link|@import|url\(/i.test(r.html.replace(/&lt;script&gt;/g, "")),
    "no images, scripts, trackers or remote styles",
  );
  ok(r.text.includes(hostile.id) && r.html.includes(hostile.id), "both parts carry the reference");
  ok(
    r.html.includes(ctx.statusUrl.replace(/&/g, "&amp;")),
    "the signed status link is included when configured",
  );
  const noLink = renderEmail(placed, { ...ctx, statusUrl: null });
  ok(
    !noLink.html.includes("/acceso") && noLink.text.includes(EMAIL_COPY.es.statusLinkAbsent),
    "without it, the email says to keep the reference",
  );
  ok(
    !renderEmail(placed, { ...ctx, statusUrl: "http://evil.example/x" }).html.includes(
      "evil.example",
    ),
    "a non-https link is never placed in an email",
  );
  const internal = messagesOwed(hostile, () => "Calle 1").find(
    (m) => m.recipient.role === "internal",
  );
  const ri = renderEmail(internal, ctx);
  ok(
    ri.html.includes("Calle 1") && !ri.html.includes("/acceso"),
    "the internal email has the address and no customer link",
  );

  /* No delivery promises, dates or guarantees in any template, either language. */
  const all = JSON.stringify(EMAIL_COPY, (_k, v) =>
    typeof v === "function" ? v("NG-X") + v.toString() : v,
  );
  for (const banned of [
    /garantiz/i,
    /guarante/i,
    /\b24 ?h/i,
    /mismo día|same[- ]day/i,
    /llegará el|will arrive on/i,
    /\bcura|\bcure|tratamiento|treatment|dosis|dosage/i,
  ]) {
    ok(!banned.test(all), `email copy makes no promise or claim matching ${banned}`);
  }
  for (const kind of Object.keys(EMAIL_COPY.es.kinds)) {
    ok(kind in EMAIL_COPY.en.kinds, `${kind} exists in English too`);
  }

  /* B11: an English email, rendered, carries no Spanish — every kind, both parts. */
  const SPANISH =
    /\b(el|los|las|del|para|tu|tus|pedido|pago|envío|gracias|hola|aquí|más|sin|una|que|por|entrega|dirección|correo|referencia|estado)\b|[¿¡ñ]/i;
  const enOrder = pay(upgradeOrder({ ...legacyOrder(), locale: "en" }));
  for (const kind of Object.keys(EMAIL_COPY.en.kinds)) {
    const [message] = messagesOwed(enOrder, () => "Street 1");
    const asKind = { ...message, kind, locale: "en" };
    const r = renderEmail(asKind, ctx);
    /* URLs keep their route segments (`/pedido/…`) in both languages. */
    const clean = (t) =>
      t.replace(/https?:\/\/\S+/g, "").replace(/Mercado Pago|NEOGEN|Ciudad de México/g, "");
    const found = clean(r.subject + " " + r.text).match(SPANISH);
    ok(!found, `English ${kind} has no Spanish text${found ? ` (found "${found[0]}")` : ""}`);
  }
}

/* ======================================================================== */
/* 15b. RESEND (B6) — configuration, locale, failures, retries               */
/* ======================================================================== */

{
  const { createResendChannel, readResendConfig, missingEmailEnv } =
    await import("../src/domain/notifications/adapters/resend.ts");
  const { retryOwed, worthSending, MAX_SEND_ATTEMPTS } =
    await import("../src/domain/notifications/index.ts");
  const { EMAIL_COPY } = await import("../src/domain/notifications/copy.ts");

  /* --- configuration: off unless complete and switched on --------------- */
  const full = {
    RESEND_API_KEY: "re_test_key_not_real",
    EMAIL_FROM: "NEOGEN <pedidos@example.test>",
    EMAIL_SENDING: "enabled",
    EMAIL_OPERATIONS_TO: "ops@example.test, second@example.test",
  };
  ok(readResendConfig(full) !== null, "a complete, enabled configuration sends");
  eq(
    readResendConfig({ ...full, EMAIL_SENDING: "" }),
    null,
    "without EMAIL_SENDING=enabled nothing is sent",
  );
  eq(readResendConfig({ ...full, EMAIL_SENDING: "true" }), null, "only the exact word enables it");
  eq(readResendConfig({ ...full, RESEND_API_KEY: "" }), null, "without a key nothing is sent");
  eq(readResendConfig({ ...full, EMAIL_FROM: " " }), null, "without a sender nothing is sent");
  eq(
    readResendConfig(full)?.operationsTo,
    ["ops@example.test", "second@example.test"],
    "operations recipients are a comma-separated list",
  );
  eq(
    readResendConfig({ ...full, EMAIL_REDIRECT_TO: "t@example.test", VERCEL_ENV: "production" }),
    null,
    "a test redirect on Production refuses to send at all",
  );
  ok(
    readResendConfig({ ...full, EMAIL_REDIRECT_TO: "t@example.test", VERCEL_ENV: "preview" }) !==
      null,
    "a test redirect works on Preview",
  );
  const missing = missingEmailEnv({ RESEND_API_KEY: "re_secret_value" });
  ok(
    missing.includes("EMAIL_FROM") && missing.includes("EMAIL_SENDING=enabled"),
    "the console names what is missing",
  );
  ok(!JSON.stringify(missing).includes("re_secret_value"), "and never a value");

  /* --- a fake Resend ----------------------------------------------------- */
  const calls = [];
  let answer = () => new Response(JSON.stringify({ id: "email-1" }), { status: 200 });
  const fakeFetch = async (url, init) => {
    calls.push({
      url: String(url),
      headers: new Headers(init.headers),
      body: JSON.parse(init.body),
    });
    return answer();
  };
  let cfg = readResendConfig(full);
  const ctx = async () => ({ statusUrl: null, phoneDisplay: "+52 33", phoneHref: "tel:+5233" });
  const channel = createResendChannel({ config: () => cfg, context: ctx, fetch: fakeFetch });

  const esOrder = pay(fresh());
  const enOrder = pay(upgradeOrder({ ...legacyOrder(), locale: "en" }));
  const [esCustomer, esInternal] = messagesOwed(esOrder, () => "Calle 1");
  const [enCustomer, enInternal] = messagesOwed(enOrder, () => "Street 1");

  /* --- an order that waits for product ------------------------------------ */
  {
    const late = pay(markMadeToOrder(fresh(), [fresh().lines[0].variantId]));
    const render = { statusUrl: null, phoneDisplay: "+52 33", phoneHref: "tel:+5233" };
    const { renderEmail } = await import("../src/domain/notifications/render.ts");
    const [toCustomer, toOps] = messagesOwed(late, () => "Calle 1");
    const mail = renderEmail(toCustomer, render);
    for (const body of [mail.text, mail.html]) {
      ok(body.includes("unas 2 semanas"), "the customer's email says the whole wait");
      ok(body.includes("sobre pedido"), "and which line it is for");
      ok(!/Estimado de la paquetería|días? hábil/.test(body), "and never the days in transit");
    }
    ok(
      renderEmail(toOps, render).text.includes("sobre pedido"),
      "operations is told to wait for the product",
    );
    ok(
      !renderEmail(esCustomer, render).text.includes("sobre pedido"),
      "an order from stock says nothing about it",
    );
  }

  /* --- locale ------------------------------------------------------------ */
  eq(esCustomer.locale, "es", "a Spanish order's customer email is Spanish");
  eq(enCustomer.locale, "en", "an English order's customer email is English");
  eq(enInternal.locale, "es", "operations email is Spanish whatever the order's language");

  await channel.send(enCustomer, { attempt: 0 });
  let c = calls.at(-1);
  eq(c.url, "https://api.resend.com/emails", "the documented endpoint");
  eq(
    c.body.subject,
    EMAIL_COPY.en.kinds["order.placed.customer"].subject(enOrder.id),
    "English subject",
  );
  eq(c.body.to, [enOrder.contact.email], "to the customer");
  await channel.send(esCustomer, { attempt: 0 });
  eq(
    calls.at(-1).body.subject,
    EMAIL_COPY.es.kinds["order.placed.customer"].subject(esOrder.id),
    "Spanish subject for a Spanish order",
  );
  await channel.send(esInternal, { attempt: 0 });
  c = calls.at(-1);
  eq(c.body.to, ["ops@example.test", "second@example.test"], "operations email goes to operations");
  eq(
    c.body.subject,
    EMAIL_COPY.es.kinds["order.placed.internal"].subject(esOrder.id),
    "in Spanish",
  );
  ok(!c.body.to.includes(esOrder.contact.email), "never to the customer");

  /* --- headers, body ------------------------------------------------------ */
  eq(c.headers.get("authorization"), "Bearer re_test_key_not_real", "the key travels as a bearer");
  eq(
    c.headers.get("idempotency-key"),
    `${esInternal.id}:0`,
    "idempotency key: message id and attempt",
  );
  ok(typeof c.body.html === "string" && typeof c.body.text === "string", "HTML and plain text");
  eq(c.body.from, full.EMAIL_FROM, "the sender comes from the environment");
  ok(
    c.body.tags.every((t) => /^[A-Za-z0-9_-]+$/.test(t.value)),
    "tags use Resend's alphabet",
  );

  /* --- redirect mode ----------------------------------------------------- */
  cfg = { ...cfg, redirectTo: "tester@example.test" };
  await channel.send(esCustomer, { attempt: 0 });
  eq(calls.at(-1).body.to, ["tester@example.test"], "a test redirect sends to the tester only");
  ok(calls.at(-1).body.subject.startsWith("[TEST"), "and marks the subject");
  cfg = readResendConfig(full);

  /* --- no operations inbox ---------------------------------------------- */
  cfg = readResendConfig({ ...full, EMAIL_OPERATIONS_TO: "" });
  const before = calls.length;
  const noInbox = await channel.send(esInternal, { attempt: 0 });
  eq(noInbox.ok, false, "operations email without an inbox is not sent");
  eq(calls.length, before, "and Resend is not called");
  cfg = readResendConfig(full);

  /* --- failures map to the outbox's codes, and nothing throws ----------- */
  const outcome = async (status) => {
    answer = () => new Response(JSON.stringify({ name: "x" }), { status });
    return channel.send(esCustomer, { attempt: 1 });
  };
  const r403 = await outcome(403);
  eq(
    [r403.ok, r403.error?.code, r403.error?.retryable],
    [false, "unconfigured", true],
    "403 (unverified domain) is configuration, retried",
  );
  const r422 = await outcome(422);
  eq(
    [r422.error?.code, r422.error?.retryable],
    ["rejected", false],
    "422 rejects the message for good",
  );
  const r429 = await outcome(429);
  eq([r429.error?.code, r429.error?.retryable], ["provider_error", true], "429 is retried");
  const r500 = await outcome(500);
  eq(r500.error?.code, "provider_error", "500 is retried");
  answer = () => {
    throw new TypeError("fetch failed");
  };
  const down = await channel.send(esCustomer, { attempt: 1 });
  eq(down.error?.code, "provider_error", "no answer is an outage, not an exception");
  const broken = createResendChannel({
    config: () => cfg,
    context: async () => {
      throw new Error("db down");
    },
    fetch: fakeFetch,
  });
  eq(
    (await broken.send(esCustomer)).error?.code,
    "provider_error",
    "an unreadable order is retried later",
  );
  answer = () => new Response(JSON.stringify({ id: "email-2" }), { status: 200 });

  /* --- outbox: failure recorded, retried under a new key, given up on --- */
  __resetOutbox();
  const box = memoryOutbox();
  answer = () => new Response("{}", { status: 500 });
  const res = await dispatch([esCustomer], box, channel);
  eq(
    res.map((r) => r.status),
    ["failed"],
    "a failed send is reported, not thrown",
  );
  const failedEntry = await box.get(esCustomer.id);
  eq(
    [failedEntry.status, failedEntry.attempts, failedEntry.lastError],
    ["failed", 1, "provider_error"],
    "and recorded on the entry",
  );

  answer = () => new Response(JSON.stringify({ id: "email-3" }), { status: 200 });
  const retried = await retryOwed(box, channel);
  eq(retried.sent, 1, "the retry sends it");
  eq(
    calls.at(-1).headers.get("idempotency-key"),
    `${esCustomer.id}:1`,
    "under the next attempt's key",
  );
  eq((await box.get(esCustomer.id)).status, "sent", "and it is recorded as sent");
  const noRepeat = calls.length;
  await retryOwed(box, channel);
  await dispatch([esCustomer], box, channel);
  eq(calls.length, noRepeat, "a sent email is never sent again");

  answer = () => new Response("{}", { status: 422 });
  await dispatch([enCustomer], box, channel);
  const rejected = await box.get(enCustomer.id);
  eq(worthSending(rejected), false, "a rejected message is not retried");
  const afterReject = calls.length;
  await retryOwed(box, channel);
  eq(calls.length, afterReject, "and the retry leaves it alone");

  ok(
    !worthSending({ ...failedEntry, attempts: MAX_SEND_ATTEMPTS, lastError: "provider_error" }),
    "after the maximum attempts a message is given up on (it stays visible as failed)",
  );
  const unconfigured = createResendChannel({ config: () => null, context: ctx, fetch: fakeFetch });
  eq((await retryOwed(box, unconfigured)).sent, 0, "with sending off, the retry does nothing");
  eq(unconfigured.isConfigured(), false, "and the channel says it is off");
}

/* ======================================================================== */
/* 16. ANALYTICS — the funnel carries no personal data                       */
/* ======================================================================== */

{
  const { sanitize, FUNNEL_EVENTS, noneSink } = await import("../src/analytics/events.ts");
  eq(FUNNEL_EVENTS.length, 7, "seven events, the search among them");
  eq(noneSink.isConfigured(), false, "no analytics product is integrated");
  const leaky = sanitize({
    name: "purchase_completed",
    value: 12000,
    items: [{ sku: "reta-10mg", quantity: 2, price: 6000, name: "Cliente", email: "a@b.mx" }],
    email: "a@b.mx",
    address: "Calle 1",
    orderId: "NG-X-001",
  });
  eq(
    leaky,
    {
      name: "purchase_completed",
      items: [{ sku: "reta-10mg", quantity: 2, price: 6000 }],
      value: 12000,
    },
    "undeclared fields — email, address, order id — are dropped",
  );
  eq(
    sanitize({ name: "bag_added", item: { sku: "<script>", quantity: 1, price: 1 } }),
    null,
    "a malformed SKU is refused",
  );
  eq(
    sanitize({ name: "checkout_progressed", step: "payment-card-number" }),
    null,
    "only named steps",
  );
  eq(
    sanitize({
      name: "site_searched",
      products: 2,
      topics: 0,
      chose: "product",
      query: "maria lopez NG-X-001",
    }),
    { name: "site_searched", products: 2, topics: 0, chose: "product" },
    "a search says how much it found, never what was typed",
  );
  eq(
    sanitize({ name: "site_searched", products: -3, topics: 1, chose: "maria" })?.chose ?? null,
    null,
    "…nor through what was opened",
  );
  const { noneInvoiceProvider } = await import("../src/domain/invoicing/types.ts");
  eq((await noneInvoiceProvider.issue()).ok, false, "no invoicing provider is integrated");
}

/* ======================================================================== */
/* 17. RATE LIMITS, CSP REPORTS AND HEADERS                                   */
/* ======================================================================== */
{
  const rl = await import("../src/server/security/rateLimit.ts");
  const stores = await import("../src/server/security/rateLimitStore.ts");
  const rule = { name: "test", limit: 3, windowMs: 60_000 };
  const t = Date.parse(T0);

  ok(!rl.rateKey(rule, "203.0.113.9").includes("203.0.113.9"), "a key never holds the address");
  ok(rl.rateKey(rule, "a") !== rl.rateKey(rule, "b"), "different subjects, different keys");
  ok(
    rl.rateKey(rule, "a") !== rl.rateKey({ ...rule, name: "other" }, "a"),
    "the same subject under another rule is another key",
  );

  stores.__resetMemoryRateLimits();
  const tries = [];
  for (let i = 0; i < 4; i += 1) tries.push(await rl.consume(rule, ["x"], t));
  eq(tries, [true, true, true, false], "memory: the limit is allowed, the next is refused");
  ok(await rl.exceeded(rule, ["x"], t), "exceeded reports it");
  ok(!(await rl.exceeded(rule, ["y"], t)), "without counting another subject");
  ok(await rl.consume(rule, ["x"], t + 60_000), "the next window starts afresh");
  stores.__resetMemoryRateLimits();
  await rl.consume(rule, ["x"], t);
  await rl.consume(rule, ["x"], t);
  await rl.consume(rule, ["x"], t);
  eq(await rl.consume(rule, ["x", "z"], t), false, "one subject over refuses the request");
  eq(
    await stores.memoryRateLimitStore.peek(rl.rateKey(rule, "z"), t - (t % 60_000)),
    1,
    "and the other subject was still counted",
  );
  await rl.forget(rule, ["x"]);
  ok(!(await rl.exceeded(rule, ["x"], t)), "forget clears a subject");
  ok(
    signals.some((s) => s.signal === "security.rate_limited" && s.context.rule === "test"),
    "a refusal is logged with its rule",
  );

  eq(rl.RULES.payOrder.limit, 6, "six card attempts per order");
  eq(rl.RULES.payAddress.limit, 15, "fifteen per address");
  eq(rl.RULES.placeOrder.limit, 10, "ten orders an hour per address");
  eq(rl.RULES.trackOrder.limit, 5, "five lookups of one order number per 15 minutes");

  const h = (o) => new Headers(o);
  eq(
    rl.clientAddress(
      h({ "x-vercel-forwarded-for": "198.51.100.1", "x-forwarded-for": "10.0.0.1" }),
    ),
    "198.51.100.1",
    "Vercel's own header first",
  );
  eq(
    rl.clientAddress(h({ "x-forwarded-for": "198.51.100.2, 10.0.0.1" })),
    "198.51.100.2",
    "else the first forwarded address",
  );
  eq(rl.clientAddress(h({})), "unknown", "no header, one shared bucket");

  /* Postgres: the same counters on a real engine, shared by every instance. */
  const pgStore = stores.createPostgresRateLimitStore(client);
  const start = t - (t % 60_000);
  eq(
    [await pgStore.hit("k", start), await pgStore.hit("k", start), await pgStore.peek("k", start)],
    [1, 2, 2],
    "postgres: hits count, peek reads",
  );
  eq(await pgStore.hit("k", start + 60_000), 1, "postgres: a new window resets the count");
  eq(await pgStore.peek("k", start), 0, "and the old window is gone");
  await pgStore.clear(["k"]);
  eq(await pgStore.peek("k", start + 60_000), 0, "postgres: clear forgets the key");
  const concurrent = await Promise.all(
    Array.from({ length: 8 }, () => pgStore.hit("burst", start)),
  );
  eq(
    [...concurrent].sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8],
    "postgres: concurrent hits are counted once each",
  );

  /* Fail open, loudly: an unreachable store lets the request through. */
  process.env.DATABASE_URL = "postgres://127.0.0.1:1/none";
  signals.length = 0;
  ok(await rl.consume(rule, ["x"], t), "an unreachable store allows the request");
  ok(
    signals.some((s) => s.signal === "security.rate_limit_unavailable"),
    "and says so in the log",
  );
  delete process.env.DATABASE_URL;

  /* CSP reports: both formats, and only the host of what was blocked. */
  const csp = await import("../src/server/security/cspReport.ts");
  eq(
    csp.readViolations({
      "csp-report": {
        "effective-directive": "script-src-elem",
        "blocked-uri": "https://evil.example/x.js?token=secret",
        disposition: "report",
      },
    }),
    [
      {
        directive: "script-src-elem",
        blocked: "https://evil.example/x.js?token=secret",
        disposition: "report",
      },
    ],
    "the report-uri format is read",
  );
  eq(
    csp.readViolations([
      {
        type: "csp-violation",
        body: {
          effectiveDirective: "frame-src",
          blockedURL: "https://a.mercadopago.com/f",
          disposition: "report",
        },
      },
      { type: "deprecation", body: {} },
    ]).length,
    1,
    "the Reporting API format is read, other report types ignored",
  );
  eq(
    csp.blockedHost("https://evil.example/x.js?token=secret"),
    "evil.example",
    "only the host is logged, never a path or query",
  );
  eq(csp.blockedHost("inline"), "inline", "a keyword stays a keyword");
  eq(csp.readViolations("nonsense"), [], "anything else is nothing");

  /* Headers: what is enforced, and what is only reported. */
  const sh = await import("../src/config/securityHeaders.ts");
  const prod = sh.securityHeaders({ dev: false, preview: false });
  const header = (source, key) =>
    prod.find((e) => e.source === source)?.headers.find((x) => x.key === key)?.value ?? "";
  ok(
    /frame-ancestors 'none'/.test(header("/:path*", "Content-Security-Policy")),
    "every response refuses to be framed",
  );
  ok(
    !/script-src/.test(header("/:path*", "Content-Security-Policy")),
    "the baseline under every response cannot block a script",
  );
  const storefront = header("/((?!ops/|ops$).*)", "Content-Security-Policy");
  ok(
    /https:\/\/sdk\.mercadopago\.com/.test(storefront),
    "the storefront policy allows the payment SDK",
  );
  ok(/report-uri \/api\/csp-report/.test(storefront), "and reports to the endpoint");
  ok(!/unsafe-eval/.test(storefront), "no eval in production");
  const consolePolicy = header("/ops/:path*", "Content-Security-Policy");
  ok(
    /script-src 'self' 'unsafe-inline';/.test(consolePolicy),
    "the console allows first-party scripts only",
  );
  ok(!/mercadopago/.test(consolePolicy), "and no payment hosts");
  ok(!/vercel\.live/.test(JSON.stringify(prod)), "production allows no Vercel toolbar host");
  const preview = JSON.stringify(sh.securityHeaders({ dev: false, preview: true }));
  ok(
    /script-src[^;]*https:\/\/vercel\.live/.test(preview),
    "a Preview build allows the Vercel toolbar's script",
  );
  ok(
    /\*\.mercadolivre\.com/.test(storefront),
    "the policy allows Mercado Libre's Portuguese-language domain",
  );
  const route = new RegExp(`^${"/((?!ops/|ops$).*)"}$`);
  ok(
    route.test("/es/checkout/pago/NG-1") && !route.test("/ops") && !route.test("/ops/pedidos"),
    "the storefront source matches the site and not the console",
  );
}

/* ======================================================================== */
/* 18. INVENTORY ADJUST — idempotent under concurrency                        */
/* ======================================================================== */
{
  /* PGlite runs one transaction at a time, so it cannot reproduce two
     overlapping submits of one stock form. Guard the fix at its source: the
     adjust must lock the stock row BEFORE it asks whether the form's movement
     was already recorded (LAUNCH_PLAN D7). */
  const source = readFileSync(
    path.resolve(import.meta.dirname, "../src/domain/inventory/adapters/postgres.ts"),
    "utf8",
  );
  const body = source.slice(source.indexOf("async adjust(input)"), source.indexOf("async hold("));
  const lock = body.indexOf("for update");
  const seen = body.indexOf("from neogen_inventory_movements where id");
  ok(lock > 0 && seen > lock, "adjust locks the stock row before its idempotency check");
}

/* ======================================================================== */
/* 19. MIGRATIONS — recorded, run once, legacy files re-runnable              */
/* ======================================================================== */
{
  const { migrate, LEGACY } = await import("./lib/migrate.mjs");
  const mdb = new PGlite();
  const mclient = {
    async query(text, params) {
      if (params) return { rows: (await mdb.query(text, [...params])).rows };
      const results = await mdb.exec(text);
      return { rows: results.at(-1)?.rows ?? [] };
    },
  };
  const dir = path.resolve(import.meta.dirname, "../db/migrations");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((name) => ({ name, sql: readFileSync(path.join(dir, name), "utf8") }));
  const quiet = { log: () => {} };

  ok(
    files.every((f) => LEGACY.has(f.name) || f.name > "003"),
    "every file is either a known legacy file or numbered after 003",
  );
  eq(
    await migrate(mclient, files, quiet),
    files.map((f) => f.name),
    "a fresh database applies every file",
  );
  eq(
    (await mclient.query("select count(*)::int as n from neogen_schema_migrations", [])).rows[0].n,
    files.length,
    "and records each one",
  );
  eq(await migrate(mclient, files, quiet), [], "a second run applies nothing");

  const legacyEdited = files.map((f) =>
    f.name === "002_operations.sql" ? { ...f, sql: `${f.sql}\n-- edited\n` } : f,
  );
  eq(
    await migrate(mclient, legacyEdited, quiet),
    ["002_operations.sql"],
    "an edited legacy file (written to be re-run) runs again",
  );

  const next = { name: "999_check.sql", sql: "create table neogen_check_probe (id int);" };
  eq(
    await migrate(mclient, [...legacyEdited, next], quiet),
    ["999_check.sql"],
    "a new file runs once",
  );
  let refused = false;
  try {
    await migrate(mclient, [...legacyEdited, { ...next, sql: `${next.sql} -- changed` }], quiet);
  } catch {
    refused = true;
  }
  ok(refused, "editing a later file after it ran is refused");

  const broken = { name: "998_broken.sql", sql: "create table neogen_half (id int); select nope;" };
  let failed = false;
  try {
    await migrate(mclient, [broken], quiet);
  } catch {
    failed = true;
  }
  const half = await mclient.query(
    "select count(*)::int as n from information_schema.tables where table_name = 'neogen_half'",
    [],
  );
  const recordedBroken = await mclient.query(
    "select count(*)::int as n from neogen_schema_migrations where name = '998_broken.sql'",
    [],
  );
  ok(
    failed && half.rows[0].n === 0 && recordedBroken.rows[0].n === 0,
    "a failing file leaves no table and no record",
  );
  await mdb.close();
}

/* ======================================================================== */
/* 20. LABELS, THE HELP LIST, AND CORRECTING AN ADDRESS                       */
/* ======================================================================== */

const QUOTE = {
  provider: "skydropx",
  quotationId: "q-1",
  rateId: "r-1",
  carrier: "FedEx",
  carrierCode: "fedex",
  service: "Express",
  serviceCode: "express",
  cost: mxn(160),
  subsidy: mxn(160),
  destinationKey: "44100|JAL|guadalajara|centro",
  quotedAt: T0,
  expiresAt: at(1440),
};
const quoted = (o = pay(fresh())) => ({ ...o, delivery: { ...o.delivery, quote: QUOTE } });
const asked = (o = quoted(), when = at(2)) =>
  must(requestBooking(o, when), "a booking is recorded");
const labelled = (o = quoted()) => {
  const b = asked(o);
  return must(
    answerBooking(
      b,
      b.shipments.at(-1).id,
      {
        providerRef: `shp-${b.id}`,
        created: true,
        carrier: "FedEx",
        trackingNumber: "T1",
        trackingUrl: null,
        labelAvailable: true,
        cost: mxn(160),
        providerStatus: "success",
      },
      at(3),
    ),
    "the label exists",
  );
};
const failing = (o, code, retryable) =>
  must(failBooking(o, o.shipments.at(-1).id, code, retryable, at(3)), `booking fails: ${code}`);

{
  /* A refund made without cancelling must not leave a label alive in silence. */
  const back = providerMoves(labelled(), "refunded", at(5));
  const s = back.shipments[0];
  eq(back.fulfilment.state, "cancelled", "a refund stops an unshipped order");
  eq(s.state, "pending", "but it does not pretend the carrier cancelled the label");
  ok(s.cancelRequestedAt, "the label is marked for cancellation");
  eq(attentionReasons(back), ["carrier_cancel_pending"], "and the order asks for help");
  ok(orderColumns(back).attention, "in the stored column the list reads, too");
  refused(
    updateShipment(back, s.id, "cancelled", OP, at(6)),
    "label_active",
    "nobody can mark a live label cancelled by hand",
  );
  const done = must(carrierCancelled(back, s.id, OP, at(7)), "the carrier confirms");
  eq([done.shipments[0].state, attentionReasons(done)], ["cancelled", []], "then it is settled");

  /* Nothing was bought: there is nothing to cancel, and nothing to ask. */
  for (const [o, what] of [
    [failing(asked(), "insufficient_credits", false), "a refused booking"],
    [failing(asked(), "not_allowed", true), "a booking with labels switched off"],
  ]) {
    const r = providerMoves(o, "refunded", at(5));
    eq([r.shipments[0].state, attentionReasons(r)], ["cancelled", []], `${what} just closes`);
  }

  /* No answer: a label may exist, so a person must look, and can then close it. */
  const lost = providerMoves(failing(asked(), "timeout", true), "refunded", at(5));
  ok(labelUnknown(lost, lost.shipments[0]), "a lost answer leaves the label unknown");
  eq(attentionReasons(lost), ["carrier_cancel_pending"], "the order asks for help");
  const looked = must(
    updateShipment(lost, lost.shipments[0].id, "cancelled", OP, at(6)),
    "an operator who checked closes it",
  );
  eq(attentionReasons(looked), [], "and the flag clears");
  const mixed = failing(failing(asked(), "timeout", true), "not_allowed", true);
  ok(labelUnknown(mixed, mixed.shipments[0]), "switching labels off later does not forget that");
}

{
  /* THE HELP LIST: the SQL and the domain must name the same orders. */
  const packed = (o) =>
    must(
      advanceFulfilment(
        must(advanceFulfilment(o, "preparing", OP, at(4)), "prep"),
        "ready_to_ship",
        OP,
        at(5),
      ),
      "packed",
    );
  const manual = (dispatched) =>
    must(recordShipment(packed(quoted()), { provider: "manual", dispatched }, OP, at(6)), "manual");
  const delivered = (() => {
    const o = manual(true);
    return must(updateShipment(o, o.shipments[0].id, "delivered", OP, at(7)), "delivered");
  })();
  const relabel = (() => {
    const o = labelled();
    return must(carrierCancelled(o, o.shipments[0].id, OP, at(6)), "label cancelled, order kept");
  })();
  const waiting = (o) => markMadeToOrder(o, [o.lines[0].variantId]);
  const cases = {
    "paid, never booked": [quoted(), true],
    "paid, without a quote": [pay(fresh()), false],
    "paid, waiting for product": [waiting(quoted()), false],
    "product arrived just now, no label": [
      must(advanceFulfilment(waiting(quoted()), "preparing", OP, at(1490)), "start"),
      false,
    ],
    "product arrived long ago, no label": [
      must(advanceFulfilment(waiting(quoted()), "preparing", OP, at(20)), "start"),
      true,
    ],
    "asked, no answer": [asked(), true],
    "asked, lost answer": [failing(asked(), "timeout", true), true],
    "refused by the carrier": [failing(asked(), "carta_porte", false), true],
    "label bought": [labelled(), false],
    "label cancelled, not replaced": [relabel, true],
    "packed, no label": [packed(quoted()), true],
    "sent by hand, waiting": [manual(false), false],
    "sent by hand, on its way": [manual(true), false],
    "sent by hand, delivered": [delivered, false],
    "on hold": [must(holdFulfilment(quoted(), "address_check", OP, at(4)), "hold"), true],
    "cancelled, no label": [
      must(cancelOrder(quoted(), "customer_request", OP, at(4)), "cancel"),
      true /* its refund is still to be sent */,
    ],
    "refunded, label alive": [providerMoves(labelled(), "refunded", at(5)), true],
    "refunded, nothing bought": [providerMoves(quoted(), "refunded", at(5)), false],
    "not paid": [fresh(), false],
    declined: [upgradeOrder(legacyOrder("payment_failed")), false],
    "payment in flight": [
      { ...upgradeOrder(legacyOrder("payment_processing")), providerRef: "ORD-FLY" },
      true,
    ],
  };

  const pdb = new PGlite();
  const pclient = {
    async query(text, params) {
      return { rows: (await pdb.query(text, params ? [...params] : [])).rows };
    },
    transaction: (fn) => fn(pclient),
  };
  const dir = path.resolve(import.meta.dirname, "../db/migrations");
  for (const f of readdirSync(dir)
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    await pdb.exec(readFileSync(path.join(dir, f), "utf8"));
  }
  const repo = createPostgresOrderRepository(pclient);
  const names = new Map();
  let ref = 0;
  for (const [name, [o]] of Object.entries(cases)) {
    ref += 1;
    const stored = { ...o, providerRef: o.providerRef ? `ORD-PARITY-${ref}` : null };
    names.set(o.id, name);
    await repo.create(stored);
  }
  /* Just paid, half an hour later, and the next day. */
  for (const now of [at(10), at(45), at(1500)]) {
    const inSql = new Set(
      (await repo.list({ view: "attention", now, limit: 100 })).orders.map((o) => o.id),
    );
    const all = (await repo.list({ view: "all", now, limit: 100 })).orders;
    eq(all.length, names.size, "every case is stored");
    for (const o of all) {
      eq(
        inSql.has(o.id),
        attentionReasons(o, now).length > 0,
        `${names.get(o.id)}: the Postgres list and the domain agree`,
      );
      eq(
        matchesView(orderColumns(o, now), "attention"),
        inSql.has(o.id),
        `${names.get(o.id)}: and so does the memory list`,
      );
    }
    eq((await repo.counts(now)).attention, inSql.size, "the count is the list's own length");
  }
  for (const [name, [o, flagged]] of Object.entries(cases)) {
    eq(attentionReasons(o, at(1500)).length > 0, flagged, `${name}: flagged as intended`);
  }
  await pdb.close();
}

{
  /* CORRECTING AN ADDRESS. */
  const fixed = (o, shipping = {}, contact = {}) => ({
    contact: { ...o.contact, ...contact },
    shipping: { ...o.shipping, ...shipping },
  });
  const MOVE = { street: "Calle Secreta", numeroExterior: "77", postalCode: "06600", state: "CMX" };
  const correct = (o, input, when = at(8)) => correctDelivery(o, input, "nonce-new", OP, when);

  const o = { ...quoted(), access: { nonce: "nonce-old" } };
  const c = must(
    correct(o, fixed(o, MOVE, { phone: "55 1234 5678" })),
    "a paid order is corrected",
  );
  eq(
    [c.shipping.street, c.shipping.postalCode, c.contact.phone],
    ["Calle Secreta", "06600", "525512345678"],
    "address and phone are saved as checkout stores them",
  );
  eq([c.totals, c.delivery], [o.totals, o.delivery], "the price and the service do not change");
  const event = c.events.at(-1);
  eq(
    [event.kind, event.actor, event.meta.fields],
    ["delivery_corrected", "ana", "street,numeroExterior,postalCode,state,phone"],
    "the history says what changed and who did it",
  );
  ok(
    !/Secreta|06600|1234/.test(JSON.stringify(c.events)),
    "and never keeps the address or the phone",
  );
  eq(c.access, o.access, "the customer's private link still works");
  const mailed = must(correct(o, fixed(o, {}, { email: "Nuevo@Example.mx" })), "a new email");
  eq(
    [mailed.contact.email, mailed.access.nonce],
    ["nuevo@example.mx", "nonce-new"],
    "a new email moves the private link, so the old inbox loses it",
  );
  const held = must(holdFulfilment(o, "address_check", OP, at(4)), "on hold");
  ok(correct(held, fixed(held, MOVE)).ok, "an order on hold for its address can be corrected");

  refused(correct(o, fixed(o)), "no_changes", "saving the same data is refused");
  refused(correct(o, fixed(o, { postalCode: "123" })), "postal_invalid", "a bad postal code");
  refused(correct(o, fixed(o, {}, { phone: "123" })), "phone_invalid", "a bad phone");
  refused(correct(o, fixed(o, {}, { email: "nada" })), "email_invalid", "a bad email");
  refused(correct(o, fixed(o, { street: " " })), "address_invalid", "a missing street");
  const unpaid = fresh();
  refused(correct(unpaid, fixed(unpaid, MOVE)), "not_paid", "an unpaid order");
  const gone = must(cancelOrder(o, "customer_request", OP, at(4)), "cancelled");
  refused(correct(gone, fixed(gone, MOVE)), "already_cancelled", "a cancelled order");

  const live = labelled();
  refused(correct(live, fixed(live, MOVE)), "label_active", "never under a live label");
  refused(
    correct(live, fixed(live, {}, { phone: "5512345678" })),
    "label_active",
    "nor the phone the label carries",
  );
  const renamed = must(
    correct(live, fixed(live, {}, { email: "otro@example.mx" })),
    "an email is not on the label",
  );
  eq(renamed.shipments[0].state, "pending", "so the label stays");
  const freed = must(carrierCancelled(live, live.shipments[0].id, OP, at(7)), "label cancelled");
  const moved = must(correct(freed, fixed(freed, MOVE)), "then the address can change");
  ok(needsBooking(moved), "and the order needs a new label");

  const silent = failing(asked(), "timeout", true);
  refused(correct(silent, fixed(silent, MOVE)), "label_unknown", "nor while a label may exist");
  const refusedLabel = failing(asked(), "destination", false);
  const retry = must(correct(refusedLabel, fixed(refusedLabel, MOVE)), "a refused booking can");
  eq(retry.shipments[0].state, "cancelled", "the failed booking is closed");
  ok(needsBooking(retry), "and a clean one can start");
  const out = must(
    updateShipment(live, live.shipments[0].id, "in_transit", OP, at(7), null, true),
    "the carrier collected it",
  );
  refused(correct(out, fixed(out, MOVE)), "correction_closed", "not once the parcel left");
}

/* ---- B4: what a customer is told about stock ----------------------------- */
{
  const level = (onHand, reserved = 0) => ({ variantId: "v", onHand, reserved, updatedAt: "" });
  eq(
    customerAvailability(null, null),
    "made-to-order",
    "never counted: sold, and never promised from stock",
  );
  eq(customerAvailability("unavailable", null), "unavailable", "unless the owner stopped it");
  eq(customerAvailability(null, level(3)), null, "stock left: no line, and never a number");
  eq(customerAvailability(null, level(0)), "made-to-order", "counted and empty: still sold");
  eq(customerAvailability(null, level(2, 2)), "made-to-order", "everything reserved: still sold");
  eq(customerAvailability(null, level(0, 3)), "made-to-order", "already owed: still sold");
  eq(customerAvailability(null, level(3), 3), null, "exactly enough ships as normal");
  eq(customerAvailability(null, level(3), 4), "made-to-order", "one more than there are waits");
  eq(
    customerAvailability("made-to-order", level(0)),
    "made-to-order",
    "made-to-order is sold with an empty shelf",
  );
  eq(customerAvailability("unavailable", level(10)), "unavailable", "curated unavailable wins");
  eq(
    customerAvailability("in-stock", null),
    "in-stock",
    "an uncounted variant keeps its curated state",
  );
  const surface = JSON.stringify(customerAvailability(null, level(7)));
  ok(!surface.includes("7"), "a quantity never reaches the customer");
}

/* ======================================================================== */
/* 21. VENTAS — what was charged, when, over every order                      */
/* ======================================================================== */
{
  const { periodOf, previousPeriod, nextPeriod, parseDay, dayAt, salesReport } = order$;
  const { siteConfig } = await import("../src/config/site.ts");
  const { ZONE } = await import("../src/domain/announcement/time.ts");
  const { TEST_REF_PREFIXES } = await import("../src/payments/index.ts");
  const { periodDates } = await import("../src/app/ops/copy.ts");
  const { memoryOrderRepository, __resetOrderStore } =
    await import("../src/domain/order/adapters/memory.ts");

  /* ---- the calendar ---- */
  eq(ZONE, siteConfig.market.timeZone, "the console's clock is the market's");
  const span = (kind, day) => {
    const p = periodOf(kind, day);
    return [p.first, p.last, p.from, p.to];
  };
  eq(
    span("day", "2027-01-01"),
    ["2027-01-01", "2027-01-01", "2027-01-01T06:00:00.000Z", "2027-01-02T06:00:00.000Z"],
    "a day runs from midnight to midnight in Mexico City",
  );
  for (const day of ["2026-12-28", "2026-12-31", "2027-01-03"]) {
    eq(
      span("week", day).slice(0, 2),
      ["2026-12-28", "2027-01-03"],
      `${day} is in the week of Monday 28 December`,
    );
  }
  eq(span("month", "2028-02-10").slice(0, 2), ["2028-02-01", "2028-02-29"], "a leap February");
  eq(span("year", "2026-06-01").slice(0, 2), ["2026-01-01", "2026-12-31"], "a year");
  eq(
    span("day", "2022-04-03").slice(2),
    ["2022-04-03T06:00:00.000Z", "2022-04-04T05:00:00.000Z"],
    "a day the clocks changed has its 23 hours: the offset is never assumed",
  );
  for (const kind of ["day", "week", "month", "year"]) {
    const p = periodOf(kind, "2027-01-02");
    const before = previousPeriod(p);
    eq(before.to, p.from, `the previous ${kind} ends where this one begins`);
    eq(nextPeriod(before), p, `and the next ${kind} comes back to it`);
  }
  eq(dayAt("2027-01-01T05:59:59.999Z"), "2026-12-31", "before midnight there, it is still 2026");
  eq(
    ["2026-02-31", "2026-2-1", "ayer", "", undefined, "0001-01-01"].map(parseDay),
    [null, null, null, null, null, null],
    "what is no day is refused",
  );
  eq(parseDay("2026-02-28"), "2026-02-28", "and a day is a day");
  eq(
    periodDates(periodOf("week", "2027-01-02")),
    "Del 28 de diciembre de 2026 al 3 de enero de 2027",
    "the exact dates are written out, with their years",
  );
  eq(
    [periodOf("week", "2026-11-04"), periodOf("year", "2026-11-04")].map((p) => periodDates(p)),
    ["Del 2 al 8 de noviembre de 2026", "Del 1 de enero al 31 de diciembre de 2026"],
    "what both ends share is said once",
  );

  /* ---- invented orders ---- */
  const local = (day, time) => new Date(`${day}T${time}-06:00`).toISOString();
  const made = [];
  const sell = (total, createdAt, ref = "ORD01VENTA") => {
    const o = upgradeOrder(
      legacyOrder("created", {
        createdAt,
        updatedAt: createdAt,
        totals: { subtotal: mxn(total), shipping: mxn(0), total: mxn(total) },
      }),
    );
    return { ...o, providerRef: `${ref}${o.id.slice(6, 10)}` };
  };
  const keep = (o) => {
    made.push(o);
    return o;
  };

  /* The owner's example: $800 and $1,200 on a Monday, $800 back on Tuesday. */
  const a = pay(sell(800, local("2026-11-02", "09:00:00")), local("2026-11-02", "10:00:00"));
  keep(providerMoves(a, "refunded", local("2026-11-03", "12:00:00")));
  const b = pay(sell(1200, local("2026-11-02", "09:30:00")), local("2026-11-02", "18:00:00"));
  /* The same payment told again under another event id, and a late refusal. */
  const again = applyPaymentEvent(b, {
    providerEventId: "mp:again",
    provider: "mercadopago",
    providerRef: b.providerRef,
    state: "paid",
    detail: null,
    receivedAt: local("2026-11-03", "09:00:00"),
  });
  eq(again.outcome, "noop", "a payment told twice changes nothing");
  keep(
    applyPaymentEvent(again.order, {
      providerEventId: "mp:late",
      provider: "mercadopago",
      providerRef: b.providerRef,
      state: "payment_processing",
      detail: null,
      receivedAt: local("2026-11-04", "09:00:00"),
    }).order,
  );

  /* Two sides of a local midnight, which is 06:00 the same day in UTC. */
  keep(pay(sell(10, local("2026-10-05", "08:00:00")), "2026-10-06T05:59:59.999Z"));
  keep(pay(sell(20, local("2026-10-05", "08:00:00")), "2026-10-06T06:00:00.000Z"));
  /* The end of the year, in one week. */
  keep(pay(sell(300, local("2026-12-31", "20:00:00")), local("2026-12-31", "23:59:59")));
  keep(pay(sell(400, local("2026-12-31", "20:00:00")), local("2027-01-01", "00:00:00")));
  /* Ordered in August, paid in September, refunded in October. */
  const late = pay(sell(500, local("2026-08-30", "10:00:00")), local("2026-09-02", "10:00:00"));
  const asked = must(
    requestRefund(late, "customer_request", OP, local("2026-09-29", "10:00:00")),
    "a refund asked for in September",
  );
  const sent = must(
    markRefundSubmitted(asked, asked.refunds[0].id, OP, local("2026-09-30", "10:00:00")),
    "sent in September",
  );
  keep(providerMoves(sent, "refunded", local("2026-10-20", "10:00:00")));
  /* Disputed and won: paid once, in May. */
  const disputed = providerMoves(
    pay(sell(700, local("2026-05-04", "10:00:00")), local("2026-05-04", "11:00:00")),
    "disputed",
    local("2026-05-20", "10:00:00"),
  );
  keep(providerMoves(disputed, "paid", local("2026-06-15", "10:00:00")));
  /* A refund asked for and not confirmed gives nothing back. */
  const open = pay(sell(900, local("2026-07-01", "10:00:00")), local("2026-07-01", "11:00:00"));
  keep(must(requestRefund(open, "returned", OP, local("2026-07-02", "10:00:00")), "open refund"));
  /* Never paid, and a payment for another amount, which was refused. */
  for (const state of ["created", "pending_payment", "payment_processing", "payment_failed"]) {
    keep({ ...sell(5000, local("2026-07-01", "10:00:00")), state });
  }
  const { reconcileSnapshot } = await import("../src/payments/reconcile.ts");
  const wrong = sell(5000, local("2026-07-01", "10:00:00"));
  const refused = reconcileSnapshot(
    wrong,
    {
      providerRef: wrong.providerRef,
      eventId: "mp:wrong-amount",
      state: "paid",
      detail: null,
      amount: mxn(1),
      externalReference: wrong.id,
      live: true,
    },
    "mercadopago",
    local("2026-07-01", "11:00:00"),
  );
  eq(refused.outcome, "rejected", "a payment for another amount is refused");
  keep(refused.order);
  /* A test payment, refunded too. */
  keep(
    providerMoves(
      pay(
        sell(6000, local("2026-07-01", "10:00:00"), "ORDTST01VENTA"),
        local("2026-07-01", "12:00:00"),
      ),
      "refunded",
      local("2026-07-01", "13:00:00"),
    ),
  );
  /* More orders than any list shows, on one day. */
  for (let i = 0; i < 130; i += 1) {
    keep(pay(sell(100, local("2026-03-10", "08:00:00")), local("2026-03-10", "12:00:00")));
  }

  /* As they were stored before operations existed: no axis, no refund record. */
  const raw = (state, total, events) => ({
    ...legacyOrder(state, {
      totals: { subtotal: mxn(total), shipping: mxn(0), total: mxn(total) },
      providerRef: "ORD01VIEJO",
    }),
    events: events.map(([kind, from, to, when], i) => ({
      seq: i + 1,
      at: when,
      kind,
      providerEventId: null,
      from,
      to,
      note: null,
    })),
  });
  const old = raw("refunded", 250, [
    ["created", null, "created", local("2026-02-01", "10:00:00")],
    ["payment_event_rejected", "created", "paid", local("2026-02-01", "10:01:00")],
    ["payment_event_applied", "payment_processing", "paid", local("2026-02-02", "10:00:00")],
    ["payment_event_duplicate", "paid", "paid", local("2026-02-05", "10:00:00")],
    ["payment_event_applied", "paid", "refunded", local("2026-02-09", "10:00:00")],
  ]);
  /* Paid, by its state, with nothing that says when: not by its other dates. */
  const silent = raw("paid", 8000, [
    ["created", null, "created", local("2026-02-01", "10:00:00")],
    ["payment_event_applied", "disputed", "paid", local("2026-02-20", "10:00:00")],
  ]);
  made.push(old, silent);

  /* ---- what each period must say, by hand ---- */
  const totals = (orders, gross, refunds = 0, refunded = 0, tests = 0) => ({
    orders,
    gross,
    refunds,
    refunded,
    tests,
  });
  const EXPECTED = [
    ["day", "2026-11-02", totals(2, 2000), "Monday keeps its two orders and $2,000"],
    ["day", "2026-11-03", totals(0, 0, 1, 800), "Tuesday has $800 back and nothing charged"],
    ["week", "2026-11-04", totals(2, 2000, 1, 800), "their week has both, apart"],
    ["day", "2026-10-05", totals(1, 10), "a payment just before midnight is that day's"],
    ["day", "2026-10-06", totals(1, 20), "and one at midnight is the next day's"],
    ["day", "2026-12-31", totals(1, 300), "the last payment of the year"],
    ["day", "2027-01-01", totals(1, 400), "the first of the next"],
    ["week", "2027-01-01", totals(2, 700), "one week, in two years"],
    ["month", "2026-12-15", totals(1, 300), "December stops at its end"],
    ["year", "2027-01-01", totals(1, 400), "and so does the year"],
    ["month", "2026-08-15", totals(0, 0), "an order is not a sale the month it was placed"],
    ["month", "2026-09-15", totals(1, 500), "but the month it was paid"],
    ["month", "2026-10-15", totals(2, 30, 1, 500), "and a refund is its own month's"],
    ["month", "2026-05-15", totals(1, 700), "a disputed payment stays where it was"],
    ["month", "2026-06-15", totals(0, 0), "and winning the dispute is not a second sale"],
    ["month", "2026-07-15", totals(1, 900, 0, 0, 1), "no test, unpaid, refused or open refund"],
    ["day", "2026-03-10", totals(130, 13000), "every order counts, not the first hundred"],
    ["month", "2026-02-15", totals(1, 250, 1, 250), "old events, with no axis, have their dates"],
    ["year", "2026-06-01", totals(139, 17680, 3, 1550, 1), "the whole year"],
    ["month", "2025-01-15", totals(0, 0), "an empty month is zero"],
  ];
  const query = {
    ranges: EXPECTED.map(([kind, day]) => periodOf(kind, day)),
    testRefPrefixes: TEST_REF_PREFIXES,
  };
  const undated = { count: 1, ids: [silent.id] };
  const expectSales = (report, label) => {
    EXPECTED.forEach(([, day, want, what], i) =>
      eq(report.periods[i], want, `${label}: ${what} (${day})`),
    );
    eq(report.undated, undated, `${label}: a payment with no date is said, and given none`);
  };

  const sdb = new PGlite();
  const sclient = {
    query: async (text, params) => ({
      rows: (await sdb.query(text, params ? [...params] : [])).rows,
    }),
    transaction: (fn) => fn(sclient),
  };
  const dir = path.resolve(import.meta.dirname, "../db/migrations");
  for (const f of readdirSync(dir).sort()) {
    if (f.endsWith(".sql")) await sdb.exec(readFileSync(path.join(dir, f), "utf8"));
  }
  /* The database keeps another clock, and the answer must not notice. */
  await sdb.exec("set time zone 'Asia/Tokyo'");
  const pg = createPostgresOrderRepository(sclient);
  const none = { periods: [totals(0, 0)], undated: { count: 0, ids: [] } };
  const oneDay = { ...query, ranges: [periodOf("day", "2026-11-02")] };
  eq(await pg.sales(oneDay), none, "Postgres: a shop with no orders has sold nothing");
  __resetOrderStore();
  eq(await memoryOrderRepository.sales(oneDay), none, "memory: the same");
  for (const o of made) {
    if (o === old || o === silent) {
      /* Written straight to the table, as the first version of the shop did. */
      await sdb.query(
        `insert into neogen_orders (id, version, state, provider, provider_ref, total_amount, created_at, updated_at, data)
         values ($1, 1, $2, 'mercadopago', $3, $4, $5, $5, $6::jsonb)`,
        [o.id, o.state, o.providerRef, o.totals.total.amount, T0, JSON.stringify(o)],
      );
    } else {
      await pg.create(o);
    }
    await memoryOrderRepository.create(o);
  }
  ok((await pg.list({ view: "all", now: T0 })).truncated, "the list stops at its hundred");
  expectSales(await pg.sales(query), "Postgres");
  expectSales(await memoryOrderRepository.sales(query), "memory");
  expectSales(salesReport(made.map(upgradeOrder), query), "the rules");

  /* A date nobody can read hides one order, not the page. */
  await sdb.query(
    `update neogen_orders set data = jsonb_set(data, '{events,2,at}', '"ayer"') where id = $1`,
    [old.id],
  );
  eq((await pg.sales(query)).undated.count, 2, "an unreadable date is no date, and no failure");

  /* A failed read is null, never a zero. */
  const before = signals.length;
  const { salesFor } = await import("../src/server/ops/sales.ts");
  const real = memoryOrderRepository.sales;
  memoryOrderRepository.sales = async () => {
    throw new Error("unreachable");
  };
  eq(await salesFor(query.ranges), null, "sales that cannot be read are null");
  eq(
    signals.slice(before).map((s) => s.signal),
    ["ops.sales_unavailable"],
    "and the log says so",
  );
  memoryOrderRepository.sales = real;
  expectSales(await salesFor(query.ranges), "the console");
  __resetOrderStore();
  await sdb.close();

  /* ---- nobody reads the console without a session ---- */
  const pages = readdirSync(path.resolve(import.meta.dirname, "../src/app/ops"), {
    recursive: true,
  }).filter((f) => f.endsWith("page.tsx") && !f.startsWith("acceso"));
  ok(pages.includes(path.join("ventas", "page.tsx")), "the sales page is among the console's");
  for (const f of pages) {
    const source = readFileSync(path.resolve(import.meta.dirname, "../src/app/ops", f), "utf8");
    const body = source.slice(source.indexOf("export default async function"));
    const gate = body.search(/await (requireOperator|announcementPage)\(/);
    const read = body.search(/salesFor\(|Repository\(\)|Store\(\)|<SalesSummary/);
    ok(gate > 0 && (read < 0 || gate < read), `/ops/${f} asks who it is before reading`);
  }
}

/* ---- the restore drill's reading ------------------------------------------ */
{
  const { restoreCheck } = await import("./lib/restoreCheck.mjs");
  const all = (await db.query(`select id from neogen_orders`)).rows.map((r) => r.id);
  await db.exec("begin read only");
  const good = await restoreCheck(client, { present: all[0], absent: "NG-LATER" });
  ok(good.orders.length === all.length, "the restore check reads every order, without writing");
  ok(good.problems.length === 0, `a whole copy passes the restore check: ${good.problems}`);
  const wrong = await restoreCheck(client, { present: "NG-LATER", absent: all[0] });
  ok(wrong.problems.length === 2, "a missing order, or one from after the moment, fails it");
  await db.exec("rollback");
}

/* ---- report --------------------------------------------------------------- */

await db.close();
if (failures.length) {
  console.error(`\noperations check FAILED — ${failures.length} problem(s)\n`);
  for (const f of failures) console.error(`  ${f}`);
  console.error("");
  process.exit(1);
}
console.log(
  `operations check passed — ${passed} assertions: fulfilment, lots, shipments, cancellations, ` +
    `refunds, disputes, attention, inventory (memory + Postgres), notifications, rate limits, CSP, migrations, sales`,
);
