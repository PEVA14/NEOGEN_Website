import Link from "next/link";

import { Ledge, Standing } from "@/components/commerce/Ledge";
import { frontFile } from "@/content/media/presentationStills";
import { formatPrice } from "@/data/commerce/format";
import { hasMadeToOrder } from "@/domain/fulfilment";

import { deliveryEstimate } from "./days";
import { ShippingFigure, TotalFigure } from "./SummaryFigures";

import styles from "./OrderSummary.module.css";

import type { Money } from "@/data/commerce";
import type { DeliverySelection, PricedLine } from "@/domain/checkout";
import type { OrderGift } from "@/domain/gift";

export interface SummaryCopy {
  title: string;
  /** "{n} artículo" / "{n} artículos". */
  items: { one: string; many: string };
  subtotal: string;
  shipping: string;
  shippingFree: string;
  total: string;
  estimate: string;
  /** "{n} día hábil" / "{n} días hábiles". */
  estimateDays: { one: string; many: string };
  carrierDays: { one: string; many: string };
  /** "Unas {n} semanas". */
  madeToOrderEstimate: string;
  /** "Sobre pedido", beside the line that waits for product. */
  madeToOrder: string;
  note: string;
  editBag: string;
}

/** What stands on the ledge: each line's vials, then the free water. */
export function OrderVials({
  lines,
  gifts,
  sizes,
}: {
  lines: readonly { variantId: string; slug: string; quantity: number }[];
  gifts: readonly OrderGift[];
  sizes?: string;
}) {
  return [...lines, ...gifts].map((item, i) => (
    <Standing
      key={`${item.variantId}-${i}`}
      image={frontFile(item.slug, item.variantId)}
      slug={item.slug}
      count={item.quantity}
      sizes={sizes}
    />
  ));
}

/**
 * What is in an order, by name, strength and count. Without a `localeTag` it
 * says no prices: a browser that only looked an order up is not shown them.
 */
export function OrderLines({
  lines,
  gifts,
  giftCopy,
  madeToOrder,
  localeTag,
}: {
  lines: readonly Pick<
    PricedLine,
    "variantId" | "name" | "presentation" | "quantity" | "lineTotal" | "madeToOrder"
  >[];
  gifts: readonly OrderGift[];
  /** `dict.offer.line`. */
  giftCopy: { tag: string; price: string };
  /** "Sobre pedido". */
  madeToOrder: string;
  localeTag?: string;
}) {
  return (
    <ul className={styles.lines}>
      {lines.map((line) => (
        <li key={line.variantId}>
          <p>
            <strong>{line.name}</strong>
            <span>
              {line.presentation} × {line.quantity}
              {line.madeToOrder ? ` · ${madeToOrder}` : null}
            </span>
          </p>
          {localeTag ? <p>{formatPrice(line.lineTotal, localeTag)}</p> : null}
        </li>
      ))}
      {gifts.map((gift) => (
        <li key={`gift-${gift.variantId}`}>
          <p>
            <strong>{gift.name}</strong>
            <span>
              {gift.presentation} × {gift.quantity}, {giftCopy.tag.toLowerCase()}
            </span>
          </p>
          <p>{giftCopy.price}</p>
        </li>
      ))}
    </ul>
  );
}

/** What it costs. Shipping is a line even when it is included. */
export function OrderTotals({
  subtotal,
  shipping,
  delivery,
  waits,
  copy,
  localeTag,
}: {
  subtotal: Money;
  shipping: Money;
  /** The chosen method, once there is one — for the estimate row. */
  delivery: DeliverySelection | null;
  /** A line is made to order: the estimate is known before a method is chosen. */
  waits: boolean;
  copy: SummaryCopy;
  localeTag: string;
}) {
  const estimate = deliveryEstimate(delivery, copy, waits);
  return (
    <dl className={styles.totals}>
      <div>
        <dt>{copy.subtotal}</dt>
        <dd>{formatPrice(subtotal, localeTag)}</dd>
      </div>
      <div>
        <dt>{copy.shipping}</dt>
        <dd>
          <ShippingFigure
            shipping={shipping.amount}
            free={copy.shippingFree}
            localeTag={localeTag}
          />
        </dd>
      </div>
      {estimate ? (
        <div>
          <dt>{copy.estimate}</dt>
          <dd>{estimate}</dd>
        </div>
      ) : null}
      <div className={styles.grand}>
        <dt>{copy.total}</dt>
        <dd>
          <TotalFigure
            subtotal={subtotal.amount}
            shipping={shipping.amount}
            localeTag={localeTag}
          />
        </dd>
      </div>
    </dl>
  );
}

/**
 * THE ORDER SUMMARY — the same things and the same numbers, on every screen.
 *
 * Its job is continuity. A customer who saw a total in the bag must see that
 * total at every step, and any change must be announced rather than
 * discovered. So it takes the SERVER'S priced snapshot — never the browser's
 * bag — and every step renders the same one, under the same vials on the same
 * ledge they stood on in the bag.
 *
 * WHAT IS INCLUDED IS LISTED WITH WHAT WAS BOUGHT: the free water as a line of
 * its own at no charge, and shipping as "included" (owner, 2026-12-30).
 *
 * Two forms of one thing. `aside` stands beside the steps on a computer; `bar`
 * stays at the top of a phone, showing the total, and opens in place.
 */
export function OrderSummary({
  form,
  open = false,
  lines,
  subtotal,
  gifts,
  delivery,
  shipping,
  copy,
  giftCopy,
  localeTag,
  bagHref,
}: {
  form: "aside" | "bar";
  /** The phone's bar starts open: at review, where the order is the subject. */
  open?: boolean;
  lines: readonly PricedLine[];
  subtotal: Money;
  /** The free water (`domain/gift`). */
  gifts: readonly OrderGift[];
  /** The chosen method, once there is one — for the estimate row. */
  delivery: DeliverySelection | null;
  /** Zero unless the priority service is chosen. */
  shipping: Money;
  copy: SummaryCopy;
  /** `dict.offer.line`. */
  giftCopy: { tag: string; price: string };
  localeTag: string;
  /** Null once an order is registered: the bag no longer changes it. */
  bagHref: string | null;
}) {
  const units = lines.reduce((n, l) => n + l.quantity, 0);
  const total = (
    <TotalFigure subtotal={subtotal.amount} shipping={shipping.amount} localeTag={localeTag} />
  );

  const body = (
    <>
      <Ledge className={styles.ledge}>
        <OrderVials lines={lines} gifts={gifts} sizes="4rem" />
      </Ledge>

      <OrderLines
        lines={lines}
        gifts={gifts}
        giftCopy={giftCopy}
        madeToOrder={copy.madeToOrder}
        localeTag={localeTag}
      />
      <OrderTotals
        subtotal={subtotal}
        shipping={shipping}
        delivery={delivery}
        waits={hasMadeToOrder(lines)}
        copy={copy}
        localeTag={localeTag}
      />

      <p className={styles.note}>
        {copy.note}{" "}
        {bagHref ? (
          <Link href={bagHref} className={styles.editBag}>
            {copy.editBag}
          </Link>
        ) : null}
      </p>
    </>
  );

  const count = (units === 1 ? copy.items.one : copy.items.many).replace("{n}", String(units));

  if (form === "bar") {
    return (
      <details className={styles.bar} open={open}>
        <summary>
          <span className={styles.barTitle}>
            {copy.title}
            <span>{count}</span>
          </span>
          <strong>{total}</strong>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </summary>
        <div className={styles.barBody}>{body}</div>
      </details>
    );
  }

  return (
    <section className={styles.aside} aria-labelledby="checkout-summary">
      <h2 className={styles.title} id="checkout-summary">
        {copy.title}
        <span>{count}</span>
      </h2>
      {body}
    </section>
  );
}
