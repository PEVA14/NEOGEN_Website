"use client";

import Image from "next/image";

import styles from "./PackageContents.module.css";

export interface PackageContentsCopy {
  /** "Tu compra incluye". */
  title: string;
  /** "vial" / "viales". */
  vial: string;
  vials: string;
  /** "de regalo". */
  gift: string;
  /** "Por separado, {price} cada uno." */
  giftValue: string;
  /** "Envío incluido a todo México". */
  shipping: string;
  /** The estimate, assembled from the fulfilment facts; null where unsupported. */
  estimate: string | null;
  shippingLink: { label: string; href: string };
}

export interface PackageGift {
  image: string;
  name: string;
  presentation: string;
  price: string | null;
}

/**
 * EXACTLY WHAT ARRIVES for the presentation and quantity selected — the vials,
 * the free water that comes with each, and the shipping. The counts come from
 * the same rule the order and the packing slip use (`domain/gift`).
 */
export function PackageContents({
  name,
  presentation,
  image,
  quantity,
  gift,
  giftQuantity,
  copy,
}: {
  name: string;
  presentation: string;
  image: string | null;
  quantity: number;
  gift: PackageGift | null;
  giftQuantity: number;
  copy: PackageContentsCopy;
}) {
  return (
    <section className={styles.contents} aria-label={copy.title}>
      <h2 className={styles.title}>{copy.title}</h2>
      <ul className={styles.list}>
        <li className={styles.item}>
          <Picture src={image} />
          <span className={styles.text}>
            <strong>
              {quantity} × {name}
            </strong>
            <span>
              {quantity === 1 ? copy.vial : copy.vials} · {presentation}
            </span>
          </span>
        </li>
        {gift && giftQuantity > 0 ? (
          <li className={styles.item}>
            <Picture src={gift.image} />
            <span className={styles.text}>
              <strong>
                {giftQuantity} × {gift.name}
              </strong>
              <span>
                {giftQuantity === 1 ? copy.vial : copy.vials} · {gift.presentation} ·{" "}
                <b>{copy.gift}</b>
              </span>
              {gift.price ? <span>{copy.giftValue.replace("{price}", gift.price)}</span> : null}
            </span>
          </li>
        ) : null}
        <li className={styles.item}>
          <span className={styles.picture} aria-hidden="true">
            <svg viewBox="0 0 24 24" className={styles.box}>
              <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5 12 12l8.5-4.5M12 12v9M7.7 5.3l8.6 4.5" />
            </svg>
          </span>
          <span className={styles.text}>
            <strong>{copy.shipping}</strong>
            {copy.estimate ? <span>{copy.estimate}</span> : null}
            <a href={copy.shippingLink.href} className={styles.link}>
              {copy.shippingLink.label}
            </a>
          </span>
        </li>
      </ul>
    </section>
  );
}

function Picture({ src }: { src: string | null }) {
  return (
    <span className={styles.picture} aria-hidden="true">
      {src ? <Image src={src} alt="" width={548} height={1347} sizes="2.5rem" /> : null}
    </span>
  );
}
