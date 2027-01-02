/**
 * CHECKOUT INVARIANTS.
 *
 * The properties a shop must not get wrong, tested against the REAL modules —
 * the same validators the server action calls, the same pricing function that
 * decides what is charged, the same state machine a webhook drives. Not
 * copies. `scripts/lib/register-ts.mjs` lets plain Node import the project's
 * TypeScript, which is what makes that possible.
 *
 * WHAT IS DELIBERATELY NEGATIVE-TESTED, because these are the failures that
 * cost money rather than the ones that show up in a screenshot:
 *
 *   a client asserting its own price          → ignored, disclosed
 *   an invalid or withdrawn variant           → dropped, disclosed
 *   an out-of-range quantity                  → clamped
 *   a duplicated provider event               → applied once
 *   an out-of-order provider event            → refused
 *   a paid order receiving anything earlier   → still paid
 *   an unapproved acknowledgement             → not recordable
 *   an unapproved policy                      → not publishable
 *   an empty bag                              → no order
 *
 *   npm run check:checkout
 */
import { readdirSync, readFileSync } from "node:fs";

import {
  CHECKOUT_STEPS,
  canEnter,
  createDraft,
  firstIncomplete,
  isMxPhone,
  isMxPostalCode,
  isMxState,
  isEmail,
  markAttempted,
  methodsFor,
  missingAcknowledgements,
  normaliseAddress,
  normaliseContact,
  placementBlock,
  progression,
  routeForAddress,
  select,
  snapshotMatches,
  spent,
  stateForPostalCode,
  stepComplete,
  touch,
  validateAddress,
  validateContact,
  validateDetails,
  withRecipient,
  withSnapshot,
  MX_STATES,
} from "../src/domain/checkout/index.ts";
import {
  cityFits,
  coloniaAfter,
  placeIn,
  postalRegion,
  sameName,
} from "../src/domain/checkout/postal.ts";
import { priceLines, reprice, fingerprint } from "../src/domain/checkout/pricing.ts";
import { memoryDraftStore, __resetDraftStore } from "../src/domain/checkout/adapters/memory.ts";
import { answerAttempt, applyPaymentEvent, beginAttempt } from "../src/domain/order/events.ts";
import { createOrder, quote, transition } from "../src/domain/order/index.ts";
import { orderIdFor, originOf, placeOnce } from "../src/domain/order/place.ts";
import { mutate } from "../src/domain/order/repository.ts";
import { memoryOrderRepository, __resetOrderStore } from "../src/domain/order/adapters/memory.ts";
import {
  accept,
  acceptAt,
  acknowledgements,
  acknowledgementsAt,
  lookupAcknowledgements,
  isPublishable,
  publicAcknowledgements,
  requiredAcknowledgements,
} from "../src/domain/acknowledgements/index.ts";
import {
  isApproved,
  draftsVisible,
  missingFacts,
  policies,
  policyText,
  publicPolicies,
  publicPolicyBySlug,
} from "../src/content/policies.ts";
import { forbiddenTermIn } from "../src/content/lifecycle.ts";
import { DOCUMENTS, INTERNAL_ONLY_TYPES } from "../src/content/documents.ts";
import { resolveEvidence } from "../src/domain/quality/index.ts";
import { publishedProducts } from "../src/data/catalog/index.ts";
import { PRICES } from "../src/data/commerce/prices.ts";
import { ORDER_LIMITS } from "../src/data/commerce/limits.ts";
import { siteConfig } from "../src/config/site.ts";
import { checkoutSegments } from "../src/config/routes.ts";
import { paymentAvailable } from "../src/payments/index.ts";

const failures = [];
const fail = (what, detail) => failures.push(`${what}: ${detail}`);
const eq = (actual, expected, what) => {
  if (actual !== expected)
    fail(what, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
};
const ok = (condition, what, detail = "false") => {
  if (!condition) fail(what, detail);
};
/* `eq` is strict equality — fine for scalars, useless for the list assertions
   below. This is the deep form, and it is separate so the cheap check stays
   cheap and nobody accidentally deep-compares two drafts. */
const deepEq = (actual, expected, what) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected))
    fail(what, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
};

/* A real, priced variant to build fixtures from — taken from the registry so
   the tests cannot drift from the catalogue. */
const priced = publishedProducts
  .flatMap((p) => p.variants.map((v) => ({ product: p, variant: v })))
  .filter(({ variant }) => PRICES[variant.id]);
if (priced.length < 2) fail("fixture", "need at least two priced variants in the registry");
const A = priced[0];
const B = priced.find(({ product }) => product.slug !== A.product.slug) ?? priced[1];
const priceA = PRICES[A.variant.id].amount;

const ADDRESS = {
  recipient: "Ana Ruiz",
  street: "Av. Chapultepec",
  numeroExterior: "480",
  numeroInterior: "3B",
  colonia: "Americana",
  postalCode: "44160",
  city: "Guadalajara",
  state: "JAL",
  country: "MX",
  notes: null,
};
const CONTACT = { email: "Ana@Example.MX", name: "Ana Ruiz", phone: "33 2065 5447" };

/* ---- field validation -------------------------------------------------- */

ok(isEmail("a@b.mx"), "minimal email accepted");
ok(!isEmail("a@b"), "email needs a dot in the domain");
ok(!isEmail("a b@c.mx"), "email rejects whitespace");
ok(!isEmail("a@@b.mx"), "email rejects two at-signs");
ok(!isEmail("@b.mx"), "email needs a local part");
ok(!isEmail("a@.mx"), "email rejects a leading dot in the domain");

ok(isMxPhone("3320655447"), "ten national digits accepted");
ok(isMxPhone("+52 33 2065 5447"), "twelve digits with country code accepted");
ok(!isMxPhone("123456789"), "nine digits rejected");
ok(!isMxPhone("0320655447"), "a leading zero is rejected");
ok(!isMxPhone("13320655447"), "eleven digits rejected");

ok(isMxPostalCode("44160"), "five-digit CP accepted");
ok(!isMxPostalCode("4416"), "four-digit CP rejected");
ok(!isMxPostalCode("441601"), "six-digit CP rejected");
ok(isMxState("JAL"), "a real state code is accepted");
ok(!isMxState("Jalisco"), "a state NAME is not a state code");
ok(!isMxState(""), "an empty state is rejected");

eq(validateContact(CONTACT).length, 0, "a complete contact validates");
eq(validateContact({}).length, 3, "an empty contact reports three fields");
eq(validateAddress(ADDRESS).length, 0, "a complete address validates");
ok(
  validateAddress({ ...ADDRESS, colonia: "" }).some((i) => i.field === "colonia"),
  "a missing colonia is reported",
);
ok(
  validateAddress({ ...ADDRESS, country: "US" }).some((i) => i.code === "country_unsupported"),
  "a non-MX country is REJECTED, not silently rewritten",
);
ok(
  validateAddress({ ...ADDRESS, street: "x".repeat(200) }).some((i) => i.code === "too_long"),
  "an overlong street is rejected rather than truncated",
);

/* Normalisation: canonical storage, without losing what was meant. */
eq(normaliseContact(CONTACT).email, "ana@example.mx", "email is lowercased");
eq(normaliseContact(CONTACT).phone, "523320655447", "phone is stored with the country code");
eq(
  normaliseContact({ ...CONTACT, phone: "+52 33 2065 5447" }).phone,
  "523320655447",
  "an already-prefixed phone is not double-prefixed",
);
eq(
  normaliseAddress({ ...ADDRESS, numeroInterior: "  " }).numeroInterior,
  null,
  "a blank interior number becomes null",
);
eq(normaliseAddress(ADDRESS).country, "MX", "country is forced to MX");

/* ---- server-authoritative pricing -------------------------------------- */

const one = await priceLines([{ variantId: A.variant.id, quantity: 2 }]);
eq(one.snapshot.lines.length, 1, "a valid variant prices");
eq(one.snapshot.lines[0].unitPrice.amount, priceA, "the unit price comes from the registry");
eq(one.snapshot.subtotal.amount, priceA * 2, "the subtotal is unit × quantity");

/*
 * THE CORE SECURITY PROPERTY. A client claiming a price of 1 peso is ignored
 * entirely: the registry price is charged, and the discrepancy is DISCLOSED
 * rather than swallowed.
 */
const lied = await priceLines([{ variantId: A.variant.id, quantity: 1, claimedUnitPrice: 1 }]);
eq(lied.snapshot.lines[0].unitPrice.amount, priceA, "a client-claimed price NEVER sets the amount");
eq(lied.snapshot.subtotal.amount, priceA, "a client-claimed price never reaches the subtotal");
ok(
  lied.adjustments.some((a) => a.kind === "repriced" && a.now.amount === priceA),
  "a price mismatch is disclosed as `repriced`",
);

/* No stock is not a refusal (owner, 2027-01-01): the line stays, marked. */
{
  const asked = [];
  const shelf = (units) => async (ids, quantities) => {
    asked.push(quantities);
    return new Map(ids.map((id) => [id, quantities.get(id) > units ? "made-to-order" : null]));
  };
  const line = { variantId: A.variant.id, quantity: 2 };
  const late = await priceLines([line], undefined, shelf(1));
  eq(late.snapshot.lines[0].madeToOrder, true, "two units with one on the shelf: made to order");
  eq(late.snapshot.subtotal.amount, priceA * 2, "at the same price");
  eq(late.adjustments.length, 0, "a first look is not a change");
  await priceLines([{ ...line, quantity: 500 }], undefined, shelf(1));
  eq(asked.at(-1).get(A.variant.id), 99, "the shelf is asked for the quantity that will be sold");
  const normal = await priceLines([line], undefined, shelf(2));
  ok(!("madeToOrder" in normal.snapshot.lines[0]), "exactly enough: nothing is said");
  ok(
    normal.snapshot.fingerprint !== late.snapshot.fingerprint,
    "the fingerprint sees the difference, so placing an order stops to show it",
  );
  const emptied = await reprice(normal.snapshot, shelf(0));
  eq(emptied.adjustments[0]?.kind, "now_made_to_order", "a shelf that empties is disclosed");
  const filled = await reprice(late.snapshot, shelf(9));
  eq(filled.adjustments[0]?.kind, "now_in_stock", "and so is one that fills");

  const chosen = (amount) => ({
    ...createDraft("wait"),
    delivery: {
      methodId: "quoted",
      route: "national",
      estimateDays: 1,
      price: { amount, currency: "MXN" },
    },
  });
  const dropped = withSnapshot(chosen(270), late.snapshot, []);
  eq(
    [dropped.delivery, dropped.deliveryNotice].join(),
    ",unavailable",
    "paid priority is dropped from an order that waits, and the customer is told",
  );
  ok(withSnapshot(chosen(0), late.snapshot, []).delivery !== null, "included shipping stays");
  ok(withSnapshot(chosen(270), normal.snapshot, []).delivery !== null, "priority stays from stock");
}

/* B4: a variant the owner withdrew is removed at checkout. */
{
  const soldOut = async (ids) => new Map(ids.map((id) => [id, "unavailable"]));
  const out = await priceLines([{ variantId: A.variant.id, quantity: 1 }], undefined, soldOut);
  eq(out.snapshot.lines.length, 0, "a withdrawn variant cannot be bought");
  ok(
    out.adjustments.some((a) => a.kind === "removed_unavailable"),
    "and the customer is told it was removed",
  );
  const again = await reprice(one.snapshot, soldOut);
  eq(again.snapshot.lines.length, 0, "a bag repriced after the withdrawal loses the line");
}

/* An honest claim produces no noise. */
const honest = await priceLines([
  { variantId: A.variant.id, quantity: 1, claimedUnitPrice: priceA },
]);
eq(honest.adjustments.length, 0, "a matching claimed price produces no adjustment");

/* Unknown, forged and empty variant ids. */
for (const bad of ["not-a-variant", "../../etc/passwd", "reta-99999mg", ""]) {
  const result = await priceLines([{ variantId: bad, quantity: 1 }]);
  eq(result.snapshot.lines.length, 0, `an invalid variant id is dropped (${bad || "empty"})`);
}
const unknown = await priceLines([{ variantId: "definitely-not-real", quantity: 1 }]);
ok(
  unknown.adjustments.some((a) => a.kind === "removed_unknown"),
  "a dropped unknown variant is disclosed",
);

/* Quantities: clamped, never trusted. */
const huge = await priceLines([{ variantId: A.variant.id, quantity: 100000 }]);
eq(
  huge.snapshot.lines[0].quantity,
  ORDER_LIMITS.max,
  "an excessive quantity is clamped to the maximum",
);
ok(
  huge.adjustments.some((a) => a.kind === "quantity_clamped"),
  "a clamped quantity is disclosed",
);
const negative = await priceLines([{ variantId: A.variant.id, quantity: -5 }]);
eq(
  negative.snapshot.lines[0].quantity,
  ORDER_LIMITS.min,
  "a negative quantity is clamped to the minimum",
);
const nan = await priceLines([{ variantId: A.variant.id, quantity: Number.NaN }]);
eq(nan.snapshot.lines[0].quantity, ORDER_LIMITS.min, "NaN is clamped to the minimum");

/* Duplicate ids are merged BEFORE clamping, so a split line cannot exceed the cap. */
const split = await priceLines([
  { variantId: A.variant.id, quantity: 80 },
  { variantId: A.variant.id, quantity: 80 },
]);
eq(split.snapshot.lines.length, 1, "duplicate variant ids merge into one line");
eq(
  split.snapshot.lines[0].quantity,
  ORDER_LIMITS.max,
  "a split quantity cannot escape the per-line cap",
);

/* Fingerprints: order-independent, sensitive to every priced fact. */
const twoLines = await priceLines([
  { variantId: A.variant.id, quantity: 1 },
  { variantId: B.variant.id, quantity: 1 },
]);
const reversed = await priceLines([
  { variantId: B.variant.id, quantity: 1 },
  { variantId: A.variant.id, quantity: 1 },
]);
eq(
  twoLines.snapshot.fingerprint,
  reversed.snapshot.fingerprint,
  "a fingerprint is order-independent",
);
ok(
  fingerprint(one.snapshot.lines) !== fingerprint(twoLines.snapshot.lines),
  "a fingerprint changes with the lines",
);
const requoted = await reprice(twoLines.snapshot);
eq(
  requoted.snapshot.fingerprint,
  twoLines.snapshot.fingerprint,
  "repricing an unchanged snapshot is stable",
);

/* ---- delivery ----------------------------------------------------------- */

eq(routeForAddress(ADDRESS), "priority", "Guadalajara is the priority route");
eq(
  routeForAddress({ city: "GUADALAJARA", state: "JAL" }),
  "priority",
  "matching is case-insensitive",
);
eq(
  routeForAddress({ city: "Mérida", state: "YUC" }),
  "national",
  "elsewhere is the national route",
);
eq(
  routeForAddress({ city: "Zapopan", state: "JAL" }),
  "priority",
  "the priority state widens to its metro area",
);

const [included, ...others] = methodsFor(ADDRESS);
eq(others.length, 0, "one service without a carrier's quote");
eq(included.price.amount, 0, "shipping is included: the customer pays nothing");
eq(included.tier, "standard", "and it is the standard service");
eq(included.handling, null, "cold chain is undetermined, never claimed as standard");
eq(
  included.estimateDays,
  siteConfig.fulfilment.estimateDays.priority,
  "the estimate comes from config",
);

/* ---- quoting ------------------------------------------------------------ */

eq(quote([], select(included)), null, "an empty order cannot be quoted");
eq(quote(one.snapshot.lines, null), null, "no delivery selection means no total");
eq(
  quote(one.snapshot.lines, { ...select(included), price: null }),
  null,
  "an unpriced method means no total — never a guess",
);
const quoted = quote(one.snapshot.lines, select(included));
eq(quoted.subtotal.amount, priceA * 2, "the quoted subtotal matches the lines");
eq(quoted.shipping.amount, 0, "included shipping is zero, not null");
eq(quoted.total.amount, priceA * 2, "the total is subtotal plus shipping");

/* ---- draft progression -------------------------------------------------- */

let draft = createDraft("test-draft");
eq(firstIncomplete(draft), "details", "a new draft starts at the details");
ok(canEnter(draft, "details"), "the details are always enterable");
ok(!canEnter(draft, "review"), "review is not enterable from an empty draft");

draft = withSnapshot(draft, twoLines.snapshot, twoLines.adjustments);
draft = touch(draft, { contact: CONTACT });
ok(!stepComplete(draft, "details"), "who, without where, does not complete the details");
ok(!canEnter(draft, "review"), "and the review stays closed");

draft = touch(draft, { address: ADDRESS });
ok(stepComplete(draft, "details"), "who and where complete the details");
eq(firstIncomplete(draft), "review", "a customer whose details are known lands on the review");
ok(draft.delivery === null, "…where the included delivery is settled, not asked");

/* Clearing a field UN-completes its step — completeness is derived. */
const cleared = touch(draft, { contact: { ...CONTACT, email: "" } });
ok(!stepComplete(cleared, "details"), "clearing a field un-completes the step");
ok(!canEnter(cleared, "review"), "and closes the steps after it");

/* ONE FORM: who receives it is asked only when it is somebody else. */
{
  const noRecipient = { ...ADDRESS, recipient: "" };
  const all = { ...CONTACT, ...noRecipient };
  eq(validateDetails(all).length, 0, "no recipient written is not a mistake");
  eq(
    withRecipient(noRecipient, CONTACT.name).recipient,
    CONTACT.name,
    "…it is the buyer who receives",
  );
  eq(
    withRecipient({ ...noRecipient, recipient: "Otra Persona" }, CONTACT.name).recipient,
    "Otra Persona",
    "a recipient who was named is kept",
  );
  deepEq(
    validateDetails({}).map((i) => i.field),
    [
      "email",
      "name",
      "phone",
      "postalCode",
      "state",
      "city",
      "colonia",
      "street",
      "numeroExterior",
    ],
    "what is missing is listed in the order the form asks it",
  );
}

/* THE POSTAL CODE PROPOSES THE STATE, and only ever a real one. */
{
  for (const [cp, state] of [
    ["01000", "CMX"],
    ["16999", "CMX"],
    ["20000", "AGU"],
    ["34000", "DUR"],
    ["44100", "JAL"],
    ["45019", "JAL"],
    ["57000", "MEX"],
    ["64000", "NLE"],
    ["97000", "YUC"],
    ["99999", "ZAC"],
  ]) {
    eq(stateForPostalCode(cp), state, `${cp} is in ${state}`);
  }
  for (const cp of ["", "4410", "00001", "17000", "18500", "19000", "441000", "abcde"]) {
    eq(stateForPostalCode(cp), null, `"${cp}" proposes nothing`);
  }
  const proposed = new Set();
  for (let n = 0; n < 100; n += 1) {
    const state = stateForPostalCode(`${String(n).padStart(2, "0")}500`);
    if (state) proposed.add(state);
  }
  eq(proposed.size, MX_STATES.length, "every state can be proposed");
  ok(
    [...proposed].every((code) => isMxState(code)),
    "and only states on the list",
  );
}

/* ---- municipality and colonia ------------------------------------------- */

/* The list as it is published: whole, and agreeing with the state. */
const regionFile = (start) =>
  JSON.parse(readFileSync(new URL(`../public/postal/${start}.json`, import.meta.url), "utf8"));
{
  const files = readdirSync(new URL("../public/postal", import.meta.url));
  let codes = 0;
  const wrong = [];
  for (const file of files) {
    const start = file.replace(".json", "");
    for (const [cp, row] of Object.entries(regionFile(start))) {
      codes += 1;
      const [city, town, ...colonias] = row;
      const names = [city, ...colonias];
      if (
        !isMxPostalCode(cp) ||
        postalRegion(cp) !== start ||
        typeof town !== "string" ||
        colonias.length === 0 ||
        new Set(colonias).size !== colonias.length ||
        names.some((name) => !name || name !== name.trim() || name.length > 120 || name === "*")
      )
        wrong.push(cp);
    }
  }
  eq(wrong.join(), "", "every postal code on the list can be used in the form");
  ok(codes > 30_000, `the list is whole (${codes} postal codes)`);
  for (let n = 0; n < 100; n += 1) {
    const start = String(n).padStart(2, "0");
    eq(
      files.includes(`${start}.json`),
      postalRegion(start) !== null,
      `region ${start} has its file`,
    );
  }
}
{
  eq(postalRegion("4"), null, "one digit asks for nothing");
  eq(postalRegion("44"), "44", "two digits are enough to ask");
  const one = placeIn(regionFile("44"), "44100");
  eq(one.city, "Guadalajara", "44100 is in Guadalajara");
  eq(one.colonias.length, 1, "and has one colonia");
  ok(placeIn(regionFile("45"), "45019").colonias.length > 1, "45019 has several");
  eq(placeIn(regionFile("44"), "44999"), null, "a code that is not on the list has no place");
  eq(placeIn(regionFile("44"), "toString"), null, "and neither has a word");

  const cancun = placeIn(regionFile("77"), "77500");
  eq(cancun.city, "Benito Juárez", "the municipality is what is proposed");
  for (const said of ["Cancún", "cancun", "benito juarez", "", "Cancún, Quintana Roo"])
    ok(cityFits(said, cancun), `"${said}" is where 77500 is`);
  ok(!cityFits("Mérida", cancun), "and Mérida is not");
  const roma = placeIn(regionFile("06"), "06700");
  for (const said of ["CDMX", "Ciudad de México", "Cuauhtémoc", "Roma Norte"])
    ok(cityFits(said, roma), `"${said}" is where 06700 is`);
  ok(!cityFits("Zapopan", roma), "and Zapopan is not");
  ok(sameName("San Ángel", "san angel") && !sameName("", ""), "a name is its letters");
}
{
  const written = { value: "Mi colonia", list: null, writing: true };
  const empty = { value: "", list: null, writing: true };
  const place = (colonias) => ({ type: "place", colonias });
  const same = (a, b, what) => eq(JSON.stringify(a), JSON.stringify(b), what);
  const several = ["Centro", "San Ángel"];
  same(
    coloniaAfter(empty, place(["Centro"])),
    { value: "Centro", list: ["Centro"], writing: false },
    "a single colonia is proposed",
  );
  const open = coloniaAfter(empty, place(several));
  same(open, { value: "", list: several, writing: false }, "several are asked, never guessed");
  eq(coloniaAfter(written, place(several)).value, "Mi colonia", "what was written stays");
  eq(coloniaAfter(written, place(several)).writing, true, "and can still be written");
  same(
    coloniaAfter({ ...written, value: "san angel" }, place(several)),
    { value: "San Ángel", list: several, writing: false },
    "one that is on the list is recognised in it",
  );
  const chosen = coloniaAfter(open, { type: "set", value: "Centro" });
  eq(coloniaAfter(chosen, place(["Otra", "Más"])).value, "", "a choice belongs to its postal code");
  for (const state of [written, chosen]) {
    const after = coloniaAfter(state, place(null));
    same(
      after,
      { value: state.value, list: null, writing: true },
      "with no answer nothing is lost",
    );
  }
  const other = coloniaAfter(open, { type: "write" });
  same(other, { value: "", list: several, writing: true }, "what is not on the list is written");
  same(coloniaAfter(other, { type: "choose" }), open, "and the list can be taken again");
}
{
  /* The list's licence asks for credit: a link to it, one to the licence, and
     that it was changed (CC BY 4.0). */
  const form = readFileSync(
    new URL("../src/app/[locale]/checkout/datos/page.tsx", import.meta.url),
    "utf8",
  );
  for (const link of ["https://www.geonames.org", "https://creativecommons.org/licenses/by/4.0/"])
    ok(form.includes(link), `the form links to ${link}`);
  for (const locale of ["es", "en"]) {
    const words = readFileSync(
      new URL(`../src/i18n/dictionaries/${locale}.ts`, import.meta.url),
      "utf8",
    );
    ok(
      /source:\s*"[^"]*\{source\}, adap[^"]*\{license\}/.test(words),
      `and says it was adapted, in ${locale}`,
    );
  }
}

/* Shipping does not depend on the subtotal, so the choice outlives a change. */
const bigEnough = await priceLines([{ variantId: A.variant.id, quantity: ORDER_LIMITS.max }]);
let quotable = withSnapshot(draft, bigEnough.snapshot, []);
const method = methodsFor(ADDRESS)[0];
quotable = touch(quotable, { delivery: select(method) });
ok(quotable.delivery !== null, "a delivery selection is stored");
const resnapped = withSnapshot(quotable, one.snapshot, []);
eq(resnapped.delivery, quotable.delivery, "a changed subtotal keeps the delivery selection");

/* ---- placement gates ---------------------------------------------------- */

eq(placementBlock(createDraft("x")), "empty", "an empty draft cannot place an order");
eq(
  placementBlock(withSnapshot(createDraft("x"), one.snapshot, [])),
  "contact_incomplete",
  "no contact blocks placement",
);
eq(
  placementBlock(touch(withSnapshot(createDraft("x"), one.snapshot, []), { contact: CONTACT })),
  "shipping_incomplete",
  "no address blocks placement",
);
const noDelivery = touch(
  touch(withSnapshot(createDraft("x"), one.snapshot, []), { contact: CONTACT }),
  { address: ADDRESS },
);
eq(placementBlock(noDelivery), "delivery_missing", "no delivery selection blocks placement");
eq(
  placementBlock(
    touch(noDelivery, { delivery: { ...select(methodsFor(ADDRESS)[0]), price: null } }),
  ),
  "delivery_unquotable",
  "a delivery without a price blocks placement",
);

/* A fully valid, quotable draft passes every gate. */
let ready = withSnapshot(createDraft("ready"), bigEnough.snapshot, []);
ready = touch(ready, { contact: CONTACT, address: ADDRESS });
ready = touch(ready, { delivery: select(methodsFor(ADDRESS)[0]) });
ready = markAttempted(ready, "payment");

/*
 * THE REQUIRED DECLARATIONS BLOCK PLACEMENT: a draft that is complete in every
 * other respect still cannot become an order until the Terms and the
 * research-use condition are both accepted. The order of these assertions is
 * the proof — blocked, half accepted and still blocked, accepted, then clear.
 */
eq(
  placementBlock(ready),
  "acknowledgements_missing",
  "a complete draft is still blocked until the declarations are accepted",
);
deepEq(
  missingAcknowledgements(ready).map((id) => id.split("@")[0]),
  ["terms", "research-use"],
  "and it is the Terms and the research-use declaration that are missing",
);
for (const only of ["terms", "research-use"]) {
  eq(
    placementBlock(touch(ready, { acknowledged: accept([only]) })),
    "acknowledgements_missing",
    `accepting only \`${only}\` is not enough to order`,
  );
}

/* Accepting them the way the server action does — through `accept`, never by
   trusting the posted ids. */
ready = touch(ready, { acknowledged: accept(["terms", "research-use"]) });
eq(
  placementBlock(ready),
  null,
  "a complete quotable draft with both declarations can place an order",
);
eq(missingAcknowledgements(ready).length, 0, "nothing is outstanding once they are accepted");

/* ---- order creation ----------------------------------------------------- */

const order = createOrder(ready, normaliseContact(CONTACT), normaliseAddress(ADDRESS), "es");
ok(order !== null, "a ready draft creates an order");
eq(order.state, "created", "a new order starts in `created`, never `paid`");
eq(
  order.fulfilment.state,
  "unfulfilled",
  "fulfilment starts `unfulfilled` — an unpaid order is not in the queue",
);
eq(order.schema, 2, "a new order is written at the current schema");
eq(order.shipments.length, 0, "no shipment exists before one is recorded");
ok(order.access && order.access.nonce.length >= 20, "the order carries a random access nonce");
eq(order.provider, null, "no provider until one is attempted");
eq(order.providerRef, null, "no provider reference until one is issued");
eq(order.attempts.length, 0, "no attempts on a fresh order");
eq(order.events.length, 1, "creation is recorded as one event");
eq(order.route, "priority", "the route is resolved from the address");
eq(order.lines.length, bigEnough.snapshot.lines.length, "the order carries the snapshot's lines");
eq(order.totals.total.amount, bigEnough.snapshot.subtotal.amount, "the total matches the quote");

/* Line snapshots are COPIES: mutating the order cannot reach the draft. */
order.lines[0].unitPrice.amount = 1;
ok(
  ready.snapshot.lines[0].unitPrice.amount !== 1,
  "order lines are copies, not shared references to the draft",
);

/* An unquotable or empty draft creates nothing. */
eq(
  createOrder(createDraft("x"), normaliseContact(CONTACT), normaliseAddress(ADDRESS), "es"),
  null,
  "no order from an empty draft",
);
eq(
  createOrder(noDelivery, normaliseContact(CONTACT), normaliseAddress(ADDRESS), "es"),
  null,
  "no order without a delivery selection",
);

/* ---- one checkout, one order -------------------------------------------- */

{
  __resetOrderStore();
  const from = { ...ready, id: "a-checkout", createdAt: "2027-01-02T10:00:00.000Z" };
  const build =
    (draft, address = ADDRESS) =>
    (id) =>
      createOrder(
        draft,
        normaliseContact(CONTACT),
        normaliseAddress(address),
        "es",
        undefined,
        () => id,
      );
  const stored = async () =>
    (await memoryOrderRepository.list({ view: "all", now: new Date().toISOString() })).orders;

  /* Five presses at the same instant. */
  const presses = await Promise.all(
    Array.from({ length: 5 }, () => placeOnce(memoryOrderRepository, from, build(from))),
  );
  eq(new Set(presses.map((p) => p.order.id)).size, 1, "five presses together are one order");
  eq(presses.filter((p) => !p.repeated).length, 1, "…written once");
  eq((await stored()).length, 1, "…and stored once");

  /* The answer was lost, and the press repeated later. */
  const again = await placeOnce(memoryOrderRepository, from, build(from));
  eq(again.order.id, presses[0].order.id, "a repeated press finds its order");
  ok(again.repeated, "…and says it was already there");

  /* Going back to change the address is another order, never the old one. */
  const moved = await placeOnce(
    memoryOrderRepository,
    from,
    build(from, { ...ADDRESS, street: "Otra Calle" }),
  );
  ok(moved.order.id !== again.order.id, "a changed order is not answered with the old one");
  eq(moved.order.shipping.street, "Otra Calle", "…and carries the change");

  /* Somebody else's order on the same number is never handed over. */
  const mine = { ...from, id: "mine" };
  await memoryOrderRepository.create({
    ...build(from)(orderIdFor(mine)),
    origin: originOf({ ...from, id: "theirs" }),
  });
  const safe = await placeOnce(memoryOrderRepository, mine, build(from));
  ok(safe.order.id !== orderIdFor(mine), "a taken number is left alone");
  eq(safe.order.origin, originOf(mine), "…and the next one is used");

  ok(/^NG-[0-9A-Z]+-[0-9A-Z]{3}$/.test(orderIdFor(from)), "the number reads like every other");
  ok(!JSON.stringify(again.order).includes(from.id), "the checkout's id is not on the order");
  eq(
    await placeOnce(memoryOrderRepository, from, () => null),
    null,
    "nothing to order, nothing written",
  );

  /* What is left of the draft can say it was ordered, and nothing about whom. */
  const left = spent(
    touch(ready, { contact: CONTACT, address: ADDRESS, shippingQuote: null }),
    again.order.id,
  );
  eq(left.orderId, again.order.id, "the spent draft knows its order");
  eq(left.id, ready.id, "…under the same id");
  ok(
    ![CONTACT.email, CONTACT.name, CONTACT.phone, ADDRESS.street].some((v) =>
      JSON.stringify(left).includes(v),
    ),
    "…and holds no name, email, phone or address",
  );
  eq(placementBlock(left), "already_placed", "…and cannot be ordered again");
  __resetOrderStore();
}

/* ---- payment events: idempotency, ordering, non-regression -------------- */

const base = createOrder(ready, normaliseContact(CONTACT), normaliseAddress(ADDRESS), "es");
const claimed = beginAttempt(base, { provider: "test", at: "2026-09-10T10:00:00.000Z" });
ok(claimed !== null, "a created order can begin a payment attempt");
eq(claimed.state, "payment_processing", "a claimed attempt holds the order in processing");
eq(
  beginAttempt(claimed, { provider: "test", at: "x" }),
  null,
  "a second attempt cannot start while one is open",
);
const withRef = answerAttempt(claimed, {
  at: "2026-09-10T10:00:01.000Z",
  outcome: "answered",
  providerRef: "pay_1",
});
eq(withRef.attempts.length, 1, "an attempt is recorded");
eq(withRef.attempts[0].outcome, "answered", "the attempt records the provider's answer");
eq(withRef.providerRef, "pay_1", "the provider reference is stored");

const event = (state, id = "evt_1", ref = "pay_1") => ({
  providerEventId: id,
  provider: "test",
  providerRef: ref,
  state,
  receivedAt: "2026-09-10T10:01:00.000Z",
});

const pending = applyPaymentEvent(withRef, event("pending_payment"));
eq(pending.outcome, "applied", "a legal transition applies");
eq(pending.order.state, "pending_payment", "the state moves");

/* IDEMPOTENCY: the same provider event id, again. */
const replay = applyPaymentEvent(pending.order, event("pending_payment"));
eq(replay.outcome, "duplicate", "a redelivered event is a duplicate");
eq(replay.order.events.length, pending.order.events.length, "a duplicate writes no new audit row");

/* A DIFFERENT event id asserting the SAME state is a no-op, not an error. */
const same = applyPaymentEvent(pending.order, event("pending_payment", "evt_2"));
eq(same.outcome, "noop", "a new event for the current state is a no-op");
eq(same.order.state, "pending_payment", "and does not change the state");

/* A MISROUTED event — right shape, wrong payment. */
const misrouted = applyPaymentEvent(pending.order, event("paid", "evt_3", "pay_OTHER"));
eq(misrouted.outcome, "mismatched_ref", "an event for another payment is refused");
eq(misrouted.order.state, "pending_payment", "and cannot move the order");

const paid = applyPaymentEvent(pending.order, event("paid", "evt_4"));
eq(paid.outcome, "applied", "payment applies from pending");
eq(paid.order.state, "paid", "the order is paid");

/*
 * NON-REGRESSION — the property that matters most. Every earlier state,
 * redelivered against a paid order, must be refused.
 */
for (const earlier of ["created", "pending_payment", "payment_processing", "payment_failed"]) {
  const late = applyPaymentEvent(paid.order, event(earlier, `evt_late_${earlier}`));
  eq(late.outcome, "rejected", `a late \`${earlier}\` event is rejected against a paid order`);
  eq(late.order.state, "paid", `a late \`${earlier}\` event leaves the order paid`);
  ok(
    late.order.events.at(-1).note === "illegal_transition",
    `a rejected \`${earlier}\` event is recorded with its reason`,
  );
}

/* Cancellation is also refused once paid — only a refund follows. */
eq(
  applyPaymentEvent(paid.order, event("cancelled", "evt_x")).outcome,
  "rejected",
  "a paid order cannot be cancelled",
);
eq(
  applyPaymentEvent(paid.order, event("refunded", "evt_y")).outcome,
  "applied",
  "a paid order can be refunded",
);

/* `transition` refuses the same moves — the table is the single authority. */
eq(transition(paid.order, "pending_payment"), null, "a direct transition cannot un-pay an order");
eq(transition(base, "paid"), null, "an order cannot jump straight to paid");

/* ---- persistence boundary ---------------------------------------------- */

__resetOrderStore();
const repo = memoryOrderRepository;
const created = await repo.create(base);
ok(created.ok, "an order persists");
eq(created.order.version, 1, "a persisted order starts at version 1");
eq((await repo.create(base)).ok, false, "the same id cannot be created twice");

const loaded = await repo.get(base.id);
ok(loaded !== null, "a persisted order can be read back");
loaded.state = "cancelled";
eq(
  (await repo.get(base.id)).state,
  "created",
  "a returned order is a copy — mutating it does not persist",
);

const saved = await repo.save({ ...created.order, status: "in_review" });
ok(saved.ok, "a save with the current version succeeds");
eq(saved.order.version, 2, "the version increments");
eq(
  (await repo.save({ ...created.order, status: "preparing" })).reason,
  "version_conflict",
  "a stale write is refused",
);
eq(
  (await repo.save({ ...base, id: "NG-NOPE-000" })).reason,
  "not_found",
  "saving an unknown order is refused",
);

/* `mutate` re-decides against fresh state rather than replaying a stale one. */
const mutated = await mutate(repo, base.id, (current) => ({ ...current, status: "shipped" }));
ok(mutated.ok && mutated.changed, "mutate persists a change");
eq((await repo.get(base.id)).status, "shipped", "the change is durable");
const noChange = await mutate(repo, base.id, () => null);
ok(noChange.ok && !noChange.changed, "returning null from mutate writes nothing");
eq((await repo.get(base.id)).version, 3, "and does not bump the version");

/* Provider-event deduplication is GLOBAL, so a misrouted redelivery is caught. */
const withEvent = await repo.save({
  ...(await repo.get(base.id)),
  events: [
    ...(await repo.get(base.id)).events,
    {
      seq: 2,
      at: "2026-09-10T10:00:00.000Z",
      kind: "payment_event_applied",
      providerEventId: "evt_global",
      from: "created",
      to: "pending_payment",
      note: null,
    },
  ],
});
ok(withEvent.ok, "an order carrying a provider event persists");
eq(
  await repo.hasProviderEvent("evt_global"),
  true,
  "a recorded provider event id is globally known",
);
eq(await repo.hasProviderEvent("evt_never"), false, "an unseen provider event id is not");

/* Provider references index back to their order. */
const refOrder = await repo.create({ ...base, id: "NG-REF-001", providerRef: "pay_indexed" });
ok(refOrder.ok, "an order with a provider reference persists");
eq(
  (await repo.findByProviderRef("pay_indexed"))?.id,
  "NG-REF-001",
  "a provider reference resolves to its order",
);
eq(await repo.findByProviderRef("pay_missing"), null, "an unknown reference resolves to nothing");

/* ---- draft store ------------------------------------------------------- */

__resetDraftStore();
await memoryDraftStore.put(ready);
eq((await memoryDraftStore.get(ready.id))?.id, ready.id, "a draft round-trips");
const readBack = await memoryDraftStore.get(ready.id);
readBack.contact.email = "tampered@example.mx";
eq(
  (await memoryDraftStore.get(ready.id)).contact.email,
  CONTACT.email,
  "a returned draft is a copy",
);
await memoryDraftStore.delete(ready.id);
eq(await memoryDraftStore.get(ready.id), null, "a deleted draft is gone");

/* ---- acknowledgements -------------------------------------------------- */

deepEq(
  publicAcknowledgements().map((a) => a.id),
  ["terms", "marketing", "research-use"],
  "Production shows the approved declarations: Terms, promotions and the research-use condition",
);
deepEq(
  requiredAcknowledgements().map((a) => `${a.id}@${a.version}`),
  ["terms@2", "research-use@1"],
  "the Terms and the research-use condition are required, and their accepted versions are pinned",
);
eq(
  publicAcknowledgements().find((a) => a.id === "research-use").kind,
  "condition-of-sale",
  "research-use publishes as a CONDITION OF SALE — a statement about the buyer, not consent to a document",
);

/*
 * THE TERMS. Required at purchase and before a lookup, on every deployment now
 * that the document is approved (2027-01-01).
 */
deepEq(
  requiredAcknowledgements(true).map((a) => a.id),
  ["terms", "research-use"],
  "with drafts visible, a purchase requires the Terms and the research-use condition",
);
deepEq(
  lookupAcknowledgements(true).map((a) => a.id),
  ["terms"],
  "with drafts visible, opening an order requires the Terms",
);
deepEq(
  [
    acknowledgementsAt("details", true).map((a) => `${a.id}:${a.required}`),
    acknowledgementsAt("review", true).map((a) => a.id),
  ],
  [["marketing:false"], ["terms", "research-use"]],
  "promotions are asked beside the contact details, as an option; review asks the two required ones",
);
deepEq(
  acknowledgementsAt("details", false).map((a) => `${a.id}:${a.required}`),
  ["marketing:false"],
  "Production asks about promotions as an option, beside an approved notice",
);

/* The promotions consent survives review, can be taken
   back at contact, never stands in for a required box, and review cannot add it. */
const wasEnv = process.env.VERCEL_ENV;
process.env.VERCEL_ENV = "preview";
const promos = acceptAt("details", ["marketing", "research-use"], []);
deepEq(
  promos.map((a) => a.id),
  ["marketing"],
  "contact records only its own declaration",
);
deepEq(
  acceptAt("review", ["terms", "research-use"], promos).map((a) => a.id),
  ["marketing", "terms", "research-use"],
  "review keeps what contact recorded",
);
deepEq(
  acceptAt("review", ["marketing", "terms", "research-use"], []).map((a) => a.id),
  ["terms", "research-use"],
  "review cannot record a promotions consent it did not ask for",
);
eq(acceptAt("details", [], promos).length, 0, "unticking the box at contact withdraws it");
deepEq(
  missingAcknowledgements(touch(ready, { acknowledged: promos })).map((id) => id.split("@")[0]),
  ["terms", "research-use"],
  "accepting promotions accepts nothing else",
);
eq(
  acceptAt("review", [], [{ ...promos[0], version: "old" }]).length,
  0,
  "a consent to an earlier wording is not carried over",
);
if (wasEnv === undefined) delete process.env.VERCEL_ENV;
else process.env.VERCEL_ENV = wasEnv;
deepEq(
  lookupAcknowledgements(false).map((a) => a.id),
  ["terms"],
  "in Production, opening an order requires the Terms",
);
eq(draftsVisible({ VERCEL_ENV: "preview", NODE_ENV: "production" }), true, "Preview shows drafts");
eq(draftsVisible({ NODE_ENV: "development" }), true, "`next dev` shows drafts");
for (const env of [
  { VERCEL_ENV: "production", NODE_ENV: "production" },
  { VERCEL_ENV: "production", NODE_ENV: "development" },
  { NODE_ENV: "production" },
  {},
]) {
  eq(draftsVisible(env), false, `drafts never show with ${JSON.stringify(env)}`);
}

/*
 * THE WORDING MUST EXIST IN EVERY LOCALE.
 *
 * A published, required declaration with no copy would render as a checkbox
 * with no statement on it — and the review step drops such an item, which
 * would leave the customer with a disabled button and nothing to tick. Caught
 * here rather than survived at runtime.
 */
for (const locale of ["es", "en"]) {
  const source = readFileSync(`src/i18n/dictionaries/${locale}.ts`, "utf8");
  for (const ack of publicAcknowledgements(true)) {
    ok(
      new RegExp(`"?${ack.id}"?:\\s*\n?\\s*"[^"]{40,}"`).test(source),
      `the ${locale} dictionary carries the wording for \`${ack.id}\``,
    );
  }
}

/* Only declared ids are recorded, whatever is posted. */
deepEq(
  accept(acknowledgements.map((a) => a.id)).map((a) => a.id),
  ["terms", "marketing", "research-use"],
  "posting every id records the published ones",
);
eq(accept(["quality", "made-up-id"]).length, 0, "an unknown id records nothing");
eq(accept(["research-use"])[0].version, "1", "what is recorded is the id AND the version");
for (const ack of acknowledgements) {
  if (ack.kind === "agreement") {
    ok(ack.policy !== null, `\`${ack.id}\` is an agreement and names its document`);
    ok(
      !isPublishable({ ...ack, status: "owner-review" }),
      `\`${ack.id}\` cannot publish with unapproved wording`,
    );
    ok(
      !isPublishable({ ...ack, policy: "quality" }),
      `\`${ack.id}\` cannot publish while its document is unapproved`,
    );
  }
  if (ack.policy) {
    const policy = policies.find((p) => p.id === ack.policy);
    ok(policy !== undefined, `\`${ack.id}\` points at a declared policy`);
    eq(isPublishable(ack), isApproved(policy), `\`${ack.id}\` is published with its document`);
  }
}

/*
 * NEGATIVE CONTROLS — the gate has to reject what it exists to reject.
 * A condition of sale that points at an unapproved document is NOT exempt,
 * and neither kind publishes without approved status.
 */
ok(
  !isPublishable({
    id: "fixture",
    kind: "condition-of-sale",
    version: "1",
    required: true,
    policy: "quality",
    status: "approved",
  }),
  "a condition of sale naming an unapproved policy is still unpublishable",
);
ok(
  !isPublishable({
    id: "fixture",
    kind: "condition-of-sale",
    version: "1",
    required: true,
    policy: null,
    status: "owner-review",
  }),
  "an unapproved condition of sale is unpublishable",
);
ok(
  !isPublishable({
    id: "fixture",
    kind: "agreement",
    version: "1",
    required: true,
    policy: null,
    status: "approved",
  }),
  "an agreement with no document behind it is unpublishable",
);

/* ---- policies ---------------------------------------------------------- */

ok(policies.length === 7, "all seven policy slots are declared");
const WRITTEN = ["terms", "privacy", "shipping", "returns"];
deepEq(
  publicPolicies(false).map((p) => p.id),
  WRITTEN,
  "Production publishes the four approved texts and nothing else",
);
for (const policy of policies) {
  const written = WRITTEN.includes(policy.id);
  eq(isApproved(policy), written, `\`${policy.id}\` is approved only if it was written`);
  eq(
    publicPolicyBySlug(policy.slug)?.id,
    written ? policy.id : undefined,
    `\`${policy.slug}\` resolves publicly only once approved`,
  );
  ok(
    !isApproved({ ...policy, status: "owner-review" }) &&
      !isApproved({ ...policy, approvedOn: null }),
    `\`${policy.id}\` is not published without both an approval and its date`,
  );
  if (!WRITTEN.includes(policy.id)) eq(policy.body, null, `\`${policy.id}\` has no text yet`);
}
deepEq(
  publicPolicies(true).map((p) => p.id),
  WRITTEN,
  "with drafts visible, only the written texts can be read",
);

/* THE TEXTS THEMSELVES. */
const OWNER_FACTS = ["sellerAddress", "returnsTerms", "venue"];
for (const policy of policies.filter((p) => WRITTEN.includes(p.id))) {
  const { id, body } = policy;
  eq(body.es.length, body.en.length, `${id}: both languages have the same sections`);
  body.es.forEach((section, i) =>
    eq(
      section.paragraphs.length,
      body.en[i].paragraphs.length,
      `${id}: section ${i + 1} has the same paragraphs in both languages`,
    ),
  );
  ok(
    missingFacts(policy).every((key) => OWNER_FACTS.includes(key)),
    `${id}: the only blanks are the facts the owner has to supply`,
  );
  if (missingFacts(policy).length > 0) {
    ok(
      !isApproved({ ...policy, status: "approved", approvedOn: "2026-12-31" }),
      `${id}: a text with a blank in it cannot be approved, whatever its status says`,
    );
  }
  for (const locale of ["es", "en"]) {
    const text = policyText(policy, locale, () => "")
      .flatMap((s) => [s.heading, ...s.paragraphs])
      .join(" ");
    ok(!/[{}]/.test(text), `the ${locale} ${id} text leaves no raw token`);
    eq(forbiddenTermIn(text), null, `the ${locale} ${id} text carries no forbidden vocabulary`);
    if (id === "terms") ok(/\b18\b/.test(text), `the ${locale} Terms state the 18+ rule`);
  }
}
/* Slugs are unique, or two policies would share a URL. */
eq(new Set(policies.map((p) => p.slug)).size, policies.length, "policy slugs are unique");

/* ---- documents: keyed on product identity (resolver tested in check:quality) */

eq(DOCUMENTS.length, 0, "no document is declared for any product");
/* THE RE-KEY ITSELF: every product can be resolved, not just the three worlds. */
for (const product of publishedProducts) {
  const evidence = resolveEvidence(product);
  ok(
    evidence.presentations.length === product.variants.length,
    `evidence lists every presentation of \`${product.slug}\``,
  );
  ok(!evidence.hasEvidence, `\`${product.slug}\` resolves no evidence while nothing is declared`);
}
ok(
  publishedProducts.filter((p) => p.world === null).length > 50,
  "most products have no world — which is why documents may not be keyed by one",
);
ok(INTERNAL_ONLY_TYPES.has("supplier-documentation"), "supplier documentation is internal-only");

/* ---- routes ------------------------------------------------------------ */

eq(new Set(Object.values(checkoutSegments)).size, 4, "every step has a distinct URL segment");
for (const [step, segment] of Object.entries(checkoutSegments)) {
  ok(/^[a-z]+$/.test(segment), `\`${step}\` has a clean URL segment (${segment})`);
}
eq(progression(ready, "review").filter((s) => s.current).length, 1, "exactly one step is current");
eq(progression(ready, "review").length, 4, "three steps and the confirmation");

/* ---- payment availability --------------------------------------------- */

/*
 * With no processor credentials in the environment — which is how the gates
 * run — payment is unavailable. The Mercado Pago gate cases themselves are in
 * `check:commerce`; the end-to-end payment journey is `check:payments`.
 */
if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
  eq(paymentAvailable(), false, "payment is unavailable without processor credentials");
}

/* ---- snapshot freshness ------------------------------------------------ */

ok(snapshotMatches(ready, ready.snapshot), "a snapshot matches itself");
ok(
  !snapshotMatches(ready, { ...ready.snapshot, fingerprint: "different" }),
  "a changed fingerprint is detected — this is what stops a silent reprice",
);

/* ---- the clock customers read ------------------------------------------ */

/*
 * A SERVER FORMATS IN UTC. The receipt once printed an order placed at 8:07 p. m.
 * in Mexico City as "9 de octubre a las 2:07 a. m." — six hours ahead, and a
 * different DAY from the status page beside it. So every `Intl.DateTimeFormat`
 * a customer can read must name the market's time zone, and this finds one
 * that does not. (A time zone given as a bare literal is also refused: there
 * is one, `siteConfig.market.timeZone`.)
 */
eq(siteConfig.market.timeZone, "America/Mexico_City", "the market time zone is Mexico City");
{
  const instant = new Date("2026-10-09T02:07:00Z");
  const local = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: siteConfig.market.timeZone,
  }).format(instant);
  ok(
    local.includes("8 de octubre") && /8:07/.test(local),
    `02:07 UTC is the previous evening in Mexico City (got: ${local})`,
  );

  const dirs = ["src/components/checkout", "src/app/[locale]/checkout", "src/app/[locale]/pedido"];
  const files = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory()
        ? files(`${dir}/${e.name}`)
        : /\.tsx?$/.test(e.name)
          ? [`${dir}/${e.name}`]
          : [],
    );
  for (const file of dirs.flatMap(files)) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/new Intl\.DateTimeFormat\(/g)) {
      const call = text.slice(match.index, match.index + 400).split(".format(")[0];
      ok(
        /timeZone:\s*siteConfig\.market\.timeZone/.test(call),
        `${file}: a customer-facing date is formatted without the market time zone`,
      );
    }
  }
}

/* ---- report ------------------------------------------------------------ */

if (failures.length) {
  console.error(`\ncheckout check FAILED — ${failures.length} problem(s)\n`);
  for (const f of failures) console.error(`  ${f}`);
  console.error("");
  process.exit(1);
}
console.log(
  `checkout check passed — ${CHECKOUT_STEPS.length} steps, ${policies.length} policy slots (${policies.filter(isApproved).length} approved), ` +
    `${acknowledgements.length} declarations (${publicAcknowledgements().length} publishable), ` +
    `${DOCUMENTS.length} documents declared, payment ${paymentAvailable() ? "ENABLED" : "disabled"}`,
);
