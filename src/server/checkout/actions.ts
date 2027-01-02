"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { routes } from "@/config/routes";
import { acceptAt } from "@/domain/acknowledgements";
import {
  firstIncomplete,
  markAttempted,
  normaliseAddress,
  normaliseContact,
  placementBlock,
  snapshotMatches,
  stateForPostalCode,
  touch,
  validateDetails,
  withRecipient,
  withSnapshot,
} from "@/domain/checkout";
import { trackServer } from "@/analytics/server";
import { priceLines, reprice } from "@/domain/checkout/pricing";
import { repriceSelection, requoteSelection, selectionCurrent } from "@/domain/checkout/shipping";
import { destinationOf } from "@/domain/checkout/validate";
import { quoteForDraft, shippingQuotesEnabled } from "@/server/shipping/quote";
import { availabilityFor } from "@/server/availability";
import { createOrder } from "@/domain/order";
import { placeOnce } from "@/domain/order/place";
import { isLocale, type Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/routing";
import { bagEnabled, paymentAvailable } from "@/payments";
import { orderRepository } from "@/server/persistence";
import { clientAddress, consume, RULES } from "@/server/security/rateLimit";

import { chosenDelivery } from "./delivery";
import { currentDraft, ensureDraft, finishDraft, rememberOrder, saveDraft } from "./session";

import type { RequestedLine } from "@/domain/checkout/pricing";
import type { CheckoutDraft, CheckoutStepId } from "@/domain/checkout";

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
  /* Already ordered: the same press again, or a form left open in another tab.
     The order is what there is to go to, and this browser is the one that made it. */
  if (draft.orderId) {
    await rememberOrder(draft.orderId);
    redirect(localizePath(routes.orderPayment(draft.orderId), locale));
  }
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

  const next = await saveDraft(withSnapshot(draft, snapshot, adjustments));
  trackServer({
    name: "checkout_started",
    items: snapshot.lines.map((l) => ({
      sku: l.variantId,
      quantity: l.quantity,
      price: l.unitPrice.amount,
    })),
    value: snapshot.subtotal.amount,
  });
  /* Whoever is already known goes straight to the review. */
  redirect(stepPath(target, firstIncomplete(next)));
}

/* ------------------------------------------------------------------- steps */

/** The declarations ticked in a form (`Acknowledgements`). */
function ticked(form: FormData): readonly string[] {
  return form.getAll("acknowledge").filter((v): v is string => typeof v === "string");
}

/**
 * 01 TUS DATOS — who they are, where it goes and how, in one submission.
 *
 * Raw values are stored whether they validate or not, so a customer who mistypes
 * an email does not lose the address they got right. The form re-derives its
 * errors from these values on render — there is no stored error list to go stale.
 *
 * It never waits for a carrier. A delivery that is not known yet is settled at
 * the review, which shows that it is being prepared.
 */
export async function submitDetails(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);

  const contact = {
    email: field(form, "email"),
    name: field(form, "name"),
    phone: field(form, "phone"),
  };
  const address = withRecipient(
    {
      recipient: field(form, "recipient"),
      street: field(form, "street"),
      numeroExterior: field(form, "numeroExterior"),
      numeroInterior: field(form, "numeroInterior"),
      colonia: field(form, "colonia"),
      postalCode: field(form, "postalCode"),
      city: field(form, "city"),
      /* Left empty, it is where the postal code is. */
      state: field(form, "state") || (stateForPostalCode(field(form, "postalCode")) ?? ""),
      /* Locked. The form has no country control; this is stated rather than
         read, so a posted country cannot change the destination. */
      country: "MX",
      notes: field(form, "notes"),
    },
    contact.name,
  );
  const destination = destinationOf(address);
  const chosen =
    destination &&
    (await chosenDelivery(draft, normaliseAddress(destination), {
      method: field(form, "method"),
      priority: field(form, "priority"),
    }));
  await saveDraft(
    markAttempted(
      touch(draft, {
        contact,
        address,
        /* The promotions box. Optional, so it never stops the step. */
        acknowledged: acceptAt("details", ticked(form), draft.acknowledged),
        /* Kept with the rest when something else has to be corrected. */
        delivery: chosen?.delivery ?? null,
        shippingQuote: chosen?.quote ?? draft.shippingQuote ?? null,
        deliveryNotice: chosen?.lost ? "unavailable" : null,
        prefilled: false,
      }),
      "details",
    ),
  );

  /* No anchor in either: a redirect that only changes the anchor does not render
     the page again, and the form would come back empty. */
  if (validateDetails({ ...contact, ...address }).length > 0 || chosen?.refused) {
    redirect(stepPath(locale, "details"));
  }
  trackServer({ name: "checkout_progressed", step: "details" });
  redirect(stepPath(locale, "review"));
}

/** Ask the provider again for this address — the review's retry. */
export async function refreshShippingQuote(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);
  await quoteForDraft(draft, async (d) => void (await saveDraft(d)), { force: true });
  redirect(stepPath(locale, "review"));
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
 *            notice; gone → back to review too, which settles on the included
 *            service and says that the faster one is no longer there.
 *
 * Returns the draft to place, or redirects.
 */
async function currentDelivery(locale: Locale, draft: CheckoutDraft): Promise<CheckoutDraft> {
  if (!shippingQuotesEnabled()) return draft;
  const selection = draft.delivery;
  if (!selection?.quote) {
    /* A route selection made before quoting was switched on is not a rate. */
    await saveDraft(touch(draft, { delivery: null }));
    redirect(stepPath(locale, "review"));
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
    redirect(stepPath(locale, "review"));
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
 * 02 REVIEW → register the order, then pay it.
 *
 * The one action that creates a durable record, and the only place a price is
 * finally committed. The order of operations below is the whole safety
 * argument, so it is worth reading as a sequence rather than as steps:
 *
 *   1. REFUSE A SECOND ORDER from the same draft (`requireDraft`). Reloading a
 *      POST is the most common way a shop charges twice.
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
 *   6. CREATE ONCE (`placeOnce`): two presses that arrive together write the same
 *      order number, so one is stored and both end at it. Then send the customer to pay THAT order. Nothing
 *      is charged here: the charge happens on the payment step, against the
 *      order's frozen total, with a token from the provider's own fields.
 */
export async function placeOrder(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const draft = await requireDraft(locale);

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

  const placed = await placeOnce(orderRepository(), withAcks, (id) =>
    createOrder(
      withAcks,
      normaliseContact(withAcks.contact),
      normaliseAddress(withAcks.address),
      locale,
      undefined,
      () => id,
    ),
  );
  /* Unreachable given `placementBlock`, but a null here must never become a
     thrown error on a customer's screen. */
  if (!placed) redirect(stepPath(locale, "review"));

  await rememberOrder(placed.order.id);
  await finishDraft(withAcks, placed.order.id);
  if (!placed.repeated) trackServer({ name: "checkout_progressed", step: "review" });

  /*
   * The bag is NOT cleared here. Until the provider confirms a payment the
   * customer may still decline and walk away, and their bag should be where
   * they left it. The confirmation page clears it once money is in flight.
   *
   * The order-placed messages are not sent here either — they go when the
   * provider first confirms payment (`server/payments.ts`).
   */
  redirect(localizePath(routes.orderPayment(placed.order.id), locale));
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
    case "shipping_incomplete":
      return stepPath(locale, "details");
    /* The review settles a missing delivery by itself. */
    case "delivery_missing":
    case "delivery_unquotable":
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
