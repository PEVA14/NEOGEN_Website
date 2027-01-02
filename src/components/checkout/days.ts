import { fulfilmentFacts } from "@/domain/fulfilment";

/**
 * "1 día hábil" and "7 días hábiles".
 *
 * A one-line helper for one reason: Spanish agrees in number, and every
 * priority delivery in this catalogue is exactly one day — so the singular is
 * the common case, not the edge case. "1 días hábiles" appeared on the
 * delivery step, the review screen and the receipt, which is three places for
 * one grammatical mistake to be read by every customer in Guadalajara and
 * Durango.
 *
 * Takes both forms from the dictionary rather than deriving a plural, because
 * pluralisation is a property of the language and belongs with the copy.
 */
export interface DayCount {
  one: string;
  many: string;
}

export function formatDays(days: number, copy: DayCount): string {
  return (days === 1 ? copy.one : copy.many).replace("{n}", String(days));
}

/**
 * A selection's estimate as words, or null when there is none to state. A
 * quoted rate carries the CARRIER's day count, which is not promised as
 * business days — so it reads "días (estimado de la paquetería)".
 *
 * With a made-to-order line the days in transit are not the answer: the order
 * ships when the product arrives, so the estimate is the whole wait.
 */
export function deliveryEstimate(
  selection: { methodId: string; estimateDays: number | null } | null,
  copy: { estimateDays: DayCount; carrierDays: DayCount; madeToOrderEstimate: string },
  madeToOrder: boolean,
): string | null {
  if (madeToOrder) return fillWeeks(copy.madeToOrderEstimate);
  if (!selection || selection.estimateDays === null) return null;
  return formatDays(
    selection.estimateDays,
    selection.methodId === "quoted" ? copy.carrierDays : copy.estimateDays,
  );
}

/** "Unas {n} semanas", with the owner's figure. */
export function fillWeeks(template: string): string {
  return template.replace("{n}", String(fulfilmentFacts().madeToOrderWeeks));
}
