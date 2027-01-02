import { Mono } from "@/components/typography";
import { fulfilmentFacts, priorityZone, supports } from "@/domain/fulfilment";

import styles from "./ShippingNote.module.css";

import type { Dictionary } from "@/i18n/types";

export interface ShippingCopy {
  label: string;
  /** "Envíos a todo México." */
  national: string;
  /** "{zone}: entrega estimada en {days} día hábil." */
  priority: string;
  /** "Resto del país: hasta {days} días hábiles." */
  standard: string;
  /** "Sobre pedido: unas {weeks} semanas." */
  madeToOrder: string;
  /** "Incluido en todos los pedidos, sin mínimo de compra." */
  free: string;
  /** The conjunction used to join the priority cities — "y" / "and". */
  and: string;
}

/**
 * THE SHIPPING PROPOSITION — assembled from the facts, never written out.
 *
 * WHAT THIS COMPONENT IS REALLY FOR. The brief asked the site to promise
 * "envíos a México en 24 horas". The confirmed facts do not support it: one
 * business day is Guadalajara and Durango, the rest of the country is up to
 * seven, and same-day does not exist as a service. `domain/fulfilment` refuses
 * both claims structurally, and this component is what the honest version
 * looks like in the interface — a named fast zone, a real estimate for
 * everywhere else, and the line that moves a basket: it costs nothing.
 *
 * EVERY LINE IS DERIVED. The zone comes from `siteConfig.fulfilment
 * .priorityCities`, the days from `estimateDays` — the same values the checkout quotes and the same
 * ones `domain/checkout/delivery.ts` routes on. Confirm a new city and this
 * component says so on every surface it appears on, in the same deploy.
 *
 * A line whose claim is not supported is NOT RENDERED. There is no "estimate
 * pending" row: a fact we do not have is absent (`PROJECT_STATE.md` §4).
 */
export function ShippingNote({ copy, className }: { copy: ShippingCopy; className?: string }) {
  const lines = shippingLines(copy);

  return (
    <div className={[styles.note, className].filter(Boolean).join(" ")}>
      <Mono size="2xs" className={styles.label}>
        {copy.label}
      </Mono>
      <ul className={styles.lines}>
        {lines.map((line) => (
          <li key={line}>
            <Mono size="2xs" className={styles.line}>
              {line}
            </Mono>
          </li>
        ))}
      </ul>
    </div>
  );
}

const fillCopy = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

/** The sentences themselves: also what the bag says under its summary. */
export function shippingLines(copy: ShippingCopy): readonly string[] {
  const facts = fulfilmentFacts();
  const lines: string[] = [];
  if (supports("national")) lines.push(copy.national);
  if (supports("shipping-included")) lines.push(copy.free);
  if (supports("next-day-priority")) {
    lines.push(
      fillCopy(copy.priority, {
        zone: priorityZone(copy.and),
        days: String(facts.priorityDays),
      }),
    );
    lines.push(fillCopy(copy.standard, { days: String(facts.nationalDays) }));
  }

  lines.push(fillCopy(copy.madeToOrder, { weeks: String(facts.madeToOrderWeeks) }));

  return lines;
}

/**
 * When a bag arrives, in both cases: the general times, and the one a
 * made-to-order line replaces them with. Which applies is known in the browser.
 */
export function deliveryCopy(dict: Dictionary) {
  const facts = fulfilmentFacts();
  return {
    delivery: dict.bagUi.delivery,
    deliveryGeneral: supports("next-day-priority")
      ? fillCopy(dict.pdp.commerce.estimate, {
          zone: priorityZone(dict.shipping.and),
          priority: String(facts.priorityDays),
          national: String(facts.nationalDays),
        })
      : dict.shipping.national,
    deliveryMadeToOrder: {
      title: fillCopy(dict.bagUi.madeToOrder.title, { weeks: String(facts.madeToOrderWeeks) }),
      body: dict.bagUi.madeToOrder.body,
    },
  };
}
