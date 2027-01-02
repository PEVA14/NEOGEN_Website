import "server-only";

import {
  addressRefused,
  destinationKey,
  methodById,
  methodsFor,
  normaliseAddress,
  select,
  selectQuoted,
  serviceTiers,
  tierOf,
  touch,
  validateAddress,
} from "@/domain/checkout";
import { hasMadeToOrder } from "@/domain/fulfilment";
import { quoteForDraft, readyQuote, shippingQuotesEnabled } from "@/server/shipping/quote";

import { currentDraft, saveDraft } from "./session";

import type { CheckoutDraft, DeliverySelection, MxAddress, StoredQuote } from "@/domain/checkout";

/**
 * HOW AN ORDER GETS ITS DELIVERY.
 *
 * Shipping is included, so there is a right answer before anything is asked:
 * the included service. A customer only ever chooses to have it sooner, for the
 * difference. Hence two ways in, both ending in a selection frozen from the
 * quote this server kept:
 *
 *   chosenDelivery  what the details form posted, if the quote behind it is here
 *   settleDelivery  nothing posted (no JavaScript, or a customer whose details
 *                   were already known): the included service, at the review
 */

/** Nothing known yet about a changed address; never a wait. */
export async function chosenDelivery(
  draft: CheckoutDraft,
  address: MxAddress,
  posted: { method: string; priority: string },
): Promise<{
  delivery: DeliverySelection | null;
  quote: StoredQuote | null;
  /** The address cannot be served, so it is the address that must change. */
  refused: boolean;
  /** They had chosen to pay for speed, and it is no longer there to choose. */
  lost: boolean;
}> {
  const none = { delivery: null, quote: null, refused: false, lost: false };
  if (!shippingQuotesEnabled()) {
    /*
     * The method is RE-DERIVED from the address, and the posted id is only
     * matched against the result. Its price never comes from the form.
     */
    const { method: id } = posted;
    const method =
      id === "local-priority" || id === "national-standard" ? methodById(address, id) : null;
    return { ...none, delivery: method ? select(method) : null };
  }

  /*
   * QUOTED SHIPPING (D1). The posted value is a rate id and nothing else; it
   * selects only if it is in the quote this server stored, for this address,
   * still fresh. Carrier, cost and the customer's price are read from there.
   */
  const quote = await readyQuote(draft, address);
  const wanted = /^[A-Za-z0-9_-]{1,100}$/.test(posted.method) ? posted.method : null;
  const picked = wanted && quote ? selectQuoted(quote, wanted, address, Date.now()) : null;
  /* An order that waits for product is not offered the paid service. */
  const waits = hasMadeToOrder(draft.snapshot.lines);
  const delivery = picked && tierOf(picked) === "priority" && waits ? null : picked;
  return {
    delivery,
    quote,
    refused: addressRefused(quote?.error ?? null),
    lost: wanted !== null && !delivery && wanted === posted.priority,
  };
}

/**
 * The included service, for a draft whose address is known and whose delivery is
 * not. It may wait for a carrier (`QuoteWait`). The error is what stopped it.
 */
export async function settleDelivery(
  draft: CheckoutDraft,
): Promise<{ draft: CheckoutDraft; error: StoredQuote["error"] }> {
  if (draft.delivery || validateAddress(draft.address).length > 0) return { draft, error: null };
  const address = normaliseAddress(draft.address);
  const save = async (next: CheckoutDraft) => void (await saveIfUntouched(draft, next));

  if (!shippingQuotesEnabled()) {
    const settled = touch(draft, { delivery: select(methodsFor(address)[0]) });
    await save(settled);
    return { draft: settled, error: null };
  }

  const { draft: quoted, stored } = await quoteForDraft(draft, save);
  if (!stored || stored.error) return { draft: quoted, error: stored?.error ?? "provider_error" };
  const { standard } = serviceTiers(stored);
  const delivery = standard && selectQuoted(stored, standard.rateId, address, Date.now());
  if (!delivery) return { draft: quoted, error: "no_coverage" };
  const settled = touch(quoted, { delivery });
  await saveIfUntouched(quoted, settled);
  return { draft: settled, error: null };
}

/**
 * A draft is written whole, and a carrier can take ten seconds. If the customer
 * went back and sent another address meanwhile, theirs is the one that stays.
 */
async function saveIfUntouched(read: CheckoutDraft, next: CheckoutDraft): Promise<void> {
  const now = await currentDraft();
  if (!now || now.orderId) return;
  if (
    destinationKey(normaliseAddress(now.address)) !== destinationKey(normaliseAddress(read.address))
  )
    return;
  await saveDraft({ ...next, contact: now.contact, address: now.address });
}
