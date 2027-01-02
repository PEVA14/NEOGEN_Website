"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { routes } from "@/config/routes";
import { acceptAt } from "@/domain/acknowledgements";
import {
  markAttempted,
  methodById,
  normaliseAddress,
  normaliseContact,
  placementBlock,
  select,
  snapshotMatches,
  touch,
  validateAddress,
  validateContact,
  withSnapshot,
} from "@/domain/checkout";
import { trackServer } from "@/analytics/server";
import { priceLines, reprice } from "@/domain/checkout/pricing";
import {
  repriceSelection,
  requoteSelection,
  selectionCurrent,
  selectQuoted,
  tierOf,
} from "@/domain/checkout/shipping";
import { quoteForDraft, shippingQuotesEnabled } from "@/server/shipping/quote";
import { availabilityFor } from "@/server/availability";
import { hasMadeToOrder } from "@/domain/fulfilment";
import { createOrder } from "@/domain/order";
import { isLocale, type Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/routing";
import { bagEnabled, paymentAvailable } from "@/payments";
import { orderRepository } from "@/server/persistence";
import { clientAddress, consume, RULES } from "@/server/security/rateLimit";

import { clearDraft, currentDraft, ensureDraft, rememberOrder, saveDraft } from "./session";

import type { RequestedLine } from "@/domain/checkout/pricing";
import type { CheckoutDraft, CheckoutStepId, MxAddress } from "@/domain/checkout";

/**
 * CHECKOUT SERVER ACTIONS — every state change in the purchase, in one file.
 *
 * WHY ACTIONS AND NOT API ROUTES. Each step is a plain `<form action={...}>`.
 * With no JavaScript the browser posts the form and Next runs the action, so
 * the checkout is operable before hydration and after a failed bundle load —
 * on a transactional surface that is worth more than any interaction polish.
 *
 * THE RULE EVERY ACTION FOLLOWS: nothing that arrives is trusted. Form bodies
 * and action arguments are attacker-controlled — a Server Action is a public
 * HTTP endpoint whose arguments happen to be typed on the client, and the
 * types are erased by the time they reach here. So every value is re-read,
 * re-validated and re-priced against the registry, and the TypeScript
 * signature is documentation rather than a guard.
 */

/**
 * Locale travels in a hidden field.
 *
 * It has to come from somewhere: an action has no route params, and the
 * redirect it performs must land on the locale the customer is reading. A
 * missing or unknown value falls back to the default rather than throwing —
 * a bad locale is not worth losing a filled-in address over.
 */
function localeOf(form: FormData): Locale {
  const value = form.get("locale");
  return typeof value === "string" && isLocale(value) ? value : "es";
}

function stepPath(locale: Locale, step: CheckoutStepId): string {
  return localizePath(routes.checkoutStep(step), locale);
}

/**
 * Load the draft or leave.
 *
 * A missing draft means an expired session or a direct hit on an action URL.
 * Either way there is nothing to edit, and the bag is where the customer can
 * start again — so this redirects rather than creating a draft, which would
 * silently manufacture an empty checkout.
 */
async function requireDraft(locale: Locale): Promise<CheckoutDraft> {
  const draft = await currentDraft();
  if (!draft) redirect(localizePath(routes.cart, locale));
  return draft;
}

/** Read a string field, defensively. FormData values can be Files. */
function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

/* ------------------------------------------------------------------ entry */

/**
 * ENTER CHECKOUT — the client's bag becomes server state here, once.
 *
 * The ONLY thing the browser is allowed to assert is the list below: variant
 * ids, quantities, and the unit price it displayed. The first two are
 * re-resolved against the registry; the third is used only to notice that a
 * price has moved and tell the customer, never to charge. See
 * `domain/checkout/pricing.ts` — that distinction is the security boundary of
 * the whole flow.
 */
export async function beginCheckout(
  requested: readonly RequestedLine[],
  locale: string,
): Promise<void> {
  const target: Locale = isLocale(locale) ? locale : "es";

  /*
   * The commerce flag, checked server-side. The bag page also disables its
   * button, but a disabled button is a suggestion — this is the enforcement,
   * and without it a hand-made POST could open a checkout on a deployment
   * where purchasing is switched off.
   */
  if (!bagEnabled()) redirect(localizePath(routes.cart, target));

  /* Shape-check every entry rather than trusting the array's declared type. */
  const clean: RequestedLine[] = (Array.isArray(requested) ? requested : [])
    .slice(0, 100)
    .filter((line): line is RequestedLine => Boolean(line) && typeof line === "object")
    .map((line) => ({
      variantId: typeof line.variantId === "string" ? line.variantId.slice(0, 80) : "",
      quantity: Number(line.quantity),
      claimedUnitPrice:
        typeof line.claimedUnitPrice === "number" ? line.claimedUnitPrice : undefined,
    }))
    .filter((line) => line.variantId.length > 0);

  const draft = await ensureDraft();
  const { snapshot, adjustments } = await priceLines(clean, undefined, availabilityFor);

  /* Nothing survived repricing — every line was unknown, unpriced or
     withdrawn. Back to the bag, which reconciles and explains. */
  if (snapshot.lines.length === 0) redirect(localizePath(routes.cart, target));

  await saveDraft(withSnapshot(draft, snapshot, adjustments));
  trackServer({
    name: "checkout_started",
    items: snapshot.lines.map((l) => ({
      sku: l.variantId,
      quantity: l.quantity,
      price: l.unitPrice.amount,
    })),
    value: snapshot.subtotal.amount,
  });
  redirect(stepPath(target, "contact"));
}

/* ------------------------------------------------------------------- steps */

/** The declarations ticked in a form (`Acknowledgements`). */
function ticked(form: FormData): readonly string[] {
  return form.getAll("acknowledge").filter((v): v is string => typeof v === "string");
}

/** 01 CONTACT. */
export async function submitContact(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);

  const contact = {
    email: field(form, "email"),
    name: field(form, "name"),
    phone: field(form, "phone"),
  };

  /*
   * Raw values are stored whether they validate or not, so a customer who
   * mistypes an email does not lose the name and phone they got right. The
   * step re-derives its errors from these values on render — there is no
   * stored error list to go stale.
   */
  /* The promotions box. Optional, so it never stops the step. */
  const acknowledged = acceptAt("contact", ticked(form), draft.acknowledged);
  const attempted = markAttempted(touch(draft, { contact, acknowledged }), "contact");
  await saveDraft(attempted);

  if (validateContact(contact).length > 0) redirect(stepPath(locale, "contact"));
  trackServer({ name: "checkout_progressed", step: "contact" });
  redirect(stepPath(locale, "shipping"));
}

/** 02 SHIPPING. */
export async function submitShipping(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);

  const address: Partial<MxAddress> = {
    recipient: field(form, "recipient"),
    street: field(form, "street"),
    numeroExterior: field(form, "numeroExterior"),
    numeroInterior: field(form, "numeroInterior"),
    colonia: field(form, "colonia"),
    postalCode: field(form, "postalCode"),
    city: field(form, "city"),
    state: field(form, "state"),
    /* Locked. The form has no country control; this is stated rather than
       read, so a posted country cannot change the destination. */
    country: "MX",
    notes: field(form, "notes"),
  };

  /*
   * A changed address can invalidate the delivery selection — a move from
   * Guadalajara to Mérida changes the route and the estimate. Clearing it
   * makes the customer re-choose instead of shipping under a stale method.
   */
  const next = markAttempted(touch(draft, { address, delivery: null }), "shipping");
  await saveDraft(next);

  if (validateAddress(address).length > 0) redirect(stepPath(locale, "shipping"));
  trackServer({ name: "checkout_progressed", step: "shipping" });
  redirect(stepPath(locale, "delivery"));
}

/** 03 DELIVERY. */
export async function submitDelivery(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);

  if (validateAddress(draft.address).length > 0) redirect(stepPath(locale, "shipping"));
  const address = normaliseAddress(draft.address);

  /*
   * QUOTED SHIPPING (D1). The posted value is a rate id and nothing else; it
   * selects only if it is in the quote this server stored on the draft, for
   * this address, still fresh. Carrier, cost and the customer's price are
   * read from that copy — never from the form.
   */
  if (shippingQuotesEnabled()) {
    const rateId = field(form, "method").slice(0, 100);
    const picked = /^[A-Za-z0-9_-]{1,100}$/.test(rateId)
      ? selectQuoted(draft.shippingQuote, rateId, address, Date.now())
      : null;
    /* An order that waits for product is not offered the paid service. */
    const selection =
      picked && tierOf(picked) === "priority" && hasMadeToOrder(draft.snapshot.lines)
        ? null
        : picked;
    const quoted = markAttempted(
      touch(draft, { delivery: selection, deliveryNotice: null }),
      "delivery",
    );
    await saveDraft(quoted);
    if (!selection) redirect(stepPath(locale, "delivery"));
    trackServer({ name: "checkout_progressed", step: "delivery" });
    redirect(stepPath(locale, "review"));
  }

  /*
   * The method is RE-DERIVED from the address, and the posted id is only
   * matched against the result. Its price never comes from the
   * form: a posted `price=0` would otherwise buy priority shipping for nothing.
   */
  const id = field(form, "method");
  const method =
    id === "local-priority" || id === "national-standard" ? methodById(address, id) : null;

  const next = markAttempted(
    touch(draft, { delivery: method ? select(method) : null }),
    "delivery",
  );
  await saveDraft(next);

  if (!method) redirect(stepPath(locale, "delivery"));
  trackServer({ name: "checkout_progressed", step: "delivery" });
  redirect(stepPath(locale, "review"));
}

/** Ask the provider again for this address — the delivery step's retry. */
export async function refreshShippingQuote(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);
  await quoteForDraft(draft, async (d) => void (await saveDraft(d)), { force: true });
  redirect(stepPath(locale, "delivery"));
}

/**
 * A QUOTED SELECTION AT PLACEMENT (D1). Still for this address, still fresh,
 * still priced by the rule — or it is fixed here, and the customer is shown why
 * before anything is created:
 *
 *   reprice  the selection was made under an earlier rule: the price is
 *            recomputed from the frozen cost and the review shown again.
 *   stale    the quote aged out: the provider is asked again for the SAME
 *            service (standard or priority). Same price → it continues
 *            silently on the fresh rate; a new price → back to review with a
 *            notice; gone → back to delivery with a notice.
 *
 * Returns the draft to place, or redirects.
 */
async function currentDelivery(locale: Locale, draft: CheckoutDraft): Promise<CheckoutDraft> {
  if (!shippingQuotesEnabled()) return draft;
  const selection = draft.delivery;
  if (!selection?.quote) {
    /* A route selection made before quoting was switched on is not a rate. */
    await saveDraft(touch(draft, { delivery: null }));
    redirect(stepPath(locale, "delivery"));
  }
  const address = normaliseAddress(draft.address);
  const now = Date.now();
  const status = selectionCurrent(selection, address, now);
  if (status === "ok") return draft;

  if (status === "reprice") {
    await saveDraft(
      touch(draft, { delivery: repriceSelection(selection), deliveryNotice: "repriced" }),
    );
    redirect(stepPath(locale, "review"));
  }

  const { draft: requoted, stored } = await quoteForDraft(
    draft,
    async (d) => void (await saveDraft(d)),
    { force: true, now },
  );
  const fresh = stored ? requoteSelection(selection, stored, address, now) : null;
  if (!fresh) {
    await saveDraft(touch(requoted, { delivery: null, deliveryNotice: "unavailable" }));
    redirect(stepPath(locale, "delivery"));
  }
  if (fresh.price?.amount !== selection.price?.amount) {
    await saveDraft(touch(requoted, { delivery: fresh, deliveryNotice: "repriced" }));
    redirect(stepPath(locale, "review"));
  }
  const next = touch(requoted, { delivery: fresh, deliveryNotice: null });
  await saveDraft(next);
  return next;
}

/**
 * 04 REVIEW → register the order, then pay it.
 *
 * The one action that creates a durable record, and the only place a price is
 * finally committed. The order of operations below is the whole safety
 * argument, so it is worth reading as a sequence rather than as steps:
 *
 *   1. REFUSE A SECOND ORDER from the same draft. Reloading a POST is the
 *      most common way a shop charges twice.
 *   2. REPRICE and compare fingerprints. A price that moved between the
 *      review screen being read and this button being pressed stops the flow
 *      and shows the customer what changed. It never charges the new number.
 *   3. RE-CHECK EVERY GATE via `placementBlock`, and send the customer to the
 *      step that is actually blocking rather than failing generically.
 *   4. FILTER ACKNOWLEDGEMENTS through `acceptAt()`, which drops any id that is
 *      not currently publishable — so a posted consent to an unapproved
 *      declaration is discarded rather than recorded.
 *   5. REFUSE WITHOUT A PROCESSOR. An order is only registered when it can
 *      be paid; the unpaid-order path existed only while no processor was
 *      integrated. Then REFUSE A LOOP: ten orders an hour per address.
 *   6. CREATE and PERSIST, then send the customer to pay THAT order. Nothing
 *      is charged here: the charge happens on the payment step, against the
 *      order's frozen total, with a token from the provider's own fields.
 */
export async function placeOrder(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);

  if (draft.orderId) redirect(localizePath(routes.orderConfirmation(draft.orderId), locale));

  const fresh = await reprice(draft.snapshot, availabilityFor);
  if (!snapshotMatches(draft, fresh.snapshot)) {
    /* Store the new prices and the disclosure, then send them back to read
       it. The order is NOT created. */
    await saveDraft(withSnapshot(draft, fresh.snapshot, fresh.adjustments));
    redirect(stepPath(locale, "review"));
  }

  const delivered = await currentDelivery(locale, draft);
  const withAcks = touch(delivered, {
    acknowledged: acceptAt("review", ticked(form), delivered.acknowledged),
  });

  const block = placementBlock(withAcks);
  if (block) {
    /*
     * MARK THE ATTEMPT. The review screen shows its declaration notice only
     * after one: a customer arriving for the first time has not failed to
     * accept anything yet, and opening the screen with a red "required
     * declarations are missing" is an accusation rather than an instruction.
     * After a real attempt it is exactly the right message.
     */
    await saveDraft(markAttempted(withAcks, "review"));
    redirect(blockedStep(locale, block));
  }

  if (!paymentAvailable()) {
    await saveDraft(withAcks);
    redirect(stepPath(locale, "review"));
  }

  /* Ten orders an hour per address (`RULES.placeOrder`): every order is a row
     and a pending payment, so a script placing them in a loop is refused
     here, before anything is written. The draft is kept as it is. */
  if (!(await consume(RULES.placeOrder, [clientAddress(await headers())]))) {
    await saveDraft(withAcks);
    redirect(`${stepPath(locale, "review")}?limite=1`);
  }

  const order = createOrder(
    withAcks,
    normaliseContact(withAcks.contact),
    normaliseAddress(withAcks.address),
    locale,
  );
  /* Unreachable given `placementBlock`, but a null here must never become a
     thrown error on a customer's screen. */
  if (!order) redirect(stepPath(locale, "review"));

  const created = await orderRepository().create(order);
  if (!created.ok) redirect(stepPath(locale, "review"));

  /* Mark the draft spent BEFORE clearing it, so a race that re-reads the
     draft finds the order id rather than an orderable basket. */
  await saveDraft(touch(withAcks, { orderId: created.order.id }));
  await rememberOrder(created.order.id);
  await clearDraft();
  trackServer({ name: "checkout_progressed", step: "review" });

  /*
   * The bag is NOT cleared here. Until the provider confirms a payment the
   * customer may still decline and walk away, and their bag should be where
   * they left it. The confirmation page clears it once money is in flight.
   *
   * The order-placed messages are not sent here either — they go when the
   * provider first confirms payment (`server/payments.ts`).
   */
  redirect(localizePath(routes.orderPayment(created.order.id), locale));
}

/** Send a blocked customer to the step that can unblock them. */
function blockedStep(
  locale: Locale,
  block: NonNullable<ReturnType<typeof placementBlock>>,
): string {
  switch (block) {
    case "empty":
      return localizePath(routes.cart, locale);
    case "contact_incomplete":
      return stepPath(locale, "contact");
    case "shipping_incomplete":
      return stepPath(locale, "shipping");
    case "delivery_missing":
    case "delivery_unquotable":
      return stepPath(locale, "delivery");
    case "acknowledgements_missing":
    case "already_placed":
      return stepPath(locale, "review");
  }
}

/**
 * Re-check the bag against the registry from a checkout step.
 *
 * Used by the review screen's "refresh" affordance and after an adjustment is
 * shown, so a customer can clear a stale-price warning without leaving.
 */
export async function refreshSnapshot(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);
  const fresh = await reprice(draft.snapshot, availabilityFor);
  await saveDraft(withSnapshot(draft, fresh.snapshot, fresh.adjustments));
  redirect(stepPath(locale, "review"));
}
