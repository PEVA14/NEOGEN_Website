import { siteConfig } from "@/config/site";
import { formatPhoneDisplay, tierOf } from "@/domain/checkout";
import { hasMadeToOrder } from "@/domain/fulfilment";

import { deliveryEstimate } from "./days";
import { OrderLines, OrderTotals, type SummaryCopy } from "./OrderSummary";

import styles from "./OrderRecord.module.css";

import type { Order } from "@/domain/order";

export interface ReceiptCopy {
  referenceLabel: string;
  referenceNote: string;
  /** "Registrado el {date}". */
  placedLabel: string;
  nextSteps: {
    title: string;
    prepare: string;
    /** Instead of `prepare`, while a line waits for product. */
    prepareMadeToOrder: string;
    ship: string;
    arrive: string;
  };
  order: string;
  contact: string;
  shipping: string;
  shippingUpgrade: string;
  /** Printed only when a declaration was actually accepted. */
  acknowledgedLabel: string;
  acknowledgedOn: string;
  /**
   * The declaration WORDING, by id — the same strings the review step showed.
   *
   * Passed in rather than looked up here so the receipt cannot print a
   * sentence the customer was never shown: if an id has no wording, the record
   * falls back to the id and version, which is still evidence of what was
   * accepted even when it is not readable prose.
   */
  declarations: Readonly<Record<string, string>>;
}

/**
 * THE RECEIPT — a record, under the page's own answer (`OrderScene`).
 *
 * It repeats no claim about the payment: the page's title is the state, taken
 * from the order. What comes next is said only for an order that is paid, and
 * only what is known: the carrier's estimate when there is one, never a date.
 */
export function OrderReceipt({
  order,
  copy,
  summaryCopy,
  giftCopy,
  localeTag,
  addressLine,
}: {
  order: Order;
  copy: ReceiptCopy;
  summaryCopy: SummaryCopy;
  /** `dict.offer.line`. */
  giftCopy: { tag: string; price: string };
  localeTag: string;
  addressLine: string;
}) {
  const when = (iso: string) =>
    new Intl.DateTimeFormat(localeTag, {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: siteConfig.market.timeZone,
    }).format(new Date(iso));
  const waits = hasMadeToOrder(order.lines);
  const estimate = deliveryEstimate(order.delivery, summaryCopy, waits);

  return (
    <div className={styles.record}>
      <div className={styles.column}>
        <section className={styles.reference} aria-labelledby="receipt-reference">
          <h2 id="receipt-reference">{copy.referenceLabel}</h2>
          {/* The number a customer reads over the phone: selectable in one
              gesture, and the largest thing beside it. */}
          <p className={styles.number}>{order.id}</p>
          <p>{copy.referenceNote}</p>
          <p>{copy.placedLabel.replace("{date}", when(order.createdAt))}</p>
        </section>

        {order.state === "paid" ? (
          <section aria-labelledby="receipt-next">
            <h2 id="receipt-next">{copy.nextSteps.title}</h2>
            <ol className={styles.next}>
              <li>{waits ? copy.nextSteps.prepareMadeToOrder : copy.nextSteps.prepare}</li>
              <li>{copy.nextSteps.ship}</li>
              {estimate ? (
                /* Mid-sentence here; everywhere else the estimate stands alone. */
                <li>{copy.nextSteps.arrive.replace("{estimate}", estimate.toLowerCase())}</li>
              ) : null}
            </ol>
          </section>
        ) : null}

        <section aria-labelledby="receipt-shipping">
          <h2 id="receipt-shipping">{copy.shipping}</h2>
          <p>{order.shipping.recipient}</p>
          <p>{addressLine}</p>
        </section>

        <section aria-labelledby="receipt-contact">
          <h2 id="receipt-contact">{copy.contact}</h2>
          <p>{order.contact.name}</p>
          <p>{order.contact.email}</p>
          <p>{formatPhoneDisplay(order.contact.phone)}</p>
        </section>

        {/*
         * Printed only when something was actually accepted, so an order
         * placed before a declaration existed does not grow one in hindsight.
         *
         * THIS IS THE CUSTOMER'S COPY OF THE EVIDENCE: the sentence that was
         * accepted, and when. The order record holds `id@version`.
         */}
        {order.acknowledged.length > 0 ? (
          <section aria-labelledby="receipt-acknowledged">
            <h2 id="receipt-acknowledged">{copy.acknowledgedLabel}</h2>
            {order.acknowledged.map((ack) => (
              <div key={`${ack.id}@${ack.version}`} className={styles.acknowledged}>
                <p>{copy.declarations[ack.id] ?? `${ack.id}, v${ack.version}`}</p>
                <p className={styles.muted}>
                  {copy.acknowledgedOn.replace("{date}", when(ack.acceptedAt))}
                </p>
              </div>
            ))}
          </section>
        ) : null}
      </div>

      <section className={styles.order} aria-labelledby="receipt-order">
        <h2 id="receipt-order">{copy.order}</h2>
        <OrderLines
          lines={order.lines}
          gifts={order.gifts ?? []}
          giftCopy={giftCopy}
          madeToOrder={summaryCopy.madeToOrder}
          localeTag={localeTag}
        />
        <OrderTotals
          subtotal={order.totals.subtotal}
          shipping={order.totals.shipping}
          delivery={order.delivery}
          waits={waits}
          copy={summaryCopy}
          localeTag={localeTag}
        />
        <p className={styles.muted}>
          {summaryCopy.note}
          {tierOf(order.delivery) === "priority" ? ` ${copy.shippingUpgrade}` : ""}
        </p>
      </section>
    </div>
  );
}
