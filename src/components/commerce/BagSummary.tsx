"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { ValueRoll } from "@/components/motion/ValueRoll";
import { formatPrice } from "@/data/commerce/format";
import { ORDER_LIMITS } from "@/data/commerce/limits";
import { useBag, type BagLine } from "@/domain/bag";
import { bagDelivery } from "@/domain/bag/facts";
import {
  getServerSummaryRequest,
  getSummaryRequest,
  subscribeSummary,
  type SummaryRequest,
} from "@/domain/bag/summary";
import { giftsFor } from "@/domain/gift";
import { holdPage } from "@/lib/holdPage";

import { BagChangesNote, type BagChangesCopy } from "./BagChangesNote";
import styles from "./BagSummary.module.css";
import { useBagFacts } from "./useBagFacts";
import { useCheckout } from "./useCheckout";

import type { Availability } from "@/data/commerce";
import type { Locale } from "@/i18n/config";

export interface BagSummaryCopy extends BagChangesCopy {
  heading: string;
  empty: string;
  added: string;
  addedMany: string;
  close: string;
  keepShopping: string;
  fullBag: string;
  availability: Record<Availability, string>;
  /** "Sobre pedido: llega en unas 2 semanas", beside the line it is true of. */
  madeToOrder: string;
  each: string;
  remove: string;
  removed: string;
  undo: string;
  decrease: string;
  increase: string;
  gift: { name: string; price: string };
  shipping: string;
  shippingFree: string;
  delivery: string;
  /** The general times, and the one that replaces them for a made-to-order bag. */
  deliveryGeneral: string;
  deliveryMadeToOrder: { title: string; body: string };
  total: string;
  totalsNote: string;
  condition: string;
  checkout: string;
  checkoutBusy: string;
  unchecked: string;
}

/**
 * THE BAG'S SUMMARY — opened by adding something, over whatever page that was
 * (PED-01: "sin exigir otro clic en Ver carrito"). Everything a customer decides
 * with is here and can be changed here: each line with its presentation, how
 * many, whether it is on the shelf; the free water; shipping; when it arrives;
 * the total in MXN. From here one press goes on to the order.
 *
 * Mounted once, in the header, so any page's control can open it
 * (`domain/bag/summary`). `/carrito` is the same bag with a page to itself, and
 * what the header's "Carrito" leads to.
 */
export function BagSummary({
  copy,
  productBase,
  bagHref,
  locale,
  localeTag,
}: {
  copy: BagSummaryCopy;
  productBase: string;
  bagHref: string;
  locale: Locale;
  localeTag: string;
}) {
  const request = useSyncExternalStore(
    subscribeSummary,
    getSummaryRequest,
    getServerSummaryRequest,
  );
  const pathname = usePathname();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);

  /* Opened by a press, so it is told to the dialog and not derived: it may be
     asked for again, for something else, while this page is still the same. */
  const handled = useRef<number | null>(null);
  useEffect(() => {
    const box = dialog.current;
    if (!box || !request || handled.current === request.key) return;
    handled.current = request.key;
    if (!box.open) box.showModal();
    setOpen(true);
    title.current?.focus();
  }, [request]);

  useEffect(() => (open ? holdPage() : undefined), [open]);

  /* Following a link out of it leaves it behind. */
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={() => setOpen(false)}
      onClick={(event) => {
        /* The dialog is the whole window: a press outside the panel closes it. */
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className={styles.panel}>
        <header className={styles.head}>
          <h2 ref={title} id={titleId} className={styles.title} tabIndex={-1}>
            {copy.heading}
          </h2>
          <button
            type="button"
            className={styles.close}
            aria-label={copy.close}
            onClick={() => dialog.current?.close()}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 3 10 10m0-10L3 13" />
            </svg>
          </button>
        </header>
        {open && request ? (
          <Contents
            key={request.key}
            request={request}
            copy={copy}
            productBase={productBase}
            bagHref={bagHref}
            locale={locale}
            localeTag={localeTag}
            onClose={() => dialog.current?.close()}
          />
        ) : null}
      </div>
    </dialog>
  );
}

function Contents({
  request,
  copy,
  productBase,
  bagHref,
  locale,
  localeTag,
  onClose,
}: {
  request: SummaryRequest;
  copy: BagSummaryCopy;
  productBase: string;
  bagHref: string;
  locale: Locale;
  localeTag: string;
  onClose: () => void;
}) {
  const { bag, totals, add, setQuantity, remove } = useBag();
  const { facts, failed, changes } = useBagFacts(true);
  const { busy, start } = useCheckout(locale);
  const [removed, setRemoved] = useState<BagLine | null>(null);

  const money = (amount: number) => formatPrice({ amount, currency: "MXN" }, localeTag);
  const gifts = giftsFor(bag.lines, locale);
  const stock = bag.lines.map((line) => facts[line.variantId]?.stock);
  const delivery = bagDelivery(stock);
  /* Not the same as still asking, which says nothing. */
  const unchecked = !delivery && (failed || stock.includes("unchecked"));
  const added = bag.lines.filter((line) => request.variantIds.includes(line.variantId));

  const message = removed
    ? copy.removed.replace("{name}", removed.name)
    : added.length === 1
      ? copy.added
          .replace("{name}", added[0].name)
          .replace("{presentation}", added[0].presentation.split(" · ")[0])
      : added.length > 1
        ? copy.addedMany.replace("{n}", String(added.length))
        : "";

  return (
    <>
      <div className={styles.body}>
        <div className={styles.status} role="status">
          {message}
          {removed ? (
            <button
              type="button"
              className={styles.undo}
              onClick={() => {
                const { quantity, ...line } = removed;
                add(line, quantity);
                setRemoved(null);
              }}
            >
              {copy.undo}
            </button>
          ) : null}
        </div>
        <BagChangesNote changes={changes} copy={copy} money={money} />

        {bag.count === 0 ? (
          <p className={styles.empty}>{copy.empty}</p>
        ) : (
          <ul className={styles.lines}>
            {bag.lines.map((line) => {
              const fact = facts[line.variantId];
              const image = fact?.image ?? request.images[line.variantId] ?? null;
              return (
                <li key={line.variantId} className={styles.line}>
                  <span className={styles.picture}>
                    {image ? (
                      <Image src={image} alt="" width={548} height={1347} sizes="3rem" />
                    ) : null}
                  </span>
                  <div className={styles.record}>
                    <Link href={`${productBase}/${line.slug}`} className={styles.name}>
                      {line.name}
                    </Link>
                    <p>{line.presentation}</p>
                    {fact?.stock && fact.stock !== "unchecked" ? (
                      <p>
                        {fact.stock === "made-to-order"
                          ? copy.madeToOrder
                          : copy.availability[fact.stock]}
                      </p>
                    ) : null}
                  </div>
                  <p className={styles.cost}>
                    <strong>{money(line.unitPrice.amount * line.quantity)}</strong>
                    {line.quantity > 1 ? (
                      <span>
                        {money(line.unitPrice.amount)} {copy.each}
                      </span>
                    ) : null}
                  </p>
                  <div className={styles.controls}>
                    <div className={styles.stepper}>
                      <button
                        type="button"
                        onClick={() => setQuantity(line.variantId, line.quantity - 1)}
                        disabled={line.quantity <= ORDER_LIMITS.min}
                        aria-label={`${copy.decrease}: ${line.name}, ${line.presentation}`}
                      >
                        −
                      </button>
                      <output aria-live="polite">{line.quantity}</output>
                      <button
                        type="button"
                        onClick={() => setQuantity(line.variantId, line.quantity + 1)}
                        disabled={line.quantity >= ORDER_LIMITS.max}
                        aria-label={`${copy.increase}: ${line.name}, ${line.presentation}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className={styles.remove}
                      onClick={() => {
                        setRemoved(line);
                        remove(line.variantId);
                      }}
                      aria-label={`${copy.remove}: ${line.name}, ${line.presentation}`}
                    >
                      {copy.remove}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className={styles.foot}>
        {bag.count > 0 ? (
          <>
            <dl className={styles.totals}>
              {gifts.map((gift) => (
                <div key={gift.variantId}>
                  <dt>
                    {copy.gift.name}
                    {gift.quantity > 1 ? ` × ${gift.quantity}` : ""}
                  </dt>
                  <dd>{copy.gift.price}</dd>
                </div>
              ))}
              <div>
                <dt>{copy.shipping}</dt>
                <dd>{copy.shippingFree}</dd>
              </div>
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
                  <ValueRoll value={formatPrice(totals.total, localeTag)} /> MXN
                </dd>
              </div>
            </dl>
            {unchecked ? <p className={styles.note}>{copy.unchecked}</p> : null}
            <button
              type="button"
              className={styles.checkout}
              onClick={() => start(bag.lines)}
              disabled={busy}
              aria-busy={busy || undefined}
            >
              {busy ? copy.checkoutBusy : copy.checkout}
            </button>
          </>
        ) : null}
        <div className={styles.more}>
          <button type="button" onClick={onClose}>
            {copy.keepShopping}
          </button>
          {bag.count > 0 ? <Link href={bagHref}>{copy.fullBag}</Link> : null}
        </div>
        {bag.count > 0 ? (
          <p className={styles.note}>
            {copy.totalsNote} {copy.condition}.
          </p>
        ) : null}
      </footer>
    </>
  );
}
