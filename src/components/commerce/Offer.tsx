import Image from "next/image";

import { Container } from "@/components/primitives";
import { Mono } from "@/components/typography";
import { specimenFor } from "@/components/vial-transition/specimens";
import { siteConfig } from "@/config/site";
import { comesWithGift } from "@/domain/gift";

import styles from "./Offer.module.css";

import type { Dictionary } from "@/i18n/types";

/**
 * WHAT EVERY PURCHASE INCLUDES (owner, 2026-12-30: "que sea un sell-point
 * importante de la página"): shipping, and a free vial of bacteriostatic water.
 *
 * Three sizes of the same two facts, all from `dict.offer`:
 *
 *   BenefitsStrip  one line above the header, on every page
 *   OfferBand      the homepage's statement of it
 *   OfferNote      beside the price, where the decision is made
 *
 * The water is SHOWN, on its own label, because a picture of the thing says
 * "you get this" faster than the sentence does. On the homepage it stands in
 * the same late sun as the box (`scripts/photo/offer.mjs`): one room, two
 * pictures, the words on its bare wall. What it is for is never said:
 * the site gives no instructions for use.
 */
type OfferCopy = Dictionary["offer"];

export function BenefitsStrip({ copy }: { copy: OfferCopy }) {
  const items = [
    { full: copy.strip.shipping, short: copy.strip.shippingShort },
    { full: copy.strip.gift, short: copy.strip.giftShort },
  ];
  return (
    <aside
      className={styles.strip}
      aria-label={copy.label}
      data-benefits=""
      data-outside-checkout=""
    >
      <ul className={styles.stripList}>
        {items.map((item) => (
          <li key={item.full} className={styles.stripItem}>
            {/* One of the two is displayed; the other is `display: none`, so a
                screen reader hears it once. */}
            <span className={styles.full}>{item.full}</span>
            <span className={styles.short}>{item.short}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function GiftVial({ alt, sizes, className }: { alt: string; sizes: string; className: string }) {
  const vial = specimenFor(siteConfig.gift.slug);
  if (!vial) return null;
  return (
    <Image
      src={vial.specimen}
      alt={alt}
      width={vial.box.width}
      height={vial.box.height}
      sizes={sizes}
      className={className}
    />
  );
}

export function OfferBand({ copy, giftPrice }: { copy: OfferCopy; giftPrice: string | null }) {
  const { shipping, gift, title } = copy.band;
  return (
    <section className={styles.band} aria-labelledby="offer-title">
      <Container width="full">
        <Mono as="p" size="2xs" className={styles.eyebrow}>
          {copy.label}
        </Mono>
        <h2 id="offer-title" className={styles.title}>
          {title}
        </h2>
        <div className={styles.plates}>
          <div className={styles.plate}>
            <div className={styles.words}>
              <p className={styles.figure}>{shipping.figure}</p>
              <h3 className={styles.plateTitle}>{shipping.title}</h3>
              <p className={styles.body}>{shipping.body}</p>
            </div>
            <Image
              src="/images/home/offer-box-v1.webp"
              alt={shipping.alt}
              width={1800}
              height={1013}
              sizes="(min-width: 64rem) 56vw, 100vw"
              className={styles.picture}
            />
          </div>
          <div className={`${styles.plate} ${styles.gift}`}>
            <div className={styles.words}>
              <p className={styles.figure}>{gift.free}</p>
              <h3 className={styles.plateTitle}>{gift.title}</h3>
              <p className={styles.body}>{gift.body}</p>
              {giftPrice ? (
                <Mono as="p" size="2xs" className={styles.value}>
                  {gift.value.replace("{price}", giftPrice)}
                </Mono>
              ) : null}
            </div>
            <Image
              src="/images/home/offer-water-v1.webp"
              alt={gift.alt}
              width={1400}
              height={1120}
              sizes="(min-width: 64rem) 44vw, 100vw"
              className={styles.picture}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

/** `slug` is the product being sold: the waters come without another water. */
export function OfferNote({
  copy,
  giftPrice,
  slug,
}: {
  copy: OfferCopy;
  giftPrice: string | null;
  slug?: string;
}) {
  const withGift = slug === undefined || comesWithGift(slug);
  return (
    <ul className={styles.note} aria-label={copy.label}>
      {withGift ? (
        <li className={styles.noteItem}>
          <span className={styles.notePlate}>
            <GiftVial alt="" sizes="2.5rem" className={styles.noteVial} />
          </span>
          <span className={styles.noteText}>
            <strong>{copy.product.gift}</strong>
            {giftPrice ? <span>{copy.product.giftNote.replace("{price}", giftPrice)}</span> : null}
          </span>
        </li>
      ) : null}
      <li className={styles.noteItem}>
        <span className={styles.notePlate} aria-hidden="true">
          <span className={styles.noteFigure}>{copy.band.shipping.figure}</span>
        </span>
        <span className={styles.noteText}>
          <strong>{copy.product.shipping}</strong>
          <span>{copy.product.shippingNote}</span>
        </span>
      </li>
    </ul>
  );
}
