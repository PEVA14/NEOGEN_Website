import Link from "next/link";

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

import type { OrderView } from "@/domain/order";
import type { SystemStatus } from "@/server/ops/status";
import type { Tone } from "./lifecycle";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inicio" };

/* The work, in the order an order moves through it. */
const WORK: readonly { view: OrderView; todo: string; empty: string }[] = [
  { view: "to_fulfil", todo: "Empieza por el que más ha esperado", empty: "Nada por preparar" },
  { view: "preparing", todo: "Termina de empacarlos", empty: "Nada a medias" },
  { view: "ready_to_ship", todo: "Entrégalos a la paquetería", empty: "Nada por entregar" },
  { view: "in_transit", todo: "La paquetería ya los tiene", empty: "Nada en camino" },
];

const SYSTEM_TONE: Record<SystemStatus["level"], Tone> = { on: "good", test: "warn", off: "bad" };

/**
 * INICIO — what there is to do today, for someone who has never used this.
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

  const notices: { key: string; text: string; href: string; link: string }[] = [];
  if (late > 0) {
    notices.push({
      key: "late",
      text: `${late === 1 ? "Un paquete va" : `${late} paquetes van`} con retraso. Revisa su rastreo y, si no avanza, llama a la paquetería.`,
      href: "/ops/pedidos?vista=in_transit",
      link: "Ver los que van en camino",
    });
  }
  if (waiting > 0) {
    notices.push({
      key: "waiting",
      text: `${waiting === 1 ? "Un pedido pagado espera" : `${waiting} pedidos pagados esperan`} producto.${
        arrived > 0
          ? ` ${arrived === waiting ? "Ya llegó: empieza a prepararlo" : `${arrived === 1 ? "Uno ya lo tiene" : `${arrived} ya lo tienen`}: empieza por ahí`}.`
          : ""
      }`,
      href: "/ops/pedidos?vista=to_fulfil",
      link: "Ver por preparar",
    });
  }
  if (soldOut.length > 0) {
    const names = soldOut.slice(0, 3).map((l) => skuLabel(l.variantId));
    const more = soldOut.length - names.length;
    notices.push({
      key: "stock",
      text: `${soldOut.length === 1 ? "Un producto se agotó" : `${soldOut.length} productos se agotaron`}: ${names.join(", ")}${more > 0 ? ` y ${more} más` : ""}. La tienda ${soldOut.length === 1 ? "lo" : "los"} vende sobre pedido, con entrega en unas ${siteConfig.fulfilment.madeToOrderWeeks} semanas.`,
      href: "/ops/inventario?ver=agotados",
      link: "Ver agotados",
    });
  }
  if (low.length > 0) {
    const names = low.slice(0, 3).map((l) => `${skuLabel(l.variantId)} (${available(l)})`);
    const more = low.length - names.length;
    notices.push({
      key: "low",
      text: `${low.length === 1 ? "Queda poco de un producto" : `Queda poco de ${low.length} productos`}: ${names.join(", ")}${more > 0 ? ` y ${more} más` : ""}.`,
      href: "/ops/inventario?ver=pocos",
      link: "Ver los que se acaban",
    });
  }
  if (uncounted > 0) {
    notices.push({
      key: "uncounted",
      text: `${uncounted === 1 ? "Falta contar un producto" : `Falta contar ${uncounted} productos`}. Mientras tanto, la tienda ${uncounted === 1 ? "lo" : "los"} ofrece con envío normal, aunque no haya. Si no tienes, ${uncounted === 1 ? "cuéntalo" : "cuéntalos"} en cero.`,
      href: "/ops/inventario?ver=sin-contar",
      link: "Contar productos",
    });
  }
  if (failed > 0) {
    notices.push({
      key: "failed",
      text: `${failed === 1 ? "Un correo no se pudo enviar" : `${failed} correos no se pudieron enviar`}.`,
      href: "/ops/mensajes?ver=sin-enviar",
      link: "Ver correos",
    });
  }
  if (emailOff && pending > 0) {
    notices.push({
      key: "email",
      text: `El envío de correos está apagado: ${pending === 1 ? "hay un correo" : `hay ${pending} correos`} sin enviar.`,
      href: "/ops/mensajes",
      link: "Ver correos",
    });
  }

  const summary =
    counts.attention > 0
      ? `${counts.attention === 1 ? "Un pedido necesita" : `${counts.attention} pedidos necesitan`} tu ayuda. Empieza por ahí.`
      : first
        ? "Todo va en orden. Esto es lo que sigue."
        : "Todo está al día. No hay pedidos por trabajar.";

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

      <ol className={styles.work} aria-label="Pedidos por etapa">
        {WORK.map((w, i) => (
          <li key={w.view}>
            <Link href={`/ops/pedidos?vista=${w.view}`} className={styles.workCard}>
              <span className={styles.workStep}>
                {i + 1}. {OPS.views[w.view]}
              </span>
              <span className={styles.workCount} data-zero={counts[w.view] === 0 || undefined}>
                {counts[w.view]}
              </span>
              <span className={styles.workTodo}>{counts[w.view] > 0 ? w.todo : w.empty}</span>
            </Link>
          </li>
        ))}
      </ol>

      <div className={styles.column}>
        {first ? (
          <section aria-labelledby="first-title">
            <div className={styles.listHead}>
              <div>
                <h2 id="first-title" className={styles.listTitle}>
                  {OPS.views[first]}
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
          <Section id="avisos" title="También conviene revisar">
            <ul className={styles.notices}>
              {notices.map((n) => (
                <li key={n.key}>
                  <span>{n.text}</span>
                  <Link href={n.href} className={styles.textLink}>
                    {n.link}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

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
          <Fold
            id="como-funciona"
            title="¿Cómo funciona un pedido?"
            hint="Los cuatro pasos, de la compra a la entrega."
          >
            <ol className={styles.guide}>
              <li>
                <strong>Pago.</strong> El cliente paga en la tienda. Mercado Pago lo confirma y el
                pedido pasa solo a «Por preparar». Si no está pagado, no lo prepares.
              </li>
              <li>
                <strong>Preparación.</strong> Abre el pedido, pulsa «Empezar a preparar», imprime la
                hoja de empaque y junta los productos. Al terminar, pulsa «Ya está empacado».
              </li>
              <li>
                <strong>Envío.</strong> Pega la guía y entrega el paquete a la paquetería. Cuando ya
                lo tenga, confírmalo: el cliente recibe un aviso.
              </li>
              <li>
                <strong>Entrega.</strong> El rastreo avisa cuando llega, o lo confirmas tú.
              </li>
            </ol>
          </Fold>
          <Fold id="palabras" title="Palabras que verás" hint="Qué significa cada término.">
            <dl className={styles.glossary}>
              <dt>Guía</dt>
              <dd>
                La etiqueta de la paquetería, con el número de rastreo. Se pega en el paquete.
              </dd>
              <dt>Apartado</dt>
              <dd>Unidades que ya pertenecen a un pedido y aún no salen. No se pueden vender.</dd>
              <dt>Disponible</dt>
              <dd>Lo que la tienda todavía puede vender: lo que hay menos lo apartado.</dd>
              <dt>Sin contar</dt>
              <dd>Un producto que nadie ha contado. La tienda lo ofrece con envío normal.</dd>
              <dt>Lote</dt>
              <dd>El grupo de fabricación del que salió un producto. Es opcional.</dd>
              <dt>Disputa o contracargo</dt>
              <dd>El cliente le reclamó el cargo a su banco. Se resuelve en Mercado Pago.</dd>
              <dt>Reembolso</dt>
              <dd>Devolver el dinero. Son dos pasos: registrarlo y enviarlo a Mercado Pago.</dd>
            </dl>
          </Fold>
        </div>
      </div>
    </Shell>
  );
}
