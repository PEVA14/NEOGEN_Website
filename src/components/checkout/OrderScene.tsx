import Link from "next/link";

import { Ledge } from "@/components/commerce/Ledge";

import { OrderVials } from "./OrderSummary";

import styles from "./OrderScene.module.css";

import type { OrderGift } from "@/domain/gift";
import type { ReactNode } from "react";

/**
 * THE ANSWER, ON THE LEDGE — every page that says one thing about an order.
 *
 * The title is set on the bare wall; what stands below it is the state: the
 * vials that were bought, the carton they travel in, both, or nothing. The
 * picture never says more than the words: the carton appears only for an order
 * that is paid.
 */
export function OrderScene({
  title,
  titleId,
  children,
  lines = [],
  gifts = [],
  carton = false,
}: {
  title: string;
  titleId?: string;
  /** What it means and what can be done, under the title. */
  children?: ReactNode;
  lines?: readonly { variantId: string; slug: string; quantity: number }[];
  gifts?: readonly OrderGift[];
  carton?: boolean;
}) {
  return (
    <Ledge
      className={styles.scene}
      carton={carton}
      words={
        /* A payment in flight re-renders this page: say the new answer. */
        <div className={styles.words} aria-live="polite">
          <h1 id={titleId}>{title}</h1>
          {children}
        </div>
      }
    >
      <OrderVials lines={lines} gifts={gifts} sizes="7rem" />
    </Ledge>
  );
}

/** What can be done from here: one thing to press, and quieter ways on. */
export function SceneActions({
  actions,
}: {
  actions: readonly { href: string; label: string; primary?: boolean }[];
}) {
  return (
    <div className={styles.actions}>
      {actions.map((action) => (
        <Link key={action.href} href={action.href} data-primary={action.primary ? "" : undefined}>
          {action.label}
        </Link>
      ))}
    </div>
  );
}
