import "server-only";

import { headers } from "next/headers";

import { destinationKey, quoteUsable } from "@/domain/checkout/shipping";
import { createDraft, normaliseAddress, touch, validateAddress } from "@/domain/checkout";
import { signal } from "@/server/observe";
import { draftStore } from "@/server/persistence";
import { clientAddress, consume, RULES, type RateRule } from "@/server/security/rateLimit";
import { activeShippingProvider } from "@/shipping";
import { destinationFor } from "@/shipping/adapters/skydropx";

import type { CheckoutDraft, MxAddress, StoredQuote } from "@/domain/checkout";

/**
 * SHIPPING QUOTES FOR A CHECKOUT — the server's side of D1.
 *
 * The quote is fetched here, on the server, for the draft's own address, and
 * kept ON THE DRAFT (server-side storage, never a cookie or a form field).
 * A customer then chooses a rate by its id and `selectQuoted` checks that id
 * against this copy; no carrier, cost or price ever comes from the browser.
 *
 * Asked again only when the address changed, the quote is older than
 * `QUOTE_FRESH_MS`, or the customer presses "quote again". A failed quote is
 * remembered for a moment so a reload does not hammer the provider, and every
 * request counts against `RULES.shippingQuote` per address.
 *
 * ASKED EARLY. A quote takes several seconds, so the details form asks for it as
 * soon as the postal code, state, city and colonia are in (`quoteEarly`), while
 * the customer writes the rest, and shows the answer in place. The review then
 * finds it ready, or waits only for what is left of it (`earlyQuote`).
 *
 * Returns null when no shipping provider is configured: checkout then keeps
 * its included-shipping behaviour, unchanged.
 */
const FAILED_RETRY_MS = 60 * 1000;

export function shippingQuotesEnabled(): boolean {
  return activeShippingProvider().isConfigured();
}

export async function quoteForDraft(
  draft: CheckoutDraft,
  save: (draft: CheckoutDraft) => Promise<void>,
  options: { force?: boolean; now?: number } = {},
): Promise<{ draft: CheckoutDraft; stored: StoredQuote | null }> {
  const provider = activeShippingProvider();
  const parcel = provider.parcel();
  if (!provider.isConfigured() || !parcel) return { draft, stored: null };
  if (validateAddress(draft.address).length > 0) return { draft, stored: null };
  const address = normaliseAddress(draft.address);
  const now = options.now ?? Date.now();
  const key = destinationKey(address);
  const previous = draft.shippingQuote ?? null;

  if (!options.force) {
    if (quoteUsable(previous, address, now)) return { draft, stored: previous };
    if (
      previous?.error &&
      previous.destinationKey === key &&
      now - Date.parse(previous.quotedAt) < FAILED_RETRY_MS
    ) {
      return { draft, stored: previous };
    }
  }

  const early = options.force ? null : await earlyQuote(draft.id, address);
  const stored =
    early ?? (await askProvider(address, RULES.shippingQuote, clientAddress(await headers()), now));

  /* A selection quoted for another address no longer applies. */
  const delivery =
    draft.delivery?.quote && draft.delivery.quote.destinationKey !== key ? null : draft.delivery;
  const next = touch(draft, { shippingQuote: stored, delivery });
  await save(next);
  return { draft: next, stored };
}

/** One question to the provider, counted against `rule`, as the record checkout keeps. */
async function askProvider(
  address: MxAddress,
  rule: RateRule,
  client: string,
  now: number,
): Promise<StoredQuote> {
  const provider = activeShippingProvider();
  const parcel = provider.parcel();
  const destination = destinationKey(address);
  const failed = (error: StoredQuote["error"]): StoredQuote => ({
    destinationKey: destination,
    quotedAt: new Date(now).toISOString(),
    quote: null,
    error,
  });
  if (!parcel) return failed("provider_error");
  if (!(await consume(rule, [client]))) return failed("rate_limited");

  const result = await provider.quote(destinationFor({ shipping: address }), parcel);
  if (!result.ok) {
    const code = result.error.code;
    /* No address or customer detail in the signal — only what failed. */
    signal("shipping.provider_error", "warn", { code, view: "quote" });
    return failed(
      code === "invalid_address" || code === "no_coverage" || code === "timeout"
        ? code
        : "provider_error",
    );
  }
  return {
    destinationKey: destination,
    quotedAt: result.value.quotedAt,
    quote: {
      provider: provider.id,
      quotationId: result.value.quotationId,
      expiresAt: result.value.expiresAt,
      options: result.value.options.map((o) => ({
        rateId: o.rateId,
        carrier: o.carrier,
        carrierCode: o.carrierCode,
        service: o.service,
        serviceCode: o.serviceCode,
        cost: o.cost,
        estimateDays: o.estimateDays,
      })),
    },
    error: null,
  };
}

/* ---------------------------------------------------------- asked early --- */

/*
 * THE EARLY QUOTE HAS ITS OWN RECORD, beside the draft and never in it. The
 * customer is still sending steps while it runs, and a draft is written whole:
 * saving one that was read ten seconds ago would undo the address just sent.
 *
 * In it, `quote: null, error: null` means "asked, not answered yet".
 */
export const earlyQuoteId = (draftId: string) => `${draftId}.quote`;

/** The provider's own limit is 20 s. Older than this, its answer is not coming. */
const EARLY_WAIT_MS = 21 * 1000;
const EARLY_POLL_MS = 300;

async function readEarly(draftId: string): Promise<StoredQuote | null> {
  return (await draftStore().get(earlyQuoteId(draftId)))?.shippingQuote ?? null;
}

async function writeEarly(draftId: string, shippingQuote: StoredQuote): Promise<void> {
  await draftStore().put(touch(createDraft(earlyQuoteId(draftId)), { shippingQuote }));
}

/**
 * Ask now, for the details form, and answer with what came back. `again` is the
 * customer pressing "Consultar de nuevo": a remembered failure is not repeated
 * to them. Never throws: null means nothing could be said.
 */
export async function quoteEarly(
  draft: CheckoutDraft,
  address: MxAddress,
  client: string,
  again = false,
): Promise<StoredQuote | null> {
  try {
    if (!shippingQuotesEnabled()) return null;
    const now = Date.now();
    const key = destinationKey(address);
    if (quoteUsable(draft.shippingQuote, address, now)) return draft.shippingQuote ?? null;
    const previous = await readEarly(draft.id);
    if (previous?.destinationKey === key) {
      const age = now - Date.parse(previous.quotedAt);
      const waiting = !previous.quote && !previous.error && age < EARLY_WAIT_MS;
      if (waiting) return earlyQuote(draft.id, address);
      if (quoteUsable(previous, address, now)) return previous;
      if (previous.error && !again && age < FAILED_RETRY_MS) return previous;
    }
    const quotedAt = new Date(now).toISOString();
    await writeEarly(draft.id, { destinationKey: key, quotedAt, quote: null, error: null });
    const stored = await askProvider(address, RULES.shippingQuoteEarly, client, now);
    /* Kept only if it is still the one being waited for: the address may have
       changed since, or the order been placed. */
    const current = await readEarly(draft.id);
    if (current?.destinationKey === key && current.quotedAt === quotedAt) {
      await writeEarly(draft.id, stored);
    }
    return stored;
  } catch {
    /* The review asks for itself. */
    return null;
  }
}

/** What is already known for this address, without asking or waiting. */
export async function readyQuote(
  draft: CheckoutDraft,
  address: MxAddress,
): Promise<StoredQuote | null> {
  const now = Date.now();
  const key = destinationKey(address);
  for (const stored of [draft.shippingQuote, await readEarly(draft.id)]) {
    if (stored?.destinationKey !== key) continue;
    if (stored.error || quoteUsable(stored, address, now)) return stored;
  }
  return null;
}

/**
 * The early quote for this address: ready, or waited for while it is on its
 * way. Null means the caller asks for itself. A failure nobody was waiting for
 * is not shown to the customer, unless asking again would say the same.
 */
async function earlyQuote(draftId: string, address: MxAddress): Promise<StoredQuote | null> {
  const key = destinationKey(address);
  let waited = false;
  try {
    for (;;) {
      const early = await readEarly(draftId);
      if (!early || early.destinationKey !== key) return null;
      const now = Date.now();
      const age = now - Date.parse(early.quotedAt);
      if (early.quote) return quoteUsable(early, address, now) ? early : null;
      if (early.error) {
        if (early.error === "rate_limited" || age > FAILED_RETRY_MS) return null;
        const final = early.error === "invalid_address" || early.error === "no_coverage";
        return waited || final ? early : null;
      }
      if (age > EARLY_WAIT_MS) return null;
      waited = true;
      await new Promise((resolve) => setTimeout(resolve, EARLY_POLL_MS));
    }
  } catch {
    return null;
  }
}
