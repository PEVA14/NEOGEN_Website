import { routeForAddress } from "./delivery";

import type { Money } from "@/data/commerce";
import type {
  DeliveryMethod,
  DeliverySelection,
  DeliveryTier,
  FrozenQuote,
  MxAddress,
  StoredQuote,
} from "./types";

/**
 * QUOTED SHIPPING — the rules that turn a provider's rates into what a
 * customer is offered and charged (D1, Skydropx). Pure: no provider, no
 * clock unless passed. The server is the only caller that has rates.
 *
 * THE BOUNDARY. A customer chooses a rate by its id; everything else —
 * carrier, cost, price, expiry — is looked up in the quote stored on the
 * server-side draft. A posted id that is not in that quote selects nothing.
 */

const mxn = (amount: number): Money => ({ amount, currency: "MXN" });

/** How long a stored quote is offered before checkout asks again. */
export const QUOTE_FRESH_MS = 60 * 60 * 1000;

const norm = (value: string) =>
  value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/** The facts a rate depends on. A changed address is a different quote. */
export function destinationKey(
  address: Pick<MxAddress, "postalCode" | "state" | "city" | "colonia">,
): string {
  return [address.postalCode, address.state, norm(address.city), norm(address.colonia)].join("|");
}

/**
 * WHAT THE CUSTOMER PAYS — server-authoritative (owner, 2026-12-30).
 *
 * NEOGEN always pays for shipping, up to the CHEAPEST rate in the quote. That
 * rate is the standard service and costs the customer nothing. The priority
 * service costs the difference. The real cost is always kept.
 *
 *   Standard 160, faster 430:
 *     Standard → NEOGEN 160, customer 0
 *     Priority → NEOGEN 160, customer 270
 */
export function shippingSplit(cost: Money, cheapest: Money): { subsidy: Money; charge: Money } {
  const subsidy = Math.min(cheapest.amount, cost.amount);
  return { subsidy: mxn(subsidy), charge: mxn(cost.amount - subsidy) };
}

type QuoteOption = NonNullable<StoredQuote["quote"]>["options"][number];

/**
 * THE TWO SERVICES A CUSTOMER SEES, whatever the number of carriers quoted.
 *
 *   standard  the cheapest rate; between equals, the fastest
 *   priority  the fastest rate, only when the carriers' own estimates say it is
 *             faster than the standard one; between equals, the cheapest
 *
 * An estimate that is missing proves nothing, so it never makes a rate
 * "priority" and never lets another be sold as faster than it.
 */
export function serviceTiers(stored: StoredQuote): {
  standard: QuoteOption | null;
  priority: QuoteOption | null;
} {
  const options = [...(stored.quote?.options ?? [])];
  const days = (o: QuoteOption) => o.estimateDays ?? Number.POSITIVE_INFINITY;
  /* Not a subtraction: Infinity − Infinity is NaN, which is no order at all. */
  const byDays = (a: QuoteOption, b: QuoteOption) =>
    days(a) === days(b) ? 0 : days(a) < days(b) ? -1 : 1;
  const standard =
    [...options].sort((a, b) => a.cost.amount - b.cost.amount || byDays(a, b))[0] ?? null;
  if (!standard || standard.estimateDays === null) return { standard, priority: null };
  const priority =
    options
      .filter((o) => days(o) < days(standard))
      .sort((a, b) => byDays(a, b) || a.cost.amount - b.cost.amount)[0] ?? null;
  return { standard, priority };
}

/** Which of the two a selection is. A customer pays for shipping only on priority. */
export function tierOf(selection: Pick<DeliverySelection, "price">): DeliveryTier {
  return (selection.price?.amount ?? 0) > 0 ? "priority" : "standard";
}

/** Is this stored quote for this address, and still fresh enough to offer? */
export function quoteUsable(
  stored: StoredQuote | null | undefined,
  address: Pick<MxAddress, "postalCode" | "state" | "city" | "colonia">,
  now: number,
): boolean {
  if (!stored?.quote || stored.destinationKey !== destinationKey(address)) return false;
  if (now - Date.parse(stored.quotedAt) > QUOTE_FRESH_MS) return false;
  return Date.parse(stored.quote.expiresAt) > now;
}

/**
 * The options a customer sees: the included service, and the faster one if
 * there is one. `standardOnly` for an order that waits for product.
 */
export function quotedMethods(
  stored: StoredQuote,
  address: Pick<MxAddress, "city" | "state">,
  standardOnly = false,
): DeliveryMethod[] {
  const { standard, priority } = serviceTiers(stored);
  if (!standard) return [];
  const route = routeForAddress(address);
  const method = (o: QuoteOption, tier: DeliveryTier): DeliveryMethod => ({
    id: o.rateId,
    kind: "quoted",
    tier,
    route,
    estimateDays: o.estimateDays,
    price: shippingSplit(o.cost, standard.cost).charge,
    handling: null,
  });
  return [
    method(standard, "standard"),
    ...(priority && !standardOnly ? [method(priority, "priority")] : []),
  ];
}

/** What a customer is told about the delivery to one destination. */
export interface DeliveryAnswer {
  methods: readonly DeliveryMethod[];
  error: NonNullable<StoredQuote["error"]> | null;
}

/** A stored quote as that answer. Carrier and cost stay on the server. */
export function deliveryAnswer(
  stored: StoredQuote,
  address: Pick<MxAddress, "city" | "state">,
  standardOnly: boolean,
): DeliveryAnswer {
  return stored.error
    ? { methods: [], error: stored.error }
    : { methods: quotedMethods(stored, address, standardOnly), error: null };
}

/** The address itself is the problem: asking again would say the same. */
export function addressRefused(error: StoredQuote["error"]): boolean {
  return error === "invalid_address" || error === "no_coverage";
}

/**
 * Freeze the chosen rate — or nothing, when the id is not one of the two
 * services offered from the stored quote, the quote is for another address, or
 * it is no longer usable.
 */
export function selectQuoted(
  stored: StoredQuote | null | undefined,
  rateId: string,
  address: MxAddress,
  now: number,
): DeliverySelection | null {
  if (!quoteUsable(stored, address, now)) return null;
  const quote = stored!.quote!;
  const { standard, priority } = serviceTiers(stored!);
  const option = [standard, priority].find((o) => o?.rateId === rateId);
  if (!option || !standard) return null;
  /* The subsidy comes from THIS server-side quote's cheapest rate — never
     from anything posted, so no form can enlarge it. */
  const split = shippingSplit(option.cost, standard.cost);
  const frozen: FrozenQuote = {
    provider: quote.provider,
    quotationId: quote.quotationId,
    rateId: option.rateId,
    carrier: option.carrier,
    carrierCode: option.carrierCode,
    service: option.service,
    serviceCode: option.serviceCode,
    cost: option.cost,
    subsidyBase: standard.cost,
    subsidy: split.subsidy,
    quotedAt: stored!.quotedAt,
    expiresAt: quote.expiresAt,
    destinationKey: stored!.destinationKey,
  };
  return {
    methodId: "quoted",
    route: routeForAddress(address),
    estimateDays: option.estimateDays,
    price: split.charge,
    quote: frozen,
  };
}

/**
 * IS A SELECTION STILL GOOD AT PLACEMENT? It must be for this address, its
 * quote fresh, and its price what the rule gives. `reprice` is for a draft
 * started under the earlier rule, when small orders paid for shipping.
 */
export function selectionCurrent(
  selection: DeliverySelection,
  address: MxAddress,
  now: number,
): "ok" | "stale" | "reprice" {
  const q = selection.quote;
  if (!q) return "ok";
  if (q.destinationKey !== destinationKey(address)) return "stale";
  if (now - Date.parse(q.quotedAt) > QUOTE_FRESH_MS || Date.parse(q.expiresAt) <= now) {
    return "stale";
  }
  const { charge } = shippingSplit(q.cost, q.subsidyBase);
  return selection.price?.amount === charge.amount ? "ok" : "reprice";
}

/**
 * RE-QUOTE A STALE SELECTION: the same SERVICE in a fresh quote. Standard is
 * included whichever carrier it falls to. Priority takes its new price, which
 * the customer is shown. Null when no faster service is left: a customer who
 * paid for speed is asked again, never moved to the slower one in silence.
 */
export function requoteSelection(
  selection: DeliverySelection,
  fresh: StoredQuote,
  address: MxAddress,
  now: number,
): DeliverySelection | null {
  if (!selection.quote) return null;
  const option = serviceTiers(fresh)[tierOf(selection)];
  return option ? selectQuoted(fresh, option.rateId, address, now) : null;
}

/** The same rate, priced by the current rule. */
export function repriceSelection(selection: DeliverySelection): DeliverySelection {
  const q = selection.quote;
  if (!q) return selection;
  const split = shippingSplit(q.cost, q.subsidyBase);
  return { ...selection, price: split.charge, quote: { ...q, subsidy: split.subsidy } };
}
