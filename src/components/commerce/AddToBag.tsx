"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { NeogenMark } from "@/components/brand/NeogenMark";
import { useIndicator } from "@/components/motion/useIndicator";
import { ValueRoll } from "@/components/motion/ValueRoll";
import { Mono } from "@/components/typography";
import { ORDER_LIMITS } from "@/data/commerce/limits";
import { formatPrice } from "@/data/commerce/format";
import { useBag } from "@/domain/bag";
import { giftUnits } from "@/domain/gift";

import { AddedToBag, type AddedCopy, type AddedItem } from "./AddedToBag";
import { PackageContents, type PackageContentsCopy, type PackageGift } from "./PackageContents";
import {
  addressedPresentation,
  addressPresentation,
  intendedPresentation,
} from "./presentationIntent";
import styles from "./AddToBag.module.css";

import type { Availability, Money } from "@/data/commerce";

export interface AddToBagVariant {
  variantId: string;
  presentation: string;
  /** This presentation's vial, cut out: what the package list pictures. */
  image?: string | null;
  /**
   * What one pack holds — "· 1 vial". Shown under the price and carried
   * into the bag line, because the price is for the pack, not for one vial.
   */
  pack?: string | null;
  price: Money | null;
  availability: Availability | null;
}

export interface AddToBagCopy {
  variantLabel: string;
  quantityLabel: string;
  /** "Precio" for one vial, "Total" once there are more. */
  priceLabel: string;
  totalLabel: string;
  /** "por vial". */
  perVial: string;
  /** "IVA incluido". */
  tax: string;
  /** For a presentation the catalogue lists without a price. */
  noPrice: string;
  add: string;
  added: string;
  /** Rendered instead of the button when purchasing is switched off. */
  unavailable: string;
  decrease: string;
  increase: string;
  availability: Record<Availability, string>;
  /** "Sobre pedido: llega en unas 2 semanas", said before adding it. */
  madeToOrder: string;
  soldOut: string;
  /** The confirmation beside the bag. */
  confirmation: AddedCopy;
}

/**
 * PRESENTATION → PRICE → QUANTITY + ADD TO BAG → WHAT IT INCLUDES.
 *
 * The commerce block, and the only client island on a product page. It owns
 * the selected presentation because price and availability both follow from it
 * — a server component cannot express "the price of whichever one you picked".
 *
 * EVERY PRESENTATION SHOWS ITS OWN PRICE, so comparing them takes no taps. The
 * selected one's TOTAL is the loudest thing here: for the quantity chosen,
 * with the price of one vial beside it.
 *
 * `enabled` is the master switch, passed from the server so the decision is
 * made once (`paymentAvailable()`) rather than re-derived in the browser.
 * With it false the control renders the real architecture in a stated,
 * non-clickable form — never a live-looking button that silently does nothing.
 */
export function AddToBag({
  slug,
  name,
  variants,
  copy,
  enabled,
  localeTag,
  gift,
  contents,
}: {
  slug: string;
  name: string;
  variants: readonly AddToBagVariant[];
  copy: AddToBagCopy;
  enabled: boolean;
  /**
   * BCP-47 tag for `Intl`. A TAG, not a formatter: functions do not cross the
   * server/client boundary, and importing the price map to get one would ship
   * 147 prices to the browser.
   */
  localeTag: string;
  /** The free water that comes with each vial; null where none does. */
  gift: PackageGift | null;
  contents: PackageContentsCopy;
}) {
  const groupId = useId();
  /* The presentation the opened card was showing, else the first. */
  const [selectedId, setSelectedId] = useState(
    () => intendedPresentation(variants.map((v) => v.variantId)) ?? variants[0]?.variantId ?? "",
  );
  const [quantity, setQuantity] = useState<number>(ORDER_LIMITS.min);
  const [justAdded, setJustAdded] = useState(false);
  const [addedItem, setAddedItem] = useState<AddedItem | null>(null);
  const { add } = useBag();
  const blockRef = useRef<HTMLDivElement>(null);
  /*
   * THE DOCK — mobile only. Once the buy box has scrolled up out of view, a
   * slim bar with the selected presentation, its price and the same action
   * holds the bottom edge, so a long product page never strands the reader
   * away from the one thing it sells. Only while the bag is enabled: a dock
   * offering a disabled button would be a permanent reminder of nothing.
   */
  const [docked, setDocked] = useState(false);
  const browser = useBrowser();
  useEffect(() => {
    const el = blockRef.current;
    if (!el || !enabled || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setDocked(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled]);

  const selected = variants.find((v) => v.variantId === selectedId) ?? variants[0];

  /*
   * THE CHOICE TRAVELS, AND THE PRICE ANSWERS IT. One charcoal mark moves to
   * the presentation chosen (rather than one chip going dark as another goes
   * light), and the price rolls to its new figure in the direction it moved —
   * a bigger presentation reads as the price going up (`ValueRoll`). Never on
   * first paint: both are simply there.
   */
  const optionsRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  useIndicator(optionsRef, markRef, "label:has(input:checked)", selectedId);

  /*
   * A reload, a shared link or the back button: the address says which
   * presentation. Chosen by its own radio, so everything that follows the buy
   * box — the live label, the gallery — hears it as any other choice.
   */
  const ids = variants.map((v) => v.variantId).join(" ");
  useEffect(() => {
    const known = ids.split(" ");
    if (intendedPresentation(known)) return;
    const wanted = addressedPresentation(known);
    if (!wanted || wanted === known[0]) return;
    const frame = requestAnimationFrame(() => {
      const radios = optionsRef.current?.querySelectorAll<HTMLInputElement>("input[type=radio]");
      [...(radios ?? [])].find((radio) => radio.value === wanted)?.click();
    });
    return () => cancelAnimationFrame(frame);
  }, [ids]);
  const addressed = useRef(false);
  useEffect(() => {
    const known = ids.split(" ");
    /* The first pass writes only what a card chose: a wanted address is read above. */
    if (!addressed.current) {
      addressed.current = true;
      if (!intendedPresentation(known)) return;
    }
    addressPresentation(selectedId, selectedId === known[0]);
  }, [ids, selectedId]);

  const total: Money | null = selected?.price
    ? { ...selected.price, amount: selected.price.amount * quantity }
    : null;
  const priced = variants.some((variant) => variant.price);
  const soldOut = selected?.availability === "unavailable";
  const madeToOrder = selected?.availability === "made-to-order";
  const canAdd = enabled && Boolean(selected?.price) && !soldOut;

  const step = (delta: number) =>
    setQuantity((q) => Math.min(ORDER_LIMITS.max, Math.max(ORDER_LIMITS.min, q + delta)));

  const onAdd = () => {
    if (!canAdd || !selected?.price) return;
    add(
      {
        variantId: selected.variantId,
        slug,
        name,
        presentation: selected.pack
          ? `${selected.presentation} · ${selected.pack}`
          : selected.presentation,
        unitPrice: selected.price,
      },
      quantity,
    );
    /*
     * Back to one. The quantity has been committed, and carrying it over means
     * the next add silently repeats it — someone who adds 3 of one strength
     * and then clicks again on another gets 3 of that too.
     */
    setQuantity(ORDER_LIMITS.min);
    /*
     * The button answers where the finger is; `AddedToBag` shows what went in
     * and where to find it (purchase redesign, 2026-12-31: a button that only
     * changed its word left people looking for their bag).
     */
    setAddedItem((last) => ({
      key: (last?.key ?? 0) + 1,
      slug,
      name,
      presentation: selected.presentation,
      image: selected.image ?? null,
      quantity,
    }));
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2000);
  };

  if (variants.length === 0) return null;

  const priceOf = (variant: AddToBagVariant) =>
    variant.availability === "unavailable"
      ? copy.soldOut
      : variant.price
        ? formatPrice(variant.price, localeTag)
        : copy.noPrice;

  return (
    <div className={styles.block} ref={blockRef}>
      {variants.length > 1 ? (
        <fieldset className={styles.variants}>
          <legend className={styles.legend}>
            {copy.variantLabel}: <strong>{selected?.presentation}</strong>
          </legend>
          <div
            className={styles.options}
            ref={optionsRef}
            /* "200 mg / 10 ml" needs a wider card than "5 mg". */
            data-long={variants.some((v) => v.presentation.length > 10) ? "" : undefined}
          >
            <span ref={markRef} className={styles.mark} aria-hidden="true" />
            {variants.map((variant) => (
              <label
                key={variant.variantId}
                className={styles.variant}
                data-availability={variant.availability ?? undefined}
              >
                <input
                  type="radio"
                  name={`variant-${groupId}`}
                  value={variant.variantId}
                  checked={variant.variantId === selectedId}
                  onChange={() => setSelectedId(variant.variantId)}
                />
                <span className={styles.strength}>{variant.presentation}</span>
                <span className={styles.optionPrice}>{priceOf(variant)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p className={styles.legend}>
          {copy.variantLabel}: <strong>{variants[0].presentation}</strong>
        </p>
      )}

      <div className={styles.price}>
        <span className={styles.priceLabel}>
          {quantity > 1 ? copy.totalLabel : copy.priceLabel}
        </span>
        {total && selected?.price ? (
          <>
            {/* `data-price-value`: a world may set its price in its own material. */}
            <span className={styles.priceValue} data-price-value="">
              <ValueRoll value={formatPrice(total, localeTag)} />
            </span>
            <span className={styles.priceNote}>
              {quantity > 1
                ? `${quantity} × ${formatPrice(selected.price, localeTag)} ${copy.perVial}`
                : copy.perVial}{" "}
              · {copy.tax}
            </span>
          </>
        ) : (
          <span className={styles.noPrice}>{copy.noPrice}</span>
        )}
        {selected?.availability ? (
          <span className={styles.availability} data-availability={selected.availability}>
            {madeToOrder ? copy.madeToOrder : copy.availability[selected.availability]}
          </span>
        ) : null}
      </div>

      {/* Listed without a price, nothing here can be bought: no controls. */}
      {priced ? (
        <div className={styles.purchase}>
          <div className={styles.stepper} role="group" aria-label={copy.quantityLabel}>
            <button
              type="button"
              className={styles.step}
              onClick={() => step(-1)}
              disabled={quantity <= ORDER_LIMITS.min}
              aria-label={copy.decrease}
            >
              −
            </button>
            {/* A live region: a screen reader hears the new number without
              the focused button's own label changing. */}
            <output className={styles.count} aria-live="polite">
              {quantity}
            </output>
            <button
              type="button"
              className={styles.step}
              onClick={() => step(1)}
              disabled={quantity >= ORDER_LIMITS.max}
              aria-label={copy.increase}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className={styles.add}
            onClick={onAdd}
            disabled={!canAdd}
            data-added={justAdded ? "true" : undefined}
          >
            {soldOut ? copy.soldOut : justAdded ? <Added label={copy.added} /> : copy.add}
          </button>
        </div>
      ) : null}

      {!enabled ? <p className={styles.note}>{copy.unavailable}</p> : null}

      {priced ? (
        <PackageContents
          name={name}
          presentation={selected?.presentation ?? ""}
          image={selected?.image ?? null}
          quantity={quantity}
          gift={gift}
          giftQuantity={giftUnits([{ slug, quantity }])}
          /* The days to each city are for what is on the shelf. */
          copy={madeToOrder ? { ...contents, estimate: copy.madeToOrder } : contents}
        />
      ) : null}

      {/*
       * The dock belongs to the viewport, so it is rendered at the end of the
       * body. Inside the page it inherited whatever stacking context its
       * ancestors made — the bench's `isolation: isolate` kept it under every
       * positioned element further down (the profile's cited sentences), which
       * painted over it on a phone and took its taps. After hydration only:
       * it is never docked before then.
       */}
      {enabled && priced && browser
        ? createPortal(
            <AddedToBag item={addedItem} copy={copy.confirmation} raised={docked} />,
            document.body,
          )
        : null}
      {enabled && priced && browser
        ? createPortal(
            <div className={styles.dock} data-docked={docked ? "true" : undefined} inert={!docked}>
              <div className={styles.dockRecord}>
                <span className={styles.dockName}>{name}</span>
                <Mono size="2xs" className={styles.dockMeta}>
                  {selected?.presentation}
                  {selected?.pack ? ` · ${selected.pack}` : ""}
                  {quantity > 1 ? ` × ${quantity}` : ""}
                </Mono>
              </div>
              {total ? (
                <span className={styles.dockPrice}>
                  <ValueRoll value={formatPrice(total, localeTag)} />
                </span>
              ) : null}
              <button
                type="button"
                className={styles.dockAdd}
                onClick={onAdd}
                disabled={!canAdd}
                data-added={justAdded ? "true" : undefined}
              >
                {soldOut ? copy.soldOut : justAdded ? <Added label={copy.added} /> : copy.add}
              </button>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

const noSubscription = () => () => {};

/** True once rendering in the browser (false on the server and in hydration). */
function useBrowser(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

/*
 * THE CONFIRMATION FORMS THE MARK. When a presentation joins the bag, the
 * word "Añadido" arrives with the NEOGEN mark forming beside it — the nodes,
 * then the connections closing — once, caused by the click, inside the two
 * seconds the confirmation already holds. Decorative: the word is the
 * message, and the button's text is what a screen reader hears.
 */
function Added({ label }: { label: string }) {
  return (
    <span className={styles.added}>
      <NeogenMark className={styles.addedMark} assemble="now" />
      {label}
    </span>
  );
}
