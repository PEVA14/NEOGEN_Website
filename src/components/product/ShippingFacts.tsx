import { TextLink } from "@/components/ui";
import { fulfilmentFacts, priorityZone, supports } from "@/domain/fulfilment";

import styles from "./ShippingFacts.module.css";

export interface ShippingFactsCopy {
  coverage: { term: string; value: string };
  cost: { term: string; value: string };
  time: { term: string; priority: string; standard: string; madeToOrder: string };
  faster: { term: string; value: string };
  and: string;
  track: string;
}

/**
 * SHIPPING, ANSWERED ON THE PRODUCT PAGE: where, how much, how long, and what
 * to do if it is needed sooner. Every line is assembled from the confirmed
 * facts (`domain/fulfilment`), as the checkout's are; one that is not
 * supported is not rendered.
 */
export function ShippingFacts({
  copy,
  trackHref,
}: {
  copy: ShippingFactsCopy;
  trackHref: string | null;
}) {
  const facts = fulfilmentFacts();
  const rows = [
    supports("national") ? { term: copy.coverage.term, lines: [copy.coverage.value] } : null,
    supports("shipping-included") ? { term: copy.cost.term, lines: [copy.cost.value] } : null,
    supports("next-day-priority")
      ? {
          term: copy.time.term,
          lines: [
            copy.time.priority
              .replace("{zone}", priorityZone(copy.and))
              .replace("{days}", String(facts.priorityDays)),
            copy.time.standard.replace("{days}", String(facts.nationalDays)),
            copy.time.madeToOrder.replace("{weeks}", String(facts.madeToOrderWeeks)),
          ],
        }
      : null,
    supports("shipping-included") ? { term: copy.faster.term, lines: [copy.faster.value] } : null,
  ].filter((row) => row !== null);

  return (
    <div>
      <dl className={styles.facts}>
        {rows.map((row) => (
          <div key={row.term} className={styles.fact}>
            <dt>{row.term}</dt>
            {row.lines.map((line) => (
              <dd key={line}>{line}</dd>
            ))}
          </div>
        ))}
      </dl>
      {trackHref ? (
        <p className={styles.track}>
          <TextLink href={trackHref}>{copy.track}</TextLink>
        </p>
      ) : null}
    </div>
  );
}
