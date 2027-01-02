import Link from "next/link";

import { formatPrice } from "@/data/commerce/format";

import { fillWeeks } from "./days";
import { OrderScene, SceneActions } from "./OrderScene";

import styles from "./Notices.module.css";

import type { LineAdjustment } from "@/domain/checkout";

export interface AdjustmentCopy {
  title: string;
  note: string;
  removedUnknown: string;
  removedUnpriced: string;
  removedUnavailable: string;
  /** "{name}: {was} → {now}" */
  repriced: string;
  /** The shelf emptied, or filled, since they were last told. */
  nowMadeToOrder: string;
  nowInStock: string;
  /** "{name}: {from} → {to}" */
  quantityClamped: string;
}

/**
 * WHAT THE SERVER CHANGED, AND WHY.
 *
 * This is the reconciliation UX, and it is the component that keeps the flow
 * honest. When the server reprices a bag it can find a withdrawn variant, an
 * unpriced one, or a price that has moved since the customer added it — and
 * every one of those must be SAID. A shop that silently drops a line or
 * silently charges a new amount is the failure mode this whole phase is
 * designed around.
 *
 * `role="status"` rather than `role="alert"`: the notice appears on a page the
 * customer has just navigated to, so it will be read in document order
 * anyway, and an assertive interruption on arrival is the wrong register for
 * information that is not an error on their part.
 *
 * WHY THERE IS NO DISMISS BUTTON. The adjustment is a fact about the current
 * order, not a message. It stops being shown when the thing it describes is
 * no longer true — which happens when the snapshot is refreshed — and a
 * dismissable warning about a changed price is a warning a customer can click
 * past without reading.
 */
export function AdjustmentNotice({
  adjustments,
  copy,
  localeTag,
}: {
  adjustments: readonly LineAdjustment[];
  copy: AdjustmentCopy;
  localeTag: string;
}) {
  if (adjustments.length === 0) return null;

  return (
    <div className={styles.adjust} role="status">
      <p className={styles.title}>{copy.title}</p>
      <ul className={styles.list}>
        {adjustments.map((adjustment, index) => (
          <li key={`${adjustment.kind}-${adjustment.variantId}-${index}`}>
            {describe(adjustment, copy, localeTag)}
          </li>
        ))}
      </ul>
      <p className={styles.note}>{copy.note}</p>
    </div>
  );
}

function describe(adjustment: LineAdjustment, copy: AdjustmentCopy, localeTag: string): string {
  switch (adjustment.kind) {
    case "removed_unknown":
      /* No name — the variant is not in the registry, so there is nothing
         truthful to call it beyond its identifier. */
      return copy.removedUnknown.replace("{id}", adjustment.variantId);
    case "removed_unpriced":
      return copy.removedUnpriced.replace("{name}", adjustment.name);
    case "removed_unavailable":
      return copy.removedUnavailable.replace("{name}", adjustment.name);
    case "now_made_to_order":
      return fillWeeks(copy.nowMadeToOrder.replace("{name}", adjustment.name));
    case "now_in_stock":
      return copy.nowInStock.replace("{name}", adjustment.name);
    case "repriced":
      return copy.repriced
        .replace("{name}", adjustment.name)
        .replace("{was}", formatPrice(adjustment.was, localeTag))
        .replace("{now}", formatPrice(adjustment.now, localeTag));
    case "quantity_clamped":
      return copy.quantityClamped
        .replace("{name}", adjustment.name)
        .replace("{from}", String(adjustment.from))
        .replace("{to}", String(adjustment.to));
  }
}

/**
 * A blocking condition, stated with the way out.
 *
 * The brief's rule: no generic "something went wrong" when a useful
 * explanation is known. Every block this flow can produce has a name and a
 * step that resolves it, so the notice names both — and the action is a link
 * to that step rather than advice about it.
 */
export function BlockNotice({
  title,
  body,
  action,
  quiet = false,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
  /** Something changed, and nothing is stopped by it. */
  quiet?: boolean;
}) {
  return (
    <div className={quiet ? styles.adjust : styles.block} role={quiet ? "status" : "alert"}>
      <p className={styles.title}>{title}</p>
      <p>{body}</p>
      {action ? (
        <Link href={action.href} className={styles.action}>
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

/**
 * A whole-page state: commerce switched off, an empty bag, an expired session.
 *
 * Deliberately NOT a 404 and not a redirect. The customer asked for the
 * checkout, so the checkout answers — and says which of the several possible
 * reasons applies. A silent bounce to the catalogue leaves someone who filled
 * in an address wondering what they did wrong. The ledge stands empty, as the
 * bag's does.
 */
export function FlowNotice({
  title,
  body,
  actions,
}: {
  title: string;
  body: string;
  actions: readonly { href: string; label: string; primary?: boolean }[];
}) {
  return (
    <OrderScene title={title}>
      <p>{body}</p>
      <SceneActions actions={actions} />
    </OrderScene>
  );
}
