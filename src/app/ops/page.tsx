import Link from "next/link";
import { Suspense } from "react";

import { siteConfig } from "@/config/site";
import { available } from "@/domain/inventory";
import { waitsForProduct } from "@/domain/order";
import { activeChannel } from "@/server/notifications";
import { requireOperator } from "@/server/ops/auth";
import { isLow, missingFor, skuLabel, skuOptions } from "@/server/ops/data";
import { systemStatus } from "@/server/ops/status";
import { inventoryStore, notificationOutbox, orderRepository } from "@/server/persistence";

import { OPS } from "./copy";
import { lateSince } from "./lifecycle";
import styles from "./ops.module.css";
import { OrderRows } from "./OrderRows";
import { Shell } from "./Shell";
import { EmptyState, Fold, PageHeader, Section, State } from "./ui";
import { SalesLoading, SalesSummary } from "./ventas/SalesSummary";

import type { OrderView } from "@/domain/order";
import type { SystemStatus } from "@/server/ops/status";
import type { Tone } from "./lifecycle";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inicio" };

/*
 * The day's work, nearest the door first, always in the same place: a stage
 * with nothing in it says so instead of leaving the list.
 */
const WORK: readonly {
  view: OrderView;
  todo: (n: number) => string;
  why: string;
  button: string;
  empty: string;
}[] = [
  {
    view: "ready_to_ship",
    todo: (n) => (n === 1 ? "Entrega 1 paquete" : `Entrega ${n} paquetes`),
    why: "Ya están empacados. Pega su guía y dáselos a la paquetería.",
    button: "Entregar",
    empty: "No hay paquetes por entregar",
  },
  {
    view: "preparing",
    todo: (n) => (n === 1 ? "Termina de empacar 1 pedido" : `Termina de empacar ${n} pedidos`),
    why: "Alguien del equipo ya los empezó.",
    button: "Terminar",
    empty: "No hay pedidos a medio empacar",
  },
  {
    view: "to_fulfil",
    todo: (n) => (n === 1 ? "Prepara 1 pedido nuevo" : `Prepara ${n} pedidos nuevos`),
    why: "Ya están pagados. Empieza por el que más ha esperado.",
    button: "Preparar",
    empty: "No hay pedidos nuevos por preparar",
  },
];

const SYSTEM_TONE: Record<SystemStatus["level"], Tone> = { on: "good", test: "warn", off: "bad" };

/**
 * INICIO — what there is to do today, in order, for someone who has never used
 * this: a list of things to do, each with the button that takes you there.
 *
 * Reads only what the other pages already read: the order counts and lists,
 * the stock levels and the outbox. It decides nothing and changes nothing.
 */
export default async function OpsHome() {
  const operator = await requireOperator();
  const now = new Date().toISOString();
  const orders = orderRepository();
  const [counts, levels, outbox, system] = await Promise.all([
    orders.counts(now),
    inventoryStore().levels(),
    notificationOutbox().recent(100),
    systemStatus(),
  ]);

  /* One short list to start from: what is stuck, or else the work nearest the door. */
  const first: OrderView | null =
    counts.attention > 0
      ? "attention"
      : ((["ready_to_ship", "preparing", "to_fulfil"] as const).find((v) => counts[v] > 0) ?? null);
  const transit =
    counts.in_transit > 0
      ? (await orders.list({ view: "in_transit", limit: 100, now })).orders
      : [];
  const late = transit.filter((o) => lateSince(o, now) !== null).length;
  const list = first ? (await orders.list({ view: first, limit: 5, now })).orders : [];

  /* Paid orders that wait for product: how many, and how many can start now. */
  const queued =
    counts.to_fulfil > 0 ? (await orders.list({ view: "to_fulfil", limit: 100, now })).orders : [];
  const missing = await missingFor([...queued, ...list]);
  const waiting = queued.filter(waitsForProduct).length;
  const arrived = queued.filter((o) => missing.get(o.id)?.size === 0).length;

  const soldOut = levels.filter((l) => available(l) <= 0);
  const low = levels.filter(isLow);
  const counted = new Set(levels.map((l) => l.variantId));
  const uncounted = skuOptions().filter((o) => !counted.has(o.id)).length;
  const failed = outbox.filter((e) => e.status === "failed").length;
  const pending = outbox.filter((e) => e.status === "pending").length;
  const emailOff = !activeChannel().isConfigured();
  const name = operator.charAt(0).toUpperCase() + operator.slice(1);

  const notices: { key: string; title: string; text: string; href: string; link: string }[] = [];
  if (late > 0) {
    notices.push({
      key: "late",
      title: `${late === 1 ? "Un paquete va" : `${late} paquetes van`} con retraso`,
      text: "Revisa su rastreo y, si no avanza, llama a la paquetería.",
      href: "/ops/pedidos?vista=in_transit",
      link: "Ver paquetes",
    });
  }
  if (waiting > 0) {
    notices.push({
      key: "waiting",
      title: `${waiting === 1 ? "Un pedido pagado espera" : `${waiting} pedidos pagados esperan`} producto`,
      text:
        arrived > 0
          ? `${arrived === waiting ? "Ya llegó: empieza a prepararlo" : `${arrived === 1 ? "Uno ya lo tiene" : `${arrived} ya lo tienen`}: empieza por ahí`}.`
          : "Cuando llegue, súmalo en Inventario y prepáralo.",
      href: "/ops/pedidos?vista=to_fulfil",
      link: "Ver pedidos",
    });
  }
  if (soldOut.length > 0) {
    const names = soldOut.slice(0, 3).map((l) => skuLabel(l.variantId));
    const more = soldOut.length - names.length;
    notices.push({
      key: "stock",
      title:
        soldOut.length === 1 ? "Un producto se agotó" : `${soldOut.length} productos se agotaron`,
      text: `${names.join(", ")}${more > 0 ? ` y ${more} más` : ""}. La tienda ${soldOut.length === 1 ? "lo" : "los"} vende sobre pedido, con entrega en unas ${siteConfig.fulfilment.madeToOrderWeeks} semanas.`,
      href: "/ops/inventario?ver=agotados",
      link: "Ver agotados",
    });
  }
  if (low.length > 0) {
    const names = low.slice(0, 3).map((l) => `${skuLabel(l.variantId)} (${available(l)})`);
    const more = low.length - names.length;
    notices.push({
      key: "low",
      title:
        low.length === 1 ? "Queda poco de un producto" : `Queda poco de ${low.length} productos`,
      text: `${names.join(", ")}${more > 0 ? ` y ${more} más` : ""}.`,
      href: "/ops/inventario?ver=pocos",
      link: "Ver productos",
    });
  }
  if (uncounted > 0) {
    notices.push({
      key: "uncounted",
      title: uncounted === 1 ? "Un producto sin contar" : `${uncounted} productos sin contar`,
      text: `La tienda ${uncounted === 1 ? "lo" : "los"} vende sobre pedido, con entrega en unas ${siteConfig.fulfilment.madeToOrderWeeks} semanas. Cuenta ${uncounted === 1 ? "el que tengas" : "los que tengas"} para ofrecer el envío normal.`,
      href: "/ops/inventario?ver=sin-contar",
      link: "Contar productos",
    });
  }
  if (failed > 0) {
    notices.push({
      key: "failed",
      title:
        failed === 1 ? "Un correo no se pudo enviar" : `${failed} correos no se pudieron enviar`,
      text: "Ahí está el motivo de cada uno y si se intentará otra vez.",
      href: "/ops/mensajes?ver=sin-enviar",
      link: "Ver correos",
    });
  }
  if (emailOff && pending > 0) {
    notices.push({
      key: "email",
      title: "El envío de correos está apagado",
      text: `${pending === 1 ? "Hay un correo" : `Hay ${pending} correos`} sin enviar. Saldrán cuando se active.`,
      href: "/ops/mensajes",
      link: "Ver correos",
    });
  }

  /* What there is to do, in the order it is numbered on the page. */
  const order = (["attention", ...WORK.map((w) => w.view)] as OrderView[]).filter(
    (v) => counts[v] > 0,
  );
  const todo = order.length;
  const summary =
    todo === 0
      ? "Todo está al día. No hay pedidos por trabajar."
      : todo === 1
        ? "Hoy hay una cosa por hacer."
        : `Hoy hay ${todo} cosas por hacer. Ve en orden, de arriba abajo.`;

  /* Only what is switched off is worth reading every day; the rest waits in a fold. */
  const off = system.filter((s) => s.level === "off");
  const working = system.filter((s) => s.level !== "off");
  const testing = working.some((s) => s.level === "test");
  const systemRows = (rows: readonly SystemStatus[]) => (
    <ul className={styles.system}>
      {rows.map((s) => (
        <li key={s.part}>
          <strong>{OPS.system.parts[s.part]}</strong>
          <State tone={SYSTEM_TONE[s.level]} strong={s.level === "off"}>
            {OPS.system.levels[s.level]}
          </State>
          <span>{OPS.system.detail[s.part][s.code]}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <Shell current="home" operator={operator}>
      <PageHeader title={`Hola, ${name}`} description={summary} />

      <ol className={styles.tasks} aria-label="Pedidos por hacer">
        {counts.attention > 0 ? (
          <Task
            mark={1}
            title={
              counts.attention === 1
                ? "Resuelve 1 pedido detenido"
                : `Resuelve ${counts.attention} pedidos detenidos`
            }
            text="Algo pasó con el pago, el envío o el reembolso. Cada uno te dice qué hacer."
            href="/ops/pedidos?vista=attention"
            button="Resolver"
            first
            alert
          />
        ) : null}
        {WORK.map((w) => (
          <Task
            key={w.view}
            mark={counts[w.view] > 0 ? order.indexOf(w.view) + 1 : "clear"}
            title={counts[w.view] > 0 ? w.todo(counts[w.view]) : w.empty}
            text={counts[w.view] > 0 ? w.why : null}
            href={`/ops/pedidos?vista=${w.view}`}
            button={w.button}
            first={w.view === first}
          />
        ))}
        <Task
          mark={counts.in_transit > 0 ? "rest" : "clear"}
          title={
            counts.in_transit === 0
              ? "No hay paquetes en camino"
              : counts.in_transit === 1
                ? "1 paquete va en camino"
                : `${counts.in_transit} paquetes van en camino`
          }
          text={
            counts.in_transit > 0
              ? "No tienes que hacer nada: el rastreo avisa cuando llegan."
              : null
          }
          href="/ops/pedidos?vista=in_transit"
          button="Ver"
        />
      </ol>

      <div className={styles.column}>
        {first ? (
          <section aria-labelledby="first-title">
            <div className={styles.listHead}>
              <div>
                <h2 id="first-title" className={styles.listTitle}>
                  {first === "attention"
                    ? "Empieza por estos"
                    : `Empieza por estos: ${OPS.views[first].toLowerCase()}`}
                </h2>
                <p className={styles.listHelp}>{OPS.viewHelp[first]}</p>
              </div>
              {counts[first] > list.length ? (
                <Link
                  href={`/ops/pedidos?vista=${first}`}
                  className={styles.button}
                  data-variant="quiet"
                >
                  Ver los {counts[first]}
                </Link>
              ) : null}
            </div>
            <OrderRows orders={list} now={now} caption={OPS.views[first]} missing={missing} />
          </section>
        ) : (
          <EmptyState
            title="No hay pedidos por trabajar."
            action={
              <Link href="/ops/pedidos?vista=all" className={styles.button} data-variant="quiet">
                Ver todos los pedidos
              </Link>
            }
          >
            Cuando un cliente pague, su pedido aparecerá aquí.
          </EmptyState>
        )}

        {notices.length > 0 ? (
          <Section id="avisos" title="Cuando tengas un momento">
            <ul className={styles.notices}>
              {notices.map((n) => (
                <li key={n.key}>
                  <span>
                    <strong>{n.title}</strong>
                    {n.text}
                  </span>
                  <Link href={n.href} className={styles.button} data-variant="quiet">
                    {n.link}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        <Suspense fallback={<SalesLoading />}>
          <SalesSummary now={now} />
        </Suspense>

        {off.length > 0 ? (
          <Section id="sistema" title={OPS.system.offTitle} description={OPS.system.off}>
            {systemRows(off)}
          </Section>
        ) : null}

        <div className={styles.folds}>
          <Fold
            id="funcionando"
            title={off.length > 0 ? OPS.system.restTitle : OPS.system.title}
            hint={
              <State tone={testing ? "warn" : "good"}>
                {testing
                  ? OPS.system.testing
                  : off.length > 0
                    ? OPS.system.restOn
                    : OPS.system.allOn}
              </State>
            }
          >
            {systemRows(working)}
          </Fold>
        </div>

        <p className={styles.firstTime}>
          <strong>¿Es tu primera vez aquí?</strong> Mira cómo funciona un pedido, cómo se hace cada
          cosa y qué significa cada palabra.{" "}
          <Link href="/ops/ayuda" className={styles.textLink}>
            Abrir la ayuda
          </Link>
        </p>
      </div>
    </Shell>
  );
}

/** One thing to do: its turn, what, why, and the button that takes you there. */
function Task({
  mark,
  title,
  text,
  href,
  button,
  first = false,
  alert = false,
}: {
  /** Its turn; `clear`: nothing left here; `rest`: under way, nothing to do. */
  mark: number | "clear" | "rest";
  title: string;
  text: string | null;
  href: string;
  button: string;
  /** Where to start: the only solid button. */
  first?: boolean;
  alert?: boolean;
}) {
  const clear = mark === "clear";
  return (
    <li
      className={styles.task}
      data-first={first || undefined}
      data-alert={alert || undefined}
      data-clear={clear || undefined}
      data-rest={mark === "rest" || undefined}
    >
      <span className={styles.taskMark} aria-hidden="true">
        {typeof mark === "number" ? (
          mark
        ) : (
          <svg viewBox="0 0 20 20" className={styles.navIcon}>
            <path
              d={
                mark === "clear"
                  ? "m4.5 10.5 3.5 3.5 7.5-8"
                  : "M1.5 5h10v9h-10zM11.5 8h3.5l3 3v3h-6.5M5 16.2a1.6 1.6 0 1 0 0-.1M13.6 16.2a1.6 1.6 0 1 0 0-.1"
              }
            />
          </svg>
        )}
      </span>
      <span className={styles.taskText}>
        <strong>{title}</strong>
        {text ? <span>{text}</span> : null}
      </span>
      {clear ? null : (
        <Link
          href={href}
          className={styles.button}
          data-variant={first ? undefined : "quiet"}
          aria-label={`${button}: ${title}`}
        >
          {button}
        </Link>
      )}
    </li>
  );
}
