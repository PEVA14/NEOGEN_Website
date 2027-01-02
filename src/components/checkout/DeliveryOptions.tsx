"use client";

import { useEffect } from "react";

import { formatPrice } from "@/data/commerce/format";

import { chooseShipping } from "./chosenShipping";
import { deliveryEstimate, type DayCount } from "./days";

import styles from "./DeliveryOptions.module.css";

import type { DeliveryMethod, DeliveryTier } from "@/domain/checkout";

export interface DeliveryCopy {
  legend: string;
  tiers: Record<DeliveryTier, { title: string; detail: string }>;
  /** Singular and plural — see `formatDays`. */
  estimateDays: DayCount;
  /** A carrier's own day count — not promised as business days. */
  carrierDays: DayCount;
  /** "unas {n} semanas": the whole wait, when a line is made to order. */
  madeToOrderEstimate: string;
  free: string;
  handlingPending: string;
  none: string;
}

/**
 * DELIVERY — what is included, and one way to have it sooner.
 *
 * At most two options (owner, 2026-12-30): the service NEOGEN pays for, chosen
 * already, and a faster one for the difference when the carriers quote one. No
 * carrier is named: a customer chooses when it arrives, not who drives it.
 *
 * Choosing one moves the order's total at once (`chosenShipping`).
 *
 * `handling` is null for every method: whether any compound needs
 * temperature-controlled shipping has not been determined, and a method that
 * silently claimed "standard handling" would be determining it.
 */
export function DeliveryOptions({
  methods,
  selected,
  copy,
  localeTag,
  madeToOrder,
}: {
  methods: readonly DeliveryMethod[];
  selected: string | null;
  copy: DeliveryCopy;
  localeTag: string;
  /** The order waits for product: the estimate is that wait. */
  madeToOrder: boolean;
}) {
  /* A choice from an older quote may no longer be on the list. The included
     service is the default: it costs nothing, so it is never a guess at what
     someone would pay for. */
  const initial =
    methods.find((m) => m.id === selected) ?? methods.find((m) => m.tier === "standard");
  const price = initial?.price.amount ?? null;
  useEffect(() => {
    chooseShipping(price);
    return () => chooseShipping(null);
  }, [price]);

  if (methods.length === 0) return <p className={styles.none}>{copy.none}</p>;

  return (
    <fieldset className={styles.set}>
      <legend className="sr-only">{copy.legend}</legend>

      {methods.map((method) => {
        const name = copy.tiers[method.tier];
        const estimate = deliveryEstimate(
          { methodId: method.kind, estimateDays: method.estimateDays },
          copy,
          madeToOrder,
        );
        return (
          <label key={method.id} className={styles.option}>
            <input
              type="radio"
              name="method"
              value={method.id}
              defaultChecked={method === initial}
              required
              onChange={() => chooseShipping(method.price.amount)}
            />
            <span className={styles.body}>
              <span className={styles.title}>{name.title}</span>
              {estimate ? <span className={styles.days}>{estimate}</span> : null}
              <span className={styles.detail}>{name.detail}</span>
            </span>
            <span className={styles.price}>
              {method.price.amount === 0 ? copy.free : `+ ${formatPrice(method.price, localeTag)}`}
            </span>
          </label>
        );
      })}

      <p className={styles.handling}>{copy.handlingPending}</p>
    </fieldset>
  );
}
