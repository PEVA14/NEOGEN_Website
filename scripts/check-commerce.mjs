/**
 * COMMERCE INVARIANTS.
 *
 * The bag and the order state machine are pure functions over data, which
 * makes them the one part of this codebase that can be checked properly
 * without a browser. These are the properties a shop must not get wrong:
 * money that does not add up, a quantity that escapes its limits, an order
 * that can be un-paid by a redelivered webhook.
 *
 *   npm run check:commerce
 */
import {
  addLine,
  clampQuantity,
  EMPTY_BAG,
  reconcile,
  removeLine,
  setQuantity,
  totals,
} from "../src/domain/bag/index.ts";
import {
  canTransition,
  isPayable,
  isSettled,
  newOrderId,
  quote,
  transition,
  TRANSITIONS,
} from "../src/domain/order/index.ts";
import { ORDER_LIMITS } from "../src/data/commerce/limits.ts";
import { giftsFor, giftUnits } from "../src/domain/gift/index.ts";
import { siteConfig } from "../src/config/site.ts";
import {
  activeProvider,
  bagEnabled,
  commerceEnabled,
  paymentAvailable,
  paymentBlockers,
} from "../src/payments/index.ts";

const failures = [];
const fail = (what, detail) => failures.push(`${what}: ${detail}`);
const eq = (actual, expected, what) => {
  if (actual !== expected) fail(what, `expected ${expected}, got ${actual}`);
};

const ok = (cond, what) => {
  if (!cond) fail(what, "expected true");
};

const mxn = (amount) => ({ amount, currency: "MXN" });
const line = (variantId, amount) => ({
  variantId,
  slug: variantId.replace(/-\d+.*$/, ""),
  name: variantId,
  presentation: "10 mg",
  unitPrice: mxn(amount),
});

/* ---- when a bag arrives ------------------------------------------------- */
{
  const { bagDelivery } = await import("../src/domain/bag/facts.ts");
  const { readAvailability, availabilityFor } = await import("../src/server/availability.ts");
  const { bagFacts } = await import("../src/server/bagFacts.ts");
  const { memoryInventoryStore } = await import("../src/domain/inventory/adapters/memory.ts");

  eq(bagDelivery([null, null]), "general", "everything on the shelf: the general time");
  eq(bagDelivery(["made-to-order"]), "made-to-order", "made to order: its own time");
  eq(bagDelivery([null, "made-to-order"]), "made-to-order", "mixed: all of it waits");
  eq(bagDelivery([null, "unchecked"]), null, "one line nobody could check: no time");
  eq(bagDelivery(["made-to-order", "unchecked"]), null, "nor beside a made-to-order one");
  eq(bagDelivery([null, undefined]), null, "nor while the answer is on its way");

  const [counted, uncounted] = ["reta-10mg", "glow-70mg"];
  const at = new Date().toISOString();
  await memoryInventoryStore.adjust({
    id: "check-commerce-count",
    variantId: counted,
    mode: "count",
    quantity: 7,
    reason: "check",
    at,
    by: "check",
  });
  const good = await readAvailability([counted, uncounted]);
  eq(good.read, true, "the shelf was read");
  eq(good.states.get(counted), null, "counted, with units");
  eq(good.states.get(uncounted), "made-to-order", "nobody has counted it");
  const facts = await bagFacts();
  eq(facts[counted].stock, null, "the bag is told it is on the shelf");
  ok(
    Object.values(facts).every((f) => Object.keys(f).sort().join() === "image,price,stock"),
    "a state, never a count",
  );

  const levels = memoryInventoryStore.levels;
  memoryInventoryStore.levels = async () => {
    throw new Error("unreachable");
  };
  try {
    const lost = await readAvailability([counted, uncounted]);
    eq(lost.read, false, "a failed read says so");
    eq(
      (await availabilityFor([counted])).get(counted) ?? null,
      null,
      "others keep the curated map",
    );
    const unknown = await bagFacts();
    eq(unknown[counted].stock, "unchecked", "the bag is not told it is on the shelf");
    eq(unknown[uncounted].stock, "unchecked", "nor that it is made to order");
    ok(unknown[counted].price > 0, "and its price stands");
  } finally {
    memoryInventoryStore.levels = levels;
  }
}

/* ---- quantity limits --------------------------------------------------- */

eq(clampQuantity(0), ORDER_LIMITS.min, "clamp below minimum");
eq(clampQuantity(-5), ORDER_LIMITS.min, "clamp negative");
eq(clampQuantity(1000), ORDER_LIMITS.max, "clamp above maximum");
eq(clampQuantity(2.6), 3, "clamp rounds");
eq(clampQuantity(Number.NaN), ORDER_LIMITS.min, "clamp NaN");

/* ---- bag arithmetic ---------------------------------------------------- */

let bag = addLine(EMPTY_BAG, line("a-5mg", 4000), 2);
eq(bag.count, 2, "count after add");
eq(bag.lines.length, 1, "one line after add");

/* Adding the same variant MERGES — two lines for one thing is a bug the
   customer would have to clean up. */
bag = addLine(bag, line("a-5mg", 4000), 3);
eq(bag.lines.length, 1, "same variant merges into one line");
eq(bag.count, 5, "merged quantity");

/* A different presentation of the same product is a different line. */
bag = addLine(bag, line("a-10mg", 5900), 1);
eq(bag.lines.length, 2, "different variant is a separate line");
eq(bag.count, 6, "count across lines");

eq(totals(bag).subtotal.amount, 4000 * 5 + 5900, "subtotal");

/* Dropping to zero removes rather than leaving an empty line. */
bag = setQuantity(bag, "a-10mg", 0);
eq(bag.lines.length, 1, "zero quantity removes the line");

bag = setQuantity(bag, "a-5mg", 1000);
eq(bag.lines[0].quantity, ORDER_LIMITS.max, "setQuantity respects the ceiling");

eq(removeLine(bag, "a-5mg").count, 0, "remove empties the bag");
eq(removeLine(bag, "nope").count, bag.count, "removing an absent line is a no-op");

/* ---- totals: shipping is always included ------------------------------- */

for (const amount of [99, 150, 1249, 250_000]) {
  const t = totals(addLine(EMPTY_BAG, line("b-5mg", amount), 1));
  eq(t.shipping.amount, 0, `shipping is included at MX$${amount}`);
  eq(t.total.amount, amount, `the total is the goods at MX$${amount}`);
}

/* ---- the free water ----------------------------------------------------- */

const units = (...lines) => giftUnits(lines.map(([slug, quantity]) => ({ slug, quantity })));
eq(units(["reta", 1]), 1, "one vial, one water");
eq(units(["reta", 3], ["glow", 2]), 5, "one water per vial, across lines");
for (const slug of siteConfig.gift.notWith) {
  eq(units([slug, 4]), 0, `${slug} comes without another water`);
}
eq(units(["reta", 2], ["bac-water", 5]), 2, "waters bought alongside do not add gifts");
eq(giftsFor([], "es").length, 0, "an empty bag has no gift line");
const [water] = giftsFor([{ slug: "reta", quantity: 2 }], "es");
eq(water.quantity, 2, "the gift line carries its count");
eq(water.variantId, "bac-water-3ml", "the gift is the 3 ml bacteriostatic water");
if ("unitPrice" in water || "lineTotal" in water) fail("a gift must carry no money", "it does");

/* ---- reconciliation ---------------------------------------------------- */

const stale = addLine(addLine(EMPTY_BAG, line("gone-5mg", 4000), 1), line("moved-5mg", 5000), 2);
const r = reconcile(stale, (id) => (id === "gone-5mg" ? null : mxn(6000)));
eq(r.removed.length, 1, "withdrawn variant is dropped");
eq(r.removed[0].variantId, "gone-5mg", "the right line is dropped");
eq(r.repriced.length, 1, "a price change is reported");
eq(r.repriced[0].was.amount, 5000, "the old price is reported");
eq(r.bag.lines[0].unitPrice.amount, 6000, "the line carries the new price");
eq(r.bag.count, 2, "quantities survive reconciliation");

/* ---- order state machine ---------------------------------------------- */

const STATES = Object.keys(TRANSITIONS);

for (const [from, tos] of Object.entries(TRANSITIONS)) {
  for (const to of tos) {
    if (!STATES.includes(to)) fail("transition to an unknown state", `${from} -> ${to}`);
    if (to === from) fail("self-transition declared", from);
  }
}

/*
 * The property that matters most: a paid order cannot be moved back into a
 * pending or processing state. Providers redeliver events routinely, and an
 * out-of-order authorisation must not un-pay an order.
 */
for (const state of ["created", "pending_payment", "payment_processing", "payment_failed"]) {
  if (canTransition("paid", state)) fail("paid must not regress", `paid -> ${state}`);
}
if (!canTransition("paid", "refunded")) fail("paid must allow a refund", "paid -> refunded");
if (!canTransition("paid", "disputed")) fail("paid must allow a dispute", "paid -> disputed");
/* A paid order cannot be cancelled — only refunded or disputed. */
if (canTransition("paid", "cancelled")) fail("paid must not be cancellable", "paid -> cancelled");
/* Money in flight blocks a new attempt: only created/payment_failed are payable. */
for (const s of STATES) {
  const payable = s === "created" || s === "payment_failed";
  if (isPayable(s) !== payable) fail("payable states are exactly created and payment_failed", s);
}

for (const terminal of ["cancelled", "refunded"]) {
  if (TRANSITIONS[terminal].length !== 0) fail("terminal state has outgoing transitions", terminal);
  if (!isSettled(terminal)) fail("terminal state is not settled", terminal);
}
if (!isSettled("paid")) fail("paid must be settled", "paid");
if (isSettled("pending_payment")) fail("pending_payment must not be settled", "pending_payment");

/* Every state is reachable from `created`, or it is dead code. */
const reachable = new Set(["created"]);
for (let i = 0; i < STATES.length; i++) {
  for (const s of [...reachable]) for (const to of TRANSITIONS[s]) reachable.add(to);
}
for (const s of STATES) if (!reachable.has(s)) fail("state unreachable from created", s);

/* ---- orders ------------------------------------------------------------ */

/*
 * ORDER CREATION MOVED TO `check:checkout`.
 *
 * An order is now built from a CHECKOUT DRAFT — a priced snapshot plus a
 * validated contact, address and delivery selection — so testing it here
 * would mean constructing a draft, which is that script's subject. What stays
 * is what belongs to commerce alone: the bag arithmetic above, the state
 * machine, and order identifiers.
 */

/*
 * `quote` refuses to total an order it cannot total. Repeated here because it
 * is the boundary between the bag and the order, and because a regression that
 * made it return a number would be a shop charging a made-up shipping cost.
 */
if (
  quote([], { methodId: "local-priority", route: "priority", estimateDays: 1, price: mxn(0) }) !==
  null
) {
  fail("an empty order must not be quotable", "got a quote");
}
const oneLine = [
  {
    variantId: "x-5mg",
    slug: "x",
    name: "X",
    presentation: "5 mg",
    unitPrice: mxn(1000),
    quantity: 2,
    lineTotal: mxn(2000),
  },
];
if (quote(oneLine, null) !== null) fail("no delivery selection means no total", "got a quote");
if (
  quote(oneLine, {
    methodId: "national-standard",
    route: "national",
    estimateDays: 7,
    price: null,
  }) !== null
) {
  fail("an unpriced delivery method must not produce a total", "got a quote");
}
eq(
  quote(oneLine, { methodId: "local-priority", route: "priority", estimateDays: 1, price: mxn(0) })
    .total.amount,
  2000,
  "a quotable order totals its lines plus shipping",
);

/* A minimal order literal, so the state machine can be driven without a draft. */
const fixture = {
  id: "NG-TEST-001",
  createdAt: "2026-09-10T00:00:00.000Z",
  updatedAt: "2026-09-10T00:00:00.000Z",
  version: 1,
  state: "created",
  status: "placed",
  lines: [],
  totals: { subtotal: mxn(0), shipping: mxn(0), total: mxn(0) },
  contact: { email: "a@b.mx", name: "N", phone: "523320655447" },
  shipping: {
    recipient: "N",
    street: "L",
    numeroExterior: "1",
    numeroInterior: null,
    colonia: "C",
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
  providerRef: null,
  provider: null,
  attempts: [],
  events: [],
};

/*
 * NOTHING BUT THE PROVIDER'S ANSWER MAKES AN ORDER PAID. The table allows
 * `created → paid` (a card can be approved in one step), so `transition` —
 * the bare, unaudited mover — refuses `paid` from every state. A "mark as
 * paid" shortcut is how money goes missing.
 */
for (const s of STATES) {
  if (transition({ ...fixture, state: s }, "paid") !== null)
    fail("transition() must never set paid", s);
}
const pending = transition(fixture, "pending_payment");
if (!pending) fail("created -> pending_payment is legal", "refused");
if (!canTransition("pending_payment", "paid")) fail("pending_payment -> paid is legal", "refused");
if (transition({ ...fixture, state: "paid" }, "payment_processing") !== null) {
  fail("a redelivered event must not un-pay a paid order", "accepted");
}
/* Every transition is recorded, so an order's history is never a guess. */
if (pending && pending.events.length !== fixture.events.length + 1) {
  fail("a transition must append an audit event", `${pending.events.length}`);
}

/* Order ids are unique and sortable by creation. */
const ids = new Set();
for (let i = 0; i < 500; i++) ids.add(newOrderId(1_700_000_000_000 + i, () => i / 500));
if (ids.size !== 500) fail("order ids collide", `${500 - ids.size} duplicates in 500`);
if (!/^NG-[0-9A-Z]+-[0-9A-Z]{3}$/.test(newOrderId())) fail("order id shape", newOrderId());

/* ---- payment gates ---------------------------------------------------- */

/*
 * THE GATES NOW THAT A PROCESSOR EXISTS.
 *
 *   No credentials in the environment  → `none` is active, payment unavailable.
 *   Mercado Pago TEST credentials       → Mercado Pago is active; payment is
 *                                         available only with the commerce flag.
 *   Mercado Pago LIVE credentials       → additionally refused without a
 *                                         DATABASE_URL: live money never runs on
 *                                         memory storage.
 *
 * The environment is set and restored around each case, so this proves the
 * gate logic rather than whatever the shell running the check happens to hold.
 */
const MP_KEYS = [
  "MERCADOPAGO_MODE",
  "MERCADOPAGO_ACCESS_TOKEN",
  "MERCADOPAGO_PUBLIC_KEY",
  "MERCADOPAGO_WEBHOOK_SECRET",
  "DATABASE_URL",
];
const savedEnv = Object.fromEntries(MP_KEYS.map((k) => [k, process.env[k]]));
const setEnv = (values) => {
  for (const k of MP_KEYS) delete process.env[k];
  Object.assign(process.env, values);
};
const TEST_ENV = {
  MERCADOPAGO_MODE: "test",
  MERCADOPAGO_ACCESS_TOKEN: "APP_USR-test-access-token",
  MERCADOPAGO_PUBLIC_KEY: "APP_USR-test-public-key",
  MERCADOPAGO_WEBHOOK_SECRET: "test-webhook-secret",
};

setEnv({});
eq(activeProvider().id, "none", "with no credentials the active provider is none");
eq(paymentAvailable(), false, "with no credentials payment is unavailable");
ok(
  paymentBlockers().includes("provider_unconfigured"),
  "the missing provider is named as a blocker",
);

setEnv({ ...TEST_ENV, MERCADOPAGO_MODE: "sandbox" });
eq(activeProvider().id, "none", "an unrecognised MERCADOPAGO_MODE configures nothing");

setEnv({ ...TEST_ENV, MERCADOPAGO_WEBHOOK_SECRET: "" });
eq(activeProvider().id, "none", "Mercado Pago without a webhook secret does not configure");

setEnv(TEST_ENV);
eq(activeProvider().id, "mercadopago", "test credentials activate Mercado Pago");
eq(activeProvider().mode(), "test", "and it reports test mode");
eq(paymentAvailable(), commerceEnabled, "test mode is available exactly when commerce is enabled");

setEnv({ ...TEST_ENV, MERCADOPAGO_MODE: "live" });
ok(
  paymentBlockers().includes("live_without_database"),
  "live credentials without a DATABASE_URL are refused",
);
eq(paymentAvailable(), false, "live mode never runs on memory storage");

setEnv({ ...TEST_ENV, MERCADOPAGO_MODE: "live", DATABASE_URL: "postgres://example/neogen" });
ok(
  !paymentBlockers().includes("live_without_database"),
  "live credentials with a database are not blocked by storage",
);

setEnv(savedEnv);
for (const [k, v] of Object.entries(savedEnv)) if (v === undefined) delete process.env[k];

if (bagEnabled() !== (process.env.NEXT_PUBLIC_COMMERCE_ENABLED === "true")) {
  fail("bagEnabled must follow the commerce flag", String(bagEnabled()));
}

/* ---- report ------------------------------------------------------------ */

if (failures.length) {
  console.error(`\ncommerce check FAILED — ${failures.length} problem(s)\n`);
  for (const f of failures) console.error(`  ${f}`);
  console.error("");
  process.exit(1);
}
console.log(
  `commerce check passed — ${STATES.length} payment states, ` +
    `shipping included, one free water per vial, ` +
    `quantities ${ORDER_LIMITS.min}-${ORDER_LIMITS.max}, payment ${paymentAvailable() ? "ENABLED" : "disabled"}`,
);
