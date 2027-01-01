import type { Order } from "./types";

/**
 * FINDING AN ORDER FROM WHAT A PERSON IS TOLD ON THE PHONE — a name, a number,
 * part of an email, the tracking number on a parcel.
 *
 * Every word must appear somewhere among the order number, the email, the
 * names and the tracking numbers; accents and case do not matter. A query made
 * only of digits also matches the phone, wherever it starts. The Postgres
 * store writes the same rule in SQL (`adapters/postgres.ts`) and
 * `check:operations` holds the two to the same answers.
 */
export const SEARCH_ACCENTS = {
  from: "áàäâãéèëêíìïîóòöôõúùüûñç",
  to: "aaaaaeeeeiiiiooooouuuunc",
} as const;

export interface SearchTerms {
  /** Lowercase, without accents. All must match. */
  words: string[];
  /** At least four digits and nothing but phone punctuation, or null. */
  phone: string | null;
}

export function foldText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(
      /[áàäâãéèëêíìïîóòöôõúùüûñç]/g,
      (c) => SEARCH_ACCENTS.to[SEARCH_ACCENTS.from.indexOf(c)],
    );
}

export function searchTerms(query: string | null | undefined): SearchTerms | null {
  const text = foldText(query ?? "").trim();
  if (!text) return null;
  const digits = text.replace(/\D/g, "");
  return {
    words: text.split(/\s+/).slice(0, 8),
    phone: /^[\d\s()+.-]+$/.test(text) && digits.length >= 4 ? digits : null,
  };
}

export function matchesSearch(order: Order, query: string | null | undefined): boolean {
  const terms = searchTerms(query);
  if (!terms) return true;
  const text = foldText(
    [
      order.id,
      order.contact.email,
      order.contact.name,
      order.shipping.recipient,
      ...order.shipments.map((s) => s.trackingNumber ?? ""),
    ].join(" "),
  );
  return (
    terms.words.every((w) => text.includes(w)) ||
    (terms.phone !== null && order.contact.phone.replace(/\D/g, "").includes(terms.phone))
  );
}
