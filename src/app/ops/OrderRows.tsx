import Link from "next/link";

import { MX_STATES } from "@/domain/checkout";

import { NavLabel } from "./client";
import { age, dateTime, money, OPS } from "./copy";
import { firstAttention, itemsSummary, lifecycle, nextStep, stageOf } from "./lifecycle";
import styles from "./ops.module.css";
import { MiniProgress } from "./ui";

import type { Order } from "@/domain/order";
import type { Missing } from "@/server/ops/data";

const stateName = (code: string) => MX_STATES.find((s) => s.code === code)?.name ?? code;

/** "Monterrey, Nuevo León", and only once when both are the same ("Querétaro"). */
function place(city: string, state: string): string {
  const name = stateName(state);
  return city.toLowerCase() === name.toLowerCase() ? city : `${city}, ${name}`;
}

/**
 * ORDERS AS ROWS — who it is for, how far along it is, and what to do.
 *
 * One phrase and one bar replace three state columns; the full detail of
 * payment, preparation and shipping is one click away on the order itself.
 * "Qué hacer" is always an act, and a button that opens the order to do it.
 * Used by the order list and by Inicio, so an order reads the same in both.
 */
export function OrderRows({
  orders,
  now,
  caption,
  missing,
}: {
  orders: readonly Order[];
  now: string;
  caption: string;
  /** `missingFor(orders)`: which waiting orders already have their product. */
  missing: ReadonlyMap<string, Missing>;
}) {
  const nowMs = Date.parse(now);
  return (
    <div className={styles.tableWrap}>
      <table className={`${styles.table} ${styles.orderTable}`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Pedido</th>
            <th scope="col">Cómo va</th>
            <th scope="col">Qué hacer</th>
            <th scope="col" className={styles.num}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const reason = firstAttention(o, now);
            const arrived = missing.get(o.id)?.size === 0;
            const step = nextStep(o, now, arrived);
            const stage = stageOf(o, now);
            return (
              <tr key={o.id} data-attention={reason ? "true" : undefined}>
                <td data-cell="id">
                  <Link href={`/ops/pedidos/${o.id}`} className={styles.orderLink}>
                    <NavLabel>{o.contact.name}</NavLabel>
                  </Link>
                  <span className={styles.rowMeta}>{itemsSummary(o)}</span>
                  <span className={styles.rowMeta}>
                    <span className={styles.mono}>{o.id}</span> ·{" "}
                    <span title={dateTime.format(new Date(o.createdAt))}>
                      {age(o.createdAt, nowMs)}
                    </span>{" "}
                    · {place(o.shipping.city, o.shipping.state)}
                  </span>
                </td>
                <td data-cell="stage">
                  <MiniProgress steps={lifecycle(o, now, arrived)} />
                  <span className={styles.stageLabel} data-tone={stage.tone}>
                    {stage.label}
                  </span>
                </td>
                <td data-cell="next">
                  {reason || step.kind === "act" ? (
                    <Link
                      href={`/ops/pedidos/${o.id}`}
                      className={styles.rowAction}
                      data-tone={reason ? "bad" : undefined}
                      aria-label={`${reason ? OPS.attentionShort[reason] : step.short}: pedido de ${o.contact.name}`}
                    >
                      {reason ? OPS.attentionShort[reason] : step.short}
                      <span aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    <span className={styles.muted}>{step.short}</span>
                  )}
                </td>
                <td data-cell="total" className={styles.num}>
                  {money(o.totals.total.amount)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
