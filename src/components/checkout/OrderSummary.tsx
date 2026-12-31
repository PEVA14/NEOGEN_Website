import Link from "next/link";

import { deliveryEstimate } from "./days";
import { Mono } from "@/components/typography";
import { formatPrice } from "@/data/commerce/format";

import styles from "./OrderSummary.module.css";

import type { Money } from "@/data/commerce";
import type { DeliverySelection, PricedLine } from "@/domain/checkout";
import type { OrderGift } from "@/domain/gift";

export interface SummaryCopy {
  title: string;
  itemsLabel: string;
  linesLabel: string;
  quantity: string;
  subtotal: string;
  shipping: string;
  shippingFree: string;
  total: string;
  estimate: string;
  /** "{n} día hábil" / "{n} días hábiles". */
  estimateDays: { one: string; many: string };
  carrierDays: { one: string; many: string };
  note: string;
  editBag: string;
}

/**
 * THE ORDER SUMMARY — the same numbers, on every screen of the flow.
 *
 * Its job is continuity. A customer who saw MX$37,500 in the bag must see
 * MX$37,500 at contact, at shipping, at delivery and at review, and any change
 * must be announced rather than discovered. So this component takes the
 * SERVER'S priced snapshot — never the browser's bag — and every step renders
 * the same one.
 *
 * WHAT IS INCLUDED IS LISTED WITH WHAT WAS BOUGHT: the free water as a line of
 * its own at no charge, and shipping as "included" (owner, 2026-12-30).
 */
export function OrderSummary({
  lines,
  subtotal,
  gifts,
  delivery,
  shipping,
  total,
  copy,
  giftCopy,
  localeTag,
  bagHref,
}: {
  lines: readonly PricedLine[];
  subtotal: Money;
  /** The free water (`domain/gift`). */
  gifts: readonly OrderGift[];
  /** The chosen method, once there is one — for the estimate row. */
  delivery: DeliverySelection | null;
  /** Zero unless the priority service is chosen. */
  shipping: Money;
  total: Money;
  copy: SummaryCopy;
  /** `dict.offer.line`. */
  giftCopy: { tag: string; price: string };
  localeTag: string;
  bagHref: string;
}) {
  const units = lines.reduce((n, l) => n + l.quantity, 0);

  return (
    <section className={styles.panel} aria-labelledby="checkout-summary">
      <header className={styles.head}>
        <Mono size="2xs" className={styles.title} id="checkout-summary">
          {copy.title}
        </Mono>
        <Mono size="2xs" className={styles.count}>
          {copy.itemsLabel} — {String(units).padStart(2, "0")}
        </Mono>
      </header>

      {/*
       * A capped, scrollable list rather than a disclosure.
       *
       * On a phone this panel sits ABOVE the form (see the CSS `order`), so an
       * eight-line order would otherwise push the fields off the screen. A
       * `<details>` would solve that but cannot be opened by default on
       * desktop and closed on mobile without JavaScript — and this flow ships
       * none. Capping the height keeps every line reachable, hides nothing,
       * and keeps the total in view.
       *
       * `tabIndex` because a scrollable region that cannot be reached by
       * keyboard is unreachable content for anyone not using a pointer.
       */}
      <div className={styles.linesWrap} tabIndex={0} role="group" aria-label={copy.linesLabel}>
        <ul className={styles.lines}>
          {lines.map((line) => (
            <li key={line.variantId} className={styles.line}>
              <div className={styles.lineMain}>
                <span className={styles.lineName}>{line.name}</span>
                <Mono size="2xs" className={styles.lineMeta}>
                  {line.presentation} · {copy.quantity} {line.quantity}
                </Mono>
              </div>
              <Mono size="2xs" className={styles.lineTotal}>
                {formatPrice(line.lineTotal, localeTag)}
              </Mono>
            </li>
          ))}
          {gifts.map((gift) => (
            <li key={`gift-${gift.variantId}`} className={styles.line}>
              <div className={styles.lineMain}>
                <span className={styles.lineName}>{gift.name}</span>
                <Mono size="2xs" className={styles.giftMeta}>
                  {giftCopy.tag} · {gift.presentation} · {copy.quantity} {gift.quantity}
                </Mono>
              </div>
              <Mono size="2xs" className={styles.giftPrice}>
                {giftCopy.price}
              </Mono>
            </li>
          ))}
        </ul>
      </div>

      <dl className={styles.totals}>
        <div className={styles.row}>
          <Mono as="dt" size="2xs" className={styles.key}>
            {copy.subtotal}
          </Mono>
          <Mono as="dd" size="2xs" className={styles.value}>
            {formatPrice(subtotal, localeTag)}
          </Mono>
        </div>

        <div className={styles.row}>
          <Mono as="dt" size="2xs" className={styles.key}>
            {copy.shipping}
          </Mono>
          <Mono as="dd" size="2xs" className={styles.value}>
            {shipping.amount === 0 ? copy.shippingFree : formatPrice(shipping, localeTag)}
          </Mono>
        </div>

        {delivery && deliveryEstimate(delivery, copy) !== null ? (
          <div className={styles.row}>
            <Mono as="dt" size="2xs" className={styles.key}>
              {copy.estimate}
            </Mono>
            <Mono as="dd" size="2xs" className={styles.value}>
              {deliveryEstimate(delivery, copy)}
            </Mono>
          </div>
        ) : null}

        <div className={`${styles.row} ${styles.grand}`}>
          <Mono as="dt" size="2xs" className={styles.key}>
            {copy.total}
          </Mono>
          <dd className={styles.grandValue}>{formatPrice(total, localeTag)}</dd>
        </div>
      </dl>

      <Link href={bagHref} className={styles.editBag}>
        {copy.editBag}
      </Link>

      <Mono size="2xs" className={styles.note}>
        {copy.note}
      </Mono>
    </section>
  );
}
