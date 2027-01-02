import Link from "next/link";

import { isOrderView, oldestFirst } from "@/domain/order";
import { requireOperator } from "@/server/ops/auth";
import { missingFor } from "@/server/ops/data";
import { orderRepository } from "@/server/persistence";

import { AutoSelect } from "../client";
import { OPS } from "../copy";
import { HELP } from "../help";
import styles from "../ops.module.css";
import { OrderRows } from "../OrderRows";
import { Flash, Shell } from "../Shell";
import { Count, EmptyState, PageHeader } from "../ui";

import type { OrderView } from "@/domain/order";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pedidos" };

/*
 * The daily views, in the order an order moves through them, and the ones
 * that are looked up now and then. The views and their counts are exactly the
 * domain's (`domain/order/attention.ts`); only their arrangement is here.
 */
const DAILY: readonly OrderView[] = [
  "attention",
  "to_fulfil",
  "preparing",
  "ready_to_ship",
  "in_transit",
  "delivered",
];
const MORE: readonly OrderView[] = ["all", "awaiting_payment", "disputed", "refunded", "cancelled"];

/* The four stages an order goes through, numbered on the screen. */
const STAGES: readonly OrderView[] = ["to_fulfil", "preparing", "ready_to_ship", "in_transit"];

/**
 * THE ORDER LIST — what needs a person, then the work, longest wait first.
 *
 * The default view is "needs attention" when anything does, otherwise "to
 * prepare" (unchanged). Search takes what an operator is given on the phone:
 * a name, a phone number, an email, an order number or a tracking number.
 */
export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string; q?: string; error?: string }>;
}) {
  const operator = await requireOperator();
  const { vista, q, error } = await searchParams;
  const now = new Date().toISOString();
  const repository = orderRepository();
  const counts = await repository.counts(now);
  const view: OrderView = isOrderView(vista)
    ? vista
    : counts.attention > 0
      ? "attention"
      : "to_fulfil";
  const search = (q ?? "").trim().slice(0, 120);
  const { orders, truncated } = await repository.list({ view, search, limit: 100, now });

  const href = (v: OrderView) => {
    const params = new URLSearchParams({ vista: v });
    if (search) params.set("q", search);
    return `/ops/pedidos?${params}`;
  };
  /* A dispute is rare and urgent: while there is one, it has a tab of its own. */
  const daily = counts.disputed > 0 ? [...DAILY, "disputed" as const] : DAILY;
  const more = MORE.filter((v) => !daily.includes(v));
  const inMore = more.includes(view);

  const tab = (v: OrderView) => (
    <Link
      href={href(v)}
      className={styles.tab}
      aria-current={v === view ? "page" : undefined}
      data-alert={v === "attention" && counts.attention > 0 ? "true" : undefined}
    >
      {OPS.views[v]}
      <Count n={counts[v]} alert={v === "attention"} />
    </Link>
  );
  /* The same views as boxes: how many, and for the four stages, in what order. */
  const box = (v: OrderView) => (
    <Link
      href={href(v)}
      className={styles.viewBox}
      aria-current={v === view ? "page" : undefined}
      data-alert={v === "attention" && counts.attention > 0 ? "true" : undefined}
      data-zero={counts[v] === 0 || undefined}
    >
      <span className={styles.viewCount}>{counts[v]}</span>
      <span>
        {STAGES.includes(v) ? `${STAGES.indexOf(v) + 1}. ` : ""}
        {OPS.views[v]}
      </span>
    </Link>
  );

  return (
    <Shell current="orders" operator={operator}>
      <PageHeader title="Pedidos" description={OPS.pages.orders} help={HELP.orders} />

      <Flash error={error} />

      {/* ---- views on a wide screen ---------------------------------------- */}
      <nav aria-label="Vistas de pedidos" className={styles.viewNav}>
        <ul className={styles.viewBoxes}>
          {daily.map((v) => (
            <li key={v} data-stage={STAGES.includes(v) || undefined}>
              {box(v)}
            </li>
          ))}
          {/* The current view is never hidden inside the menu. */}
          {inMore ? <li>{box(view)}</li> : null}
          <li>
            <details className={styles.menu}>
              <summary className={styles.viewBox}>Otros</summary>
              <ul className={styles.menuList}>
                {more.map((v) => (
                  <li key={v}>{tab(v)}</li>
                ))}
              </ul>
            </details>
          </li>
        </ul>
      </nav>

      {/* ---- views on a phone: one selector, plus attention when it matters - */}
      <div className={styles.viewSwitch}>
        {counts.attention > 0 && view !== "attention" ? (
          <Link href={href("attention")} className={styles.attentionLink}>
            {counts.attention === 1
              ? "1 pedido necesita tu ayuda"
              : `${counts.attention} pedidos necesitan tu ayuda`}
          </Link>
        ) : null}
        <form action="/ops/pedidos" className={styles.viewSwitchForm}>
          {search ? <input type="hidden" name="q" value={search} /> : null}
          <label htmlFor="vista" className={styles.labelText}>
            Qué pedidos ver
          </label>
          <AutoSelect
            key={view}
            id="vista"
            name="vista"
            defaultValue={view}
            className={styles.select}
          >
            {[...daily, ...more].map((v) => (
              <option key={v} value={v}>
                {OPS.views[v]} ({counts[v]})
              </option>
            ))}
          </AutoSelect>
          <noscript>
            <button type="submit" className={styles.button} data-variant="quiet">
              Ver
            </button>
          </noscript>
        </form>
      </div>

      <div className={styles.listHead}>
        <div>
          <h2 className={styles.listTitle}>
            {search ? `Resultados de «${search}»` : OPS.views[view]}
          </h2>
          <p className={styles.listHelp}>
            {search ? `En «${OPS.views[view]}».` : OPS.viewHelp[view]}
          </p>
        </div>
        <form className={styles.search} role="search" action="/ops/pedidos">
          {/* A search looks everywhere; the tabs then narrow it. */}
          <input type="hidden" name="vista" value="all" />
          <label className="sr-only" htmlFor="q">
            Buscar por nombre, teléfono, correo, número de pedido o de rastreo
          </label>
          <input
            key={search}
            id="q"
            name="q"
            type="search"
            defaultValue={search}
            className={styles.input}
            placeholder="Nombre, teléfono, pedido…"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className={styles.button} data-variant="quiet">
            Buscar
          </button>
          {search ? (
            <Link
              href={`/ops/pedidos?vista=${view}`}
              className={styles.button}
              data-variant="quiet"
            >
              Limpiar
            </Link>
          ) : null}
        </form>
      </div>

      {orders.length === 0 ? (
        search ? (
          <EmptyState
            title={`No encontramos «${search}» en «${OPS.views[view]}».`}
            action={
              view !== "all" ? (
                <Link href={href("all")} className={styles.button} data-variant="quiet">
                  Buscar en todos los pedidos
                </Link>
              ) : null
            }
          >
            Prueba con el apellido, el teléfono, el correo, el número de pedido (NG-…) o el número
            de rastreo.
          </EmptyState>
        ) : (
          <EmptyState title={OPS.viewEmpty[view]} />
        )
      ) : (
        <OrderRows
          orders={orders}
          now={now}
          caption={`${OPS.views[view]}: ${orders.length}`}
          missing={await missingFor(orders)}
        />
      )}
      {truncated ? (
        <p className={styles.hint}>
          Se muestran los 100{" "}
          {!search && oldestFirst(view) ? "que más han esperado" : "más recientes"}. Para encontrar
          otro, usa la búsqueda.
        </p>
      ) : null}
    </Shell>
  );
}
