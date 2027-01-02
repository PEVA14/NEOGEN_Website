"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { ValueRoll } from "@/components/motion/ValueRoll";
import { formatPrice } from "@/data/commerce/format";
import { ORDER_LIMITS } from "@/data/commerce/limits";
import { useBag, type BagLine } from "@/domain/bag";
import { bagDelivery } from "@/domain/bag/facts";
import { giftsFor } from "@/domain/gift";
import { prefersReducedMotion } from "@/lib/reducedMotion";

import { BagChangesNote, type BagChangesCopy } from "./BagChangesNote";
import { bayGrid, type Bay } from "./bayGrid";
import { Ledge, Standing } from "./Ledge";
import { useBagFacts } from "./useBagFacts";
import { useCheckout } from "./useCheckout";

import type { StockState } from "@/domain/bag/facts";
import type { Locale } from "@/i18n/config";
import type { CSSProperties, ReactNode } from "react";

import styles from "./BagLines.module.css";

export interface BagCopy extends BagChangesCopy {
  heading: string;
  /** "{n} artículo" / "{n} artículos". */
  items: { one: string; many: string };
  empty: string;
  emptyNote: string;
  browse: string;
  /** "cada uno". */
  each: string;
  /** "Sobre pedido: llega en unas 2 semanas". */
  madeToOrder: string;
  remove: string;
  /** "Quitaste {name}." */
  removed: string;
  undo: string;
  decrease: string;
  increase: string;
  summary: string;
  shipping: string;
  shippingFree: string;
  /** When the whole of it arrives. */
  delivery: string;
  deliveryGeneral: string;
  deliveryMadeToOrder: { title: string; body: string };
  /** Instead of a time, when the shelf could not be read. */
  unchecked: string;
  total: string;
  /** The free water. */
  gift: { name: string; price: string; count: string };
  checkout: string;
  checkoutBusy: string;
  checkoutPending: string;
  totalsNote: string;
}

/**
 * THE BAG.
 *
 * What was chosen, standing on one ledge: each line is a bay with its own
 * vials, the quantity adds or takes one away, and the free water stands at the
 * end with everything else that will arrive (`domain/gift` counts it, so there
 * is nothing to add and nothing to forget).
 *
 * One client island covering the whole page body, because every part of it —
 * lines, quantities, totals, the free water — reads the same live state.
 */
export function BagLines({
  copy,
  pictures,
  madeToOrder,
  productBase,
  catalogHref,
  checkoutEnabled,
  localeTag,
  locale,
  notes,
}: {
  copy: BagCopy;
  /** Each presentation's cut-out, by variant id (`frontFile`). */
  pictures: Readonly<Record<string, string>>;
  /**
   * Presentations with nothing on the shelf, by variant id. A few minutes old at
   * most; checkout asks again, for the quantity in the bag. Null when the shelf
   * could not be read, which is not the same as having everything on it.
   */
  madeToOrder: readonly string[] | null;
  /** URL prefix for a product page — the slug is appended. */
  productBase: string;
  catalogHref: string;
  /** `bagEnabled()` — the commerce flag. NOT `paymentAvailable()`: entering
      checkout needs prices and a business decision, not a processor. */
  checkoutEnabled: boolean;
  /** BCP-47 tag for `Intl`. See `AddToBag` for why this is not a function. */
  localeTag: string;
  /** Locale code, so the server action knows where to redirect. */
  locale: Locale;
  /** The conditions of the sale, under the summary. */
  notes: ReactNode;
}) {
  const { bag, totals, hydrated, add, setQuantity, remove } = useBag();
  const { busy: handingOff, start } = useCheckout(locale);
  /** The last line whose count grew, and what it was: its new vials are set down. */
  const [grown, setGrown] = useState<{ id: string; from: number; gift: number } | null>(null);
  const [removed, setRemoved] = useState<BagLine | null>(null);

  /*
   * THE PHONE'S BAR: the total and the action stay at hand while the summary
   * is off screen, and leave when it arrives, so there is only ever one.
   */
  const action = useRef<HTMLButtonElement>(null);
  const [actionInView, setActionInView] = useState(true);
  const filled = hydrated && bag.count > 0;
  /* Today's prices and stock: fresher than this page, and the bag's own. */
  const { facts, changes } = useBagFacts(filled);
  useEffect(() => {
    const el = action.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setActionInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [filled]);

  const handoff = () => start(bag.lines);

  const undo = removed ? (
    <p className={styles.removed}>
      {copy.removed.replace("{name}", removed.name)}{" "}
      <button
        type="button"
        onClick={() => {
          const { quantity, ...line } = removed;
          crossfade(() => {
            add(line, quantity);
            setRemoved(null);
          });
        }}
      >
        {copy.undo}
      </button>
    </p>
  ) : null;

  /*
   * Before hydration the bag is unknown, not empty. Announcing "your bag is
   * empty" during that window is simply false for anyone who has one, so the
   * page holds the ledge and says nothing else.
   */
  if (!hydrated) {
    return (
      <div aria-busy="true">
        <h1 className={styles.heading} id="bag-title">
          {copy.heading}
        </h1>
        <Ledge className={styles.waiting} />
      </div>
    );
  }

  if (bag.count === 0) {
    return (
      <Ledge
        className={styles.empty}
        words={
          <div className={styles.emptyWords}>
            <div role="status">{undo}</div>
            <h1 className={styles.emptyTitle} id="bag-title">
              {copy.empty}
            </h1>
            <p className={styles.emptyNote}>{copy.emptyNote}</p>
            <Link href={catalogHref} className={styles.browse}>
              {copy.browse}
            </Link>
          </div>
        }
      />
    );
  }

  const gifts = giftsFor(bag.lines, locale);
  const bays = bayGrid(bag.lines.length + gifts.length);
  const money = (amount: number) => formatPrice({ amount, currency: "MXN" }, localeTag);

  const stockOf = ({ variantId }: BagLine): StockState => {
    const fact = facts[variantId];
    if (fact) return fact.stock;
    if (!madeToOrder) return "unchecked";
    return madeToOrder.includes(variantId) ? "made-to-order" : null;
  };
  const delivery = bagDelivery(bag.lines.map(stockOf));

  const change = (line: BagLine, quantity: number) => {
    setGrown(
      quantity > line.quantity
        ? { id: line.variantId, from: line.quantity, gift: gifts[0]?.quantity ?? 0 }
        : null,
    );
    setRemoved(null);
    setQuantity(line.variantId, quantity);
  };

  return (
    <div className={styles.bag}>
      <div className={styles.head}>
        <h1 className={styles.heading} id="bag-title">
          {copy.heading}
        </h1>
        <p className={styles.count}>
          {(bag.count === 1 ? copy.items.one : copy.items.many).replace("{n}", String(bag.count))}
        </p>
        <div role="status" className={styles.status}>
          {undo}
        </div>
      </div>

      <BagChangesNote changes={changes} copy={copy} money={money} />

      <div className={styles.layout}>
        <ul className={styles.bays}>
          {bag.lines.map((line, i) => (
            <li key={line.variantId} className={styles.bay} style={place(bays[i])}>
              <Link
                href={`${productBase}/${line.slug}`}
                className={styles.stage}
                tabIndex={-1}
                aria-hidden="true"
              >
                <Standing
                  image={pictures[line.variantId] ?? null}
                  slug={line.slug}
                  count={line.quantity}
                  arriveFrom={grown?.id === line.variantId ? grown.from : undefined}
                  sizes="7rem"
                />
              </Link>

              <div className={styles.record}>
                <Link href={`${productBase}/${line.slug}`} className={styles.name}>
                  {line.name}
                </Link>
                <p className={styles.meta}>{line.presentation}</p>
                {stockOf(line) === "made-to-order" ? (
                  <p className={styles.meta}>{copy.madeToOrder}</p>
                ) : null}
                <p className={styles.price}>
                  <ValueRoll value={money(line.unitPrice.amount * line.quantity)} />
                </p>
                <p className={styles.meta}>
                  {line.quantity > 1 ? `${money(line.unitPrice.amount)} ${copy.each}` : "\u00a0"}
                </p>

                <div className={styles.controls}>
                  <div className={styles.stepper}>
                    <button
                      type="button"
                      onClick={() => change(line, line.quantity - 1)}
                      disabled={line.quantity <= ORDER_LIMITS.min}
                      aria-label={`${copy.decrease} — ${line.name}`}
                    >
                      −
                    </button>
                    <output aria-live="polite">{line.quantity}</output>
                    <button
                      type="button"
                      onClick={() => change(line, line.quantity + 1)}
                      disabled={line.quantity >= ORDER_LIMITS.max}
                      aria-label={`${copy.increase} — ${line.name}`}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className={styles.remove}
                    onClick={() =>
                      crossfade(() => {
                        setGrown(null);
                        setRemoved(line);
                        remove(line.variantId);
                      })
                    }
                    aria-label={`${copy.remove} — ${line.name}`}
                  >
                    {copy.remove}
                  </button>
                </div>
              </div>
            </li>
          ))}

          {gifts.map((gift, i) => (
            <li
              key={`gift-${gift.variantId}`}
              className={styles.bay}
              style={place(bays[bag.lines.length + i])}
              data-gift=""
            >
              <div className={styles.stage}>
                <Standing
                  image={pictures[gift.variantId] ?? null}
                  slug={gift.slug}
                  count={gift.quantity}
                  arriveFrom={grown && grown.gift > 0 ? grown.gift : undefined}
                  sizes="7rem"
                />
              </div>
              <div className={styles.record}>
                <p className={styles.name}>{gift.name}</p>
                <p className={styles.meta}>{gift.presentation}</p>
                <p className={styles.price}>{copy.gift.price}</p>
                <p className={styles.meta} aria-live="polite">
                  {copy.gift.count.replace("{n}", String(gift.quantity))}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <section className={styles.summary} aria-labelledby="bag-summary">
          <h2 className={styles.summaryTitle} id="bag-summary">
            {copy.summary}
          </h2>

          <dl className={styles.totals}>
            {gifts.map((gift) => (
              <div key={gift.variantId}>
                <dt>{copy.gift.name}</dt>
                <dd>{copy.gift.price}</dd>
              </div>
            ))}
            <div>
              <dt>{copy.shipping}</dt>
              <dd>{copy.shippingFree}</dd>
            </div>
            {/* One made-to-order line and all of it waits: that time is the
                one said, never the general one (owner, January 2027). */}
            {delivery ? (
              <div className={styles.delivery}>
                <dt>{copy.delivery}</dt>
                <dd>
                  {delivery === "made-to-order" ? (
                    <>
                      {copy.deliveryMadeToOrder.title}
                      <span>{copy.deliveryMadeToOrder.body}</span>
                    </>
                  ) : (
                    <span>{copy.deliveryGeneral}</span>
                  )}
                </dd>
              </div>
            ) : null}
            <div className={styles.grand}>
              <dt>{copy.total}</dt>
              <dd>
                <ValueRoll value={formatPrice(totals.total, localeTag)} />
              </dd>
            </div>
          </dl>

          {delivery ? null : <p className={styles.note}>{copy.unchecked}</p>}
          <button
            ref={action}
            type="button"
            className={styles.checkout}
            onClick={handoff}
            disabled={!checkoutEnabled || handingOff}
            aria-busy={handingOff || undefined}
          >
            {handingOff ? copy.checkoutBusy : copy.checkout}
          </button>

          <p className={styles.note}>{checkoutEnabled ? copy.totalsNote : copy.checkoutPending}</p>
          {notes}
        </section>
      </div>

      {checkoutEnabled ? (
        <div className={styles.bar} data-shown={actionInView ? undefined : ""} inert={actionInView}>
          <p className={styles.barTotal}>
            {copy.total}
            <strong>
              <ValueRoll value={formatPrice(totals.total, localeTag)} />
            </strong>
          </p>
          <button
            type="button"
            className={styles.checkout}
            onClick={handoff}
            disabled={handingOff}
            aria-busy={handingOff || undefined}
          >
            {handingOff ? copy.checkoutBusy : copy.checkout}
          </button>
        </div>
      ) : null}
    </div>
  );
}

const place = (bay: Bay) =>
  ({
    "--cols": bay.wide.cols,
    "--col": bay.wide.col,
    "--span": bay.wide.span,
    "--cols-m": bay.medium.cols,
    "--col-m": bay.medium.col,
    "--span-m": bay.medium.span,
  }) as CSSProperties;

/**
 * A line leaving (or coming back) changes the whole ledge, so the ledge
 * crossfades to its new arrangement where the browser can do it, and simply
 * changes where it cannot. Never waits, and a second change interrupts it.
 */
function crossfade(update: () => void) {
  if (!document.startViewTransition || prefersReducedMotion()) return update();
  document.startViewTransition(() => flushSync(update));
}
