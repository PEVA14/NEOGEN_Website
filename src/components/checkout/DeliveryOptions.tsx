import { Body, Mono } from "@/components/typography";
import { formatPrice } from "@/data/commerce/format";

import { formatDays, type DayCount } from "./days";

import styles from "./DeliveryOptions.module.css";

import type { DeliveryMethod, DeliveryTier } from "@/domain/checkout";

export interface DeliveryCopy {
  legend: string;
  tiers: Record<DeliveryTier, { title: string; detail: string }>;
  estimate: string;
  /** Singular and plural — see `formatDays`. */
  estimateDays: DayCount;
  /** A carrier's own day count — not promised as business days. */
  carrierDays: DayCount;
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
 * `handling` is null for every method: whether any compound needs
 * temperature-controlled shipping has not been determined, and a method that
 * silently claimed "standard handling" would be determining it.
 */
export function DeliveryOptions({
  methods,
  selected,
  copy,
  localeTag,
}: {
  methods: readonly DeliveryMethod[];
  selected: string | null;
  copy: DeliveryCopy;
  localeTag: string;
}) {
  if (methods.length === 0) {
    return (
      <Body tone="muted" size="sm">
        {copy.none}
      </Body>
    );
  }

  /* A choice from an older quote may no longer be on the list. */
  const chosen = methods.some((m) => m.id === selected) ? selected : null;

  return (
    <fieldset className={styles.set}>
      <legend className={styles.legend}>
        <Mono size="2xs">{copy.legend}</Mono>
      </legend>

      {methods.map((method) => {
        const name = copy.tiers[method.tier];
        return (
          <label key={method.id} className={styles.option}>
            <input
              type="radio"
              name="method"
              value={method.id}
              /* The included service is the default: it costs nothing, so it is
                 never a guess at what someone would pay for. */
              defaultChecked={chosen ? chosen === method.id : method.tier === "standard"}
              required
              className={styles.radio}
            />

            <span className={styles.body}>
              <span className={styles.titleRow}>
                <span className={styles.title}>{name.title}</span>
                <Mono size="2xs" className={styles.price}>
                  {method.price.amount === 0
                    ? copy.free
                    : `+ ${formatPrice(method.price, localeTag)}`}
                </Mono>
              </span>

              {method.estimateDays !== null ? (
                <Mono size="2xs" className={styles.meta}>
                  {copy.estimate} —{" "}
                  {formatDays(
                    method.estimateDays,
                    method.kind === "quoted" ? copy.carrierDays : copy.estimateDays,
                  )}
                </Mono>
              ) : null}

              <Body size="sm" tone="muted" className={styles.detail}>
                {name.detail}
              </Body>
            </span>
          </label>
        );
      })}

      <Mono size="2xs" className={styles.handling}>
        {copy.handlingPending}
      </Mono>
    </fieldset>
  );
}
