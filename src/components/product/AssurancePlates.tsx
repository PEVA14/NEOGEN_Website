import Image from "next/image";
import Link from "next/link";

import { TextLink } from "@/components/ui";
import { fulfilmentFacts, priorityZone, supports } from "@/domain/fulfilment";

import styles from "./AssurancePlates.module.css";

import type { Dictionary } from "@/i18n/types";

/**
 * QUALITY AND SHIPPING, AS TWO PHOTOGRAPHS — the homepage's "Cada compra
 * incluye más" (`commerce/Offer`), for the two questions asked before buying.
 * The words stand on the bare part of each picture.
 *
 *   #calidad   NEOGEN's policy, once: certificates and validation are
 *              available on request after purchase. It never says the
 *              documentation does not exist — only that it is not published
 *              here. A product WITH public documents gets its ledger instead
 *              (`QualityRecord`), and this plate is not rendered.
 *   #envio     where, how much, how long, and what if it is needed sooner.
 *              Every line is a confirmed fact (`domain/fulfilment`); one that
 *              is not supported is not rendered.
 */
export function AssurancePlates({
  quality,
  shipping,
  trackHref,
}: {
  /** Null where the product has public documents. */
  quality: {
    title: string;
    statement: string;
    body: string;
    alt: string;
    guides: readonly { label: string; href: string }[];
  } | null;
  shipping: {
    copy: Dictionary["pdp"]["shipping"];
    and: string;
    figure: string;
    alt: string;
  };
  trackHref: string | null;
}) {
  const facts = fulfilmentFacts();
  const { copy } = shipping;
  const times = supports("next-day-priority")
    ? [
        copy.time.priority
          .replace("{zone}", priorityZone(shipping.and))
          .replace("{days}", String(facts.priorityDays)),
        copy.time.standard.replace("{days}", String(facts.nationalDays)),
        copy.time.madeToOrder.replace("{weeks}", String(facts.madeToOrderWeeks)),
      ]
    : [];
  const included = supports("shipping-included");

  return (
    <div className={styles.plates} data-single={quality ? undefined : ""}>
      {quality ? (
        <section
          id="calidad"
          className={`${styles.plate} ${styles.night}`}
          aria-labelledby="quality-title"
        >
          <div className={styles.words}>
            <h2 id="quality-title" className={styles.title}>
              {quality.title}
            </h2>
            <p className={styles.statement}>{quality.statement}</p>
            <p className={styles.body}>{quality.body}</p>
            <ul className={styles.guides}>
              {quality.guides.map((guide) => (
                <li key={guide.href}>
                  <Link href={guide.href} className={styles.guide}>
                    {guide.label} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Image
            src="/images/home/explora-research-v1.webp"
            alt={quality.alt}
            width={2400}
            height={1600}
            sizes="(min-width: 64rem) 50vw, 100vw"
            className={styles.picture}
          />
        </section>
      ) : null}

      <section id="envio" className={styles.plate} aria-labelledby="shipping-title">
        <div className={styles.words}>
          <h2 id="shipping-title" className={styles.title}>
            {copy.title}
          </h2>
          {included ? <p className={styles.figure}>{shipping.figure}</p> : null}
          <p className={styles.lead}>
            {[supports("national") ? copy.coverage.value : null, included ? copy.cost.value : null]
              .filter(Boolean)
              .join(" ")}
          </p>
          <dl className={styles.facts}>
            {times.length > 0 ? (
              <div>
                <dt>{copy.time.term}</dt>
                {times.map((line) => (
                  <dd key={line}>{line}</dd>
                ))}
              </div>
            ) : null}
            {included ? (
              <div>
                <dt>{copy.faster.term}</dt>
                <dd>{copy.faster.value}</dd>
              </div>
            ) : null}
          </dl>
          {trackHref ? <TextLink href={trackHref}>{copy.track}</TextLink> : null}
        </div>
        <Image
          src="/images/home/offer-box-v1.webp"
          alt={shipping.alt}
          width={1800}
          height={1013}
          sizes="(min-width: 64rem) 50vw, 100vw"
          className={styles.picture}
        />
      </section>
    </div>
  );
}
