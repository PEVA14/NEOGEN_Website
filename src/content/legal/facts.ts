import { siteConfig } from "@/config/site";
import { formatPrice } from "@/data/commerce/format";
import { localeTags, type Locale } from "@/i18n/config";

/**
 * THE FACTS A LEGAL TEXT STATES, resolved from `config/site.ts`.
 *
 * Same idea as the FAQ's tokens: a policy writes `{freeShipping}`, never the
 * number, so the document and the checkout cannot disagree. The difference is
 * the null half. Some facts only the owner can supply (who the seller legally
 * is, the returns rule); until they exist the token has no value, the draft
 * shows a visible blank, and `isApproved` refuses to publish the document.
 */
export type LegalFactId =
  | "phone"
  | "freeShipping"
  | "nationalDays"
  | "madeToOrderDays"
  | "sellerName"
  | "sellerAddress"
  | "returnsTerms"
  | "venue";

export function legalFacts(locale: Locale): Record<LegalFactId, string | null> {
  const { contact, fulfilment, legal, market } = siteConfig;
  return {
    phone: contact.phoneDisplay,
    freeShipping: formatPrice(
      { amount: fulfilment.freeShippingThreshold, currency: market.currency },
      localeTags[locale],
    ),
    nationalDays: String(fulfilment.estimateDays.national),
    madeToOrderDays: String(fulfilment.estimateDays.madeToOrder),
    sellerName: legal.sellerName,
    sellerAddress: legal.sellerAddress,
    returnsTerms: legal.returnsTerms?.[locale] ?? null,
    venue: legal.venue,
  };
}

/** Tokens in `text` that have no value yet, or are not facts at all. */
export function missingFactsIn(text: string, locale: Locale): readonly string[] {
  const facts: Record<string, string | null> = legalFacts(locale);
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((key) => !facts[key]);
}

/** Fill the tokens. A missing fact is written with `blank`, never dropped. */
export function fillFacts(
  text: string,
  locale: Locale,
  blank: (key: string) => string = (key) => `{${key}}`,
): string {
  const facts: Record<string, string | null> = legalFacts(locale);
  return text.replace(/\{(\w+)\}/g, (_, key: string) => facts[key] ?? blank(key));
}
