import Image from "next/image";

import styles from "./Ledge.module.css";

import type { CSSProperties, ReactNode } from "react";

/**
 * THE LEDGE — one photographed place where what you buy stands.
 *
 * A strip of stone in late sun (`scripts/photo/scenes/bolsa.py`). The bag, the
 * order summary, the confirmation and the order's status all use it, so the
 * products a customer chose stay in sight, in one place, from the bag to the
 * door.
 *
 * Everything on it is measured in vial heights (`--v`): the picture, where its
 * stone begins and the shadow were photographed together, so a vial of any
 * size stands where the camera saw it stand.
 */
export function Ledge({
  children,
  carton = false,
  words,
  className,
}: {
  /** `Standing` groups. Those that do not fit in the width are left out. */
  children?: ReactNode;
  /** The NEOGEN carton, at the right. */
  carton?: boolean;
  /** Set on the bare wall, at the left. */
  words?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={[styles.ledge, className].filter(Boolean).join(" ")}
      data-carton={carton ? "" : undefined}
    >
      {words ? <div className={styles.words}>{words}</div> : null}
      <div className={styles.objects} aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

const FLAGSHIPS = ["reta", "glow", "ghk-cu"];
/** The picture shows the number beside it, up to five; from there it reads as "many". */
const SHOWN = 5;
const at = (name: "--n" | "--i", value: number) => ({ [name]: value }) as CSSProperties;

/**
 * ONE PRODUCT, STANDING: its own vials, side by side, each with its shadow.
 * The flagships' shadows carry their colour; nothing else about them differs.
 *
 * Decorative: every place that shows one also says its name and count in text.
 */
export function Standing({
  image,
  slug,
  count = 1,
  arriveFrom,
  sizes = "6rem",
}: {
  /** This presentation's vial, cut out (`frontFile`). */
  image: string | null;
  slug: string;
  count?: number;
  /** Vials from this one on have just been added, and are set down. */
  arriveFrom?: number;
  sizes?: string;
}) {
  if (!image) return null;
  const vials = Array.from({ length: Math.min(count, SHOWN) }, (_, i) => i);
  return (
    <span
      className={styles.standing}
      style={at("--n", vials.length)}
      data-tint={FLAGSHIPS.includes(slug) ? slug : undefined}
      aria-hidden="true"
    >
      <span className={styles.shadows}>
        {vials.map((i) => (
          <i key={i} style={at("--i", i)} />
        ))}
      </span>
      {vials.map((i) => (
        <Image
          key={i}
          src={image}
          alt=""
          width={548}
          height={1347}
          sizes={sizes}
          className={styles.vial}
          style={at("--i", i)}
          data-arrive={arriveFrom !== undefined && i >= arriveFrom ? "" : undefined}
        />
      ))}
    </span>
  );
}
