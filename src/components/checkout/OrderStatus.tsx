import { siteConfig } from "@/config/site";
import { formatPrice } from "@/data/commerce/format";
import { hasMadeToOrder } from "@/domain/fulfilment";

import { fillWeeks } from "./days";
import { OrderScene, SceneActions } from "./OrderScene";
import { OrderLines } from "./OrderSummary";

import styles from "./OrderRecord.module.css";

import type { CustomerView, Order, StepId } from "@/domain/order";

export interface OrderStatusCopy {
  referenceLabel: string;
  placedLabel: string;
  headline: Record<CustomerView["headline"], string>;
  body: Record<CustomerView["headline"], string>;
  steps: Record<StepId | "label" | "done" | "current" | "upcoming", string>;
  refund: { open: string; confirmed: string };
  /** A line sold without stock: its tag, and what it means until it ships. */
  madeToOrder: { tag: string; note: string };
  tracking: {
    title: string;
    carrier: string;
    number: string;
    link: string;
    newTab: string;
    none: string;
  };
  /** What a carrier exception means for the customer (D1), by reason. */
  exceptionDetail: Record<"delivery_attempt" | "at_branch" | "returning" | "carrier", string>;
  destination: string;
  items: string;
  total: string;
  payment: string;
  help: string;
  pay: string;
  paymentState: string;
}

/** What stands on the ledge, by state: vials, their carton, or both. */
const PACKED: readonly CustomerView["headline"][] = [
  "ready",
  "in_transit",
  "exception",
  "returned",
];
/** Paid and not yet packed: when "why so long?" is a fair question. */
const WAITING: readonly CustomerView["headline"][] = ["unpaid", "confirmed", "preparing"];
const WITH_CARTON: readonly CustomerView["headline"][] = [...PACKED, "preparing", "delivered"];

/**
 * FOLLOWING AN ORDER — mobile first, and only ever what the order says.
 *
 * The headline and the four steps come from `customerView`, which marks a
 * step done only from the order's own milestones: paying never shows a parcel
 * as shipped, and "ready to ship" is still "being prepared" to a customer.
 * Off the normal path there is no bar, only a sentence. Tracking appears when
 * a shipment has it — the carrier's link opens in a new tab with no referrer.
 *
 * No delivery date is computed or promised; the only estimate NEOGEN has is
 * the one the checkout already showed, and it lives on the receipt.
 */
export function OrderStatus({
  order,
  view,
  copy,
  giftCopy,
  localeTag,
  helpPhone,
  payHref,
  showPostalCode = true,
}: {
  order: Order;
  view: CustomerView;
  copy: OrderStatusCopy;
  /** `dict.offer.line`. */
  giftCopy: { tag: string; price: string };
  localeTag: string;
  helpPhone: { href: string; display: string };
  /** The payment step, for an owner whose order can still be paid. */
  payHref: string | null;
  /** False when the browser only looked the order up (`/rastrear`). */
  showPostalCode?: boolean;
}) {
  const date = (iso: string) =>
    new Intl.DateTimeFormat(localeTag, {
      dateStyle: "medium",
      timeZone: siteConfig.market.timeZone,
    }).format(new Date(iso));
  const { headline, shipment } = view;
  const packed = PACKED.includes(headline);
  /* The reason, when the carrier gave one, instead of the general sentence. */
  const body =
    headline === "exception" && shipment?.exception
      ? copy.exceptionDetail[shipment.exception]
      : copy.body[headline];

  return (
    <>
      <OrderScene
        title={copy.headline[headline]}
        titleId="order-status-title"
        lines={packed ? [] : order.lines}
        gifts={packed ? [] : (order.gifts ?? [])}
        carton={WITH_CARTON.includes(headline)}
      >
        <p>{body}</p>
        {WAITING.includes(headline) && hasMadeToOrder(order.lines) ? (
          <p>{fillWeeks(copy.madeToOrder.note)}</p>
        ) : null}
        {view.refund ? (
          <p>
            {view.refund.status === "confirmed"
              ? copy.refund.confirmed.replace(
                  "{amount}",
                  formatPrice(view.refund.amount, localeTag),
                )
              : copy.refund.open}
          </p>
        ) : null}
        {payHref ? (
          <SceneActions actions={[{ href: payHref, label: copy.pay, primary: true }]} />
        ) : null}
      </OrderScene>

      {view.steps ? (
        <ol className={styles.steps} aria-label={copy.steps.label}>
          {view.steps.map((step) => (
            <li
              key={step.id}
              className={styles.step}
              data-status={step.status}
              aria-current={step.status === "current" ? "step" : undefined}
            >
              <span className={styles.marker} aria-hidden="true" />
              <span className={styles.stepName}>{copy.steps[step.id]}</span>
              <span className={styles.stepMeta}>
                <span className="sr-only">{copy.steps[step.status]}. </span>
                {step.at ? (
                  date(step.at)
                ) : step.status === "current" ? (
                  <span aria-hidden="true">{copy.steps.current}</span>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      <div className={styles.record}>
        <div className={styles.column}>
          {view.steps || shipment ? (
            <section className={styles.tracking} aria-labelledby="status-tracking">
              <h2 id="status-tracking">{copy.tracking.title}</h2>
              {shipment?.trackingNumber ? (
                <>
                  <p className={styles.muted}>{copy.tracking.number}</p>
                  <p className={styles.number}>{shipment.trackingNumber}</p>
                </>
              ) : null}
              {shipment?.carrier ? (
                <p>
                  {copy.tracking.carrier}: {shipment.carrier}
                </p>
              ) : null}
              {!shipment?.carrier && !shipment?.trackingNumber ? <p>{copy.tracking.none}</p> : null}
              {shipment?.trackingUrl ? (
                <a
                  href={shipment.trackingUrl}
                  className={styles.action}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.tracking.link}
                  <span className="sr-only"> {copy.tracking.newTab}</span>
                </a>
              ) : null}
            </section>
          ) : null}

          <section className={styles.reference} aria-labelledby="status-reference">
            <h2 id="status-reference">{copy.referenceLabel}</h2>
            <p className={styles.number}>{order.id}</p>
            <p>{copy.placedLabel.replace("{date}", date(order.createdAt))}</p>
          </section>

          <p className={styles.help}>
            {copy.help} <a href={helpPhone.href}>{helpPhone.display}</a>
          </p>
        </div>

        <section className={styles.order} aria-labelledby="status-items">
          <h2 id="status-items">{copy.items}</h2>
          <OrderLines
            lines={order.lines}
            gifts={order.gifts ?? []}
            giftCopy={giftCopy}
            madeToOrder={copy.madeToOrder.tag}
          />
          <dl className={styles.facts}>
            <div>
              <dt>{copy.total}</dt>
              <dd>
                <strong>{formatPrice(order.totals.total, localeTag)}</strong>
              </dd>
            </div>
            <div>
              <dt>{copy.payment}</dt>
              <dd>{copy.paymentState}</dd>
            </div>
            <div>
              <dt>{copy.destination}</dt>
              <dd>
                {order.shipping.city}, {order.shipping.state}
                {showPostalCode ? `, ${order.shipping.postalCode}` : null}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
