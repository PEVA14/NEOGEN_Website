"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Ledge, Standing } from "./Ledge";

import styles from "./AddedToBag.module.css";

export interface AddedItem {
  /** A new one per press, so adding the same thing twice says so twice. */
  key: number;
  slug: string;
  name: string;
  presentation: string;
  image: string | null;
  quantity: number;
}

export interface AddedCopy {
  title: string;
  /** "Ver bag". */
  view: string;
  close: string;
  href: string;
}

/** Long enough to read and reach; it waits while it is pointed at or focused. */
const STAYS_MS = 6000;

/**
 * WHAT WAS JUST ADDED — said once, near the bag, and out of the way.
 *
 * Not a drawer: it covers nothing that is being read, takes no focus and asks
 * for no decision. It shows the vial that went in, says its name and strength,
 * and offers the bag. Under the header on a computer; at the lower edge, above
 * the purchase bar, on a phone.
 *
 * Always in the page (empty, hidden and inert), because a live region has to
 * exist before it has something to announce.
 */
export function AddedToBag({
  item,
  copy,
  raised,
}: {
  item: AddedItem | null;
  copy: AddedCopy;
  /** The phone's purchase bar is out: stand above it. */
  raised: boolean;
}) {
  /* Open for this press, until it is dismissed or its time is up. */
  const [closedKey, setClosedKey] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const key = item?.key ?? 0;
  const open = key > closedKey;

  useEffect(() => {
    if (!open) return;
    const close = () => setClosedKey(key);
    let timer = window.setTimeout(function expire() {
      if (card.current?.matches(":hover, :focus-within")) timer = window.setTimeout(expire, 1000);
      else close();
    }, STAYS_MS);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, key]);

  return (
    <div
      ref={card}
      className={styles.card}
      data-open={open ? "" : undefined}
      data-raised={raised ? "" : undefined}
      inert={!open}
    >
      {item ? (
        <Ledge className={styles.picture}>
          <Standing
            key={key}
            image={item.image}
            slug={item.slug}
            count={item.quantity}
            arriveFrom={0}
            sizes="4rem"
          />
        </Ledge>
      ) : null}
      <div className={styles.text} role="status">
        {open && item ? (
          <>
            <p className={styles.title}>{copy.title}</p>
            <p className={styles.name}>{item.name}</p>
            <p className={styles.meta}>
              {item.presentation}
              {item.quantity > 1 ? ` × ${item.quantity}` : ""}
            </p>
          </>
        ) : null}
      </div>
      <Link href={copy.href} className={styles.view}>
        {copy.view}
      </Link>
      <button
        type="button"
        className={styles.close}
        aria-label={copy.close}
        onClick={() => setClosedKey(key)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3.5 3.5 9 9m0-9-9 9" />
        </svg>
      </button>
    </div>
  );
}
