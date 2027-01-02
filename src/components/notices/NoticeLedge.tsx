import Image from "next/image";

import styles from "./NoticeLedge.module.css";

/**
 * "REPISA" — one notice: a vial standing on a ledge, and two lines beside it
 * (owner, 2 January 2027). Drawn here and nowhere else: the storefront and the
 * panel's preview both use it.
 *
 * `mark` is the preview's: it says a number is simulated. The storefront has
 * no reason to pass it, and `check:notices` holds it to that.
 */
export function NoticeLedge({
  title,
  text,
  image,
  closeLabel,
  onClose,
  leaving = false,
  mark,
}: {
  title: string;
  text: string;
  image: string;
  closeLabel: string;
  onClose?: () => void;
  leaving?: boolean;
  mark?: React.ReactNode;
}) {
  return (
    <div className={styles.ledge} data-leaving={leaving || undefined}>
      <span className={styles.vial}>
        {/* The picture repeats the name beside it, or stands for the shop. */}
        <Image src={image} alt="" width={548} height={1347} sizes="3.25rem" loading="eager" />
      </span>
      <div className={styles.words}>
        <p className={styles.title}>{title}</p>
        <p className={styles.text}>{text}</p>
        {mark}
      </div>
      <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel}>
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2 2l10 10M12 2L2 12" />
        </svg>
      </button>
    </div>
  );
}
