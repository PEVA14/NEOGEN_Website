import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";

import { bagPictures } from "@/content/media/bagPictures";
import { formatAddress, formatPhoneDisplay, tierOf } from "@/domain/checkout";
import {
  ACKNOWLEDGEABLE,
  activeShipment,
  attentionReasons,
  lastDecline,
  labelUnknown,
  needsBooking,
  openRefund,
  REQUOTE_UNANSWERED,
  waitsForProduct,
} from "@/domain/order";
import { isOrderId } from "@/payments/instrument";
import { providerById } from "@/payments";
import {
  ackAction,
  advanceAction,
  assignLotAction,
  bookLabelAction,
  cancelLabelAction,
  externalRefAction,
  noteAction,
  reconcileAction,
  refreshShipmentAction,
  resumeAction,
  shipmentStateAction,
  submitRefundAction,
  unassignLotAction,
} from "@/server/ops/actions";
import { requireOperator } from "@/server/ops/auth";
import { missingFor, skuLabel } from "@/server/ops/data";
import { lotsFor } from "@/server/orders";
import { refundsSwitchedOn } from "@/server/payments";
import { inventoryStore, notificationOutbox, orderRepository } from "@/server/persistence";
import { shippingProviderById } from "@/shipping";

import { SheetActions, Submit } from "../../client";
import { age, dateTime, money, OPS, refundError } from "../../copy";
import { Icon } from "../../Icon";
import {
  DELIVERED_CONFIRM,
  exceptionLabel,
  lifecycle,
  nextStep,
  noteText,
  PAYMENT_TONE,
  SHIPMENT_TONE,
  shippingState,
} from "../../lifecycle";
import styles from "../../ops.module.css";
import { Flash, Shell } from "../../Shell";
import { PageHeader, Progress, Section, Sheet, SheetLink, State } from "../../ui";
import { ActionRow, Ask, OptionFace, OrderForm, ShipmentForm, TrackingForm } from "./forms";
import { BACK_ON_ITS_WAY, Intents, PARCEL, VOID_QUESTION } from "./Intents";

import type { Question } from "../../lifecycle";
import type { AttentionReason, EventState, Order, OrderEvent, Shipment } from "@/domain/order";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: isOrderId(id) ? id : "Pedido" };
}

const E = OPS.effects;

/** Asked before a parcel is closed as returned. */
const RETURNED_CONFIRM: Question = {
  title: "¿El paquete ya está de vuelta en NEOGEN?",
  button: "Sí, ya regresó",
  effects: [
    "El envío se cierra como devuelto. No se puede deshacer.",
    "El producto no se suma solo: si se puede vender otra vez, súmalo en Inventario.",
    "El cliente no recibe ningún aviso.",
  ],
};

/** Where a flagged problem is dealt with, when the next step is another one. */
const FIX: Partial<Record<AttentionReason, { href: string; label: string }>> = {
  payment_stalled: { href: "#cobro", label: "Ver el pago" },
  refund_open: { href: "#cobro", label: "Ver el pago" },
  shipping_failed: { href: "#guia", label: "Ver la guía" },
  shipping_unbooked: { href: "#guia", label: "Ver la guía" },
  shipment_exception: { href: "#paquete", label: "Decir qué pasó" },
  carrier_cancel_pending: { href: "#cancelar-guia", label: "Cancelar la guía" },
  stock_short: { href: "/ops/inventario", label: "Ver inventario" },
};

/** The moment the order reached its CURRENT payment state (refunded → when refunded). */
function paymentDate(order: Order): string | null {
  const reached =
    order.state === "refunded"
      ? order.milestones.refunded
      : order.state === "disputed"
        ? order.milestones.disputed
        : order.milestones.paid;
  return reached ?? null;
}

/**
 * A history row's name. A payment NEOGEN refused for lack of stock was never
 * sent to the processor, so its row must not say the processor answered.
 */
function eventLabel(event: OrderEvent): string {
  if (event.kind === "payment_answered" && event.note === "out_of_stock") {
    return OPS.paymentRefusedForStock;
  }
  return OPS.events[event.kind];
}

function stateLabel(event: OrderEvent, state: EventState | null): string {
  /* "Pedido creado" already says it; the stored `to: created` adds nothing. */
  if (state === null || event.kind === "created") return "";
  const axis =
    event.axis ??
    (event.kind.startsWith("payment") || event.kind === "status_changed" ? "payment" : "order");
  const table: Record<string, Record<string, string>> = {
    payment: OPS.payment,
    fulfilment: OPS.fulfilment,
    shipment: OPS.shipment,
    refund: OPS.refund,
  };
  return table[axis]?.[state] ?? state;
}

const sourceOf = (e: OrderEvent) => e.source ?? (e.providerEventId ? "provider" : "system");

const dayFormat = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "full",
  timeZone: "America/Mexico_City",
});
const timeFormat = new Intl.DateTimeFormat("es-MX", {
  timeStyle: "short",
  timeZone: "America/Mexico_City",
});
const shortDate = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Mexico_City",
});

/** How many events of the history are in sight without opening it. */
const RECENT = 4;

/** What goes in the box: the vial itself, how many, and its name. */
function Picture({ src }: { src: string | undefined }) {
  return (
    <span className={styles.picture}>
      {src ? <Image src={src} alt="" width={120} height={150} sizes="4rem" /> : <Icon name="box" />}
    </span>
  );
}

/** One thing that happened. `dated`: on its own, so it says the day too. */
function EventItem({ event: e, dated = false }: { event: OrderEvent; dated?: boolean }) {
  const from = stateLabel(e, e.from);
  const to = stateLabel(e, e.to);
  const note = noteText(e.note);
  const meta = e.meta
    ? Object.entries(e.meta)
        .filter(([, v]) => v !== null && v !== "")
        .map(([k, v]) => `${k}=${v}`)
        .join(" ")
    : "";
  const corrected =
    e.kind === "delivery_corrected" && typeof e.meta?.fields === "string"
      ? e.meta.fields
          .split(",")
          .map((name) => OPS.correctedFields[name] ?? name)
          .join(", ")
      : null;
  const technical = [e.note && !note ? e.note : null, e.ref, corrected ? null : meta || null]
    .filter(Boolean)
    .join(" · ");
  return (
    <li
      className={styles.event}
      data-source={sourceOf(e)}
      data-rejected={e.kind === "payment_event_rejected" ? "true" : undefined}
    >
      <span className={styles.eventTime}>
        {dated ? shortDate.format(new Date(e.at)) : timeFormat.format(new Date(e.at))}
      </span>
      <span className={styles.eventHead}>
        <strong>{eventLabel(e)}</strong>
        {from || to ? (
          <span className={styles.eventChange}>
            {from}
            {from && to ? " → " : ""}
            {to}
          </span>
        ) : null}
        {(note ?? corrected) ? <span className={styles.muted}>({note ?? corrected})</span> : null}
      </span>
      <span className={styles.eventMeta}>
        {OPS.sources[sourceOf(e)]}
        {e.actor ? ` · ${e.actor}` : ""}
      </span>
      {technical ? <span className={styles.eventTech}>{technical}</span> : null}
    </li>
  );
}

/**
 * ONE ORDER — three parts, in the order a person needs them.
 *
 * 1. WHAT TO DO NOW: how far along it is and the one next step, with every
 *    control it needs right there. Nothing sends the reader to look elsewhere.
 * 2. "¿NECESITAS HACER OTRA COSA?" (`Intents`): what a person may want to do
 *    with any order, always the same cards in the same place. Each opens a
 *    window that says what will happen before asking.
 * 3. THE FACTS: what is in it, its shipping, the customer, the money, notes and
 *    history. Technical detail waits in windows at the end.
 *
 * Every form offers only what is legal from where the order is now, and the
 * server refuses anything else regardless (`server/ops/actions.ts`).
 *
 * ANCHORS ARE A CONTRACT: actions return to `#preparacion`, `#envio`, `#pago`,
 * `#cancelar`, `#articulos` and `#notas`. The first four are the next-step
 * block, so after an act the page shows its result and what follows it.
 */
export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const operator = await requireOperator();
  const { id } = await params;
  const { ok, error } = await searchParams;
  if (!isOrderId(id)) notFound();
  const order = await orderRepository().get(id);
  if (!order) notFound();

  const now = new Date().toISOString();
  const nowMs = Date.parse(now);
  const [holds, messages] = await Promise.all([
    inventoryStore().holds(order.id),
    notificationOutbox().forOrder(order.id),
  ]);
  const pictures = bagPictures();
  const f = order.fulfilment.state;
  const paid = order.state === "paid";
  const active = activeShipment(order);
  const refund = openRefund(order);
  const provider = providerById(order.provider);
  const decline = lastDecline(order);
  const dispatched =
    f === "fulfilled" ||
    (active !== null && active.state !== "pending" && active.state !== "returned");
  const cancellable =
    f !== "cancelled" && !order.cancellation && !dispatched && order.state !== "payment_processing";
  const units = order.lines.reduce((n, l) => n + l.quantity, 0);
  /* What the inventory says this order still lacks, while it waits for product. */
  const missing = (await missingFor([order])).get(order.id) ?? null;
  const step = nextStep(order, now, missing?.size === 0);
  const here = step.action?.type === "here" ? step.action.what : null;
  const exception = exceptionLabel(order);
  const parcel = shippingState(order);
  const inFlight = order.state === "payment_processing" || order.state === "pending_payment";
  const paymentAt = paymentDate(order);
  /* " el 19 dic 2026, 1:07 p.m" — the sentence brings its own full stop. */
  const whenPaid = paymentAt
    ? ` el ${dateTime.format(new Date(paymentAt)).replace(/\.$/, "")}`
    : "";
  const canAssign = paid && ["queued", "preparing", "ready_to_ship"].includes(f);
  /* Until the parcel leaves, its address and contact can be corrected. */
  const correctable =
    paid && !order.cancellation && !dispatched && (active === null || active.state === "pending");
  const labelsOff = order.delivery.quote
    ? shippingProviderById(order.delivery.quote.provider)?.labels() === "off"
    : false;
  const refundsOff = provider !== null && !refundsSwitchedOn(provider);
  const registryEmpty = order.lines.every((l) => lotsFor(l.variantId).length === 0);

  /* What is flagged and not already said by the next step. */
  const reasons = attentionReasons(order, now).filter((r) => !step.covers?.includes(r));

  /* A step pressed by mistake is undone right under the next one. */
  const undo =
    paid && f === "ready_to_ship"
      ? { to: "preparing", label: "Regresar a «En preparación»" }
      : paid && f === "preparing"
        ? { to: "queued", label: "Regresar a «Por preparar»" }
        : null;

  const slip = `/ops/pedidos/${order.id}/empaque`;
  const labelHref = (s: Shipment) =>
    `/ops/pedidos/${encodeURIComponent(order.id)}/guia?envio=${encodeURIComponent(s.id)}`;

  /* ---- the label: one control, wherever the page ends up needing it ------ */

  const wanted = needsBooking(order);
  /* Retrying cannot help: someone looks for the label in Skydropx first. */
  const lookFirst = active?.booking?.lastError === REQUOTE_UNANSWERED;
  const retryable =
    active !== null &&
    active.booking != null &&
    active.state === "pending" &&
    !lookFirst &&
    active.booking.status !== "created" &&
    !active.providerRef &&
    paid &&
    !order.cancellation;
  const labelsAreOff = (
    <p className={styles.hint}>
      La compra de guías reales está apagada en este sitio. Contrata el envío por tu cuenta y
      regístralo cuando el pedido esté empacado, o espera a que se active.
    </p>
  );
  const retryLabel =
    active?.booking?.status === "failed"
      ? "Intentar comprar la guía otra vez"
      : "Volver a pedir la guía";

  /* ---- the step's own controls --------------------------------------------- */

  const paper =
    step.action?.type === "advance"
      ? { href: slip, label: "Abrir la hoja de empaque", icon: "print" as const, tab: false }
      : step.action?.type === "shipment" &&
          step.action.to === "in_transit" &&
          active?.booking &&
          active.providerRef &&
          active.labelRef
        ? {
            href: labelHref(active),
            label: "Descargar la guía (PDF)",
            icon: "download" as const,
            tab: true,
          }
        : step.action?.type === "shipment" && active?.trackingUrl
          ? {
              href: active.trackingUrl,
              label: "Ver el rastreo",
              icon: "external" as const,
              tab: true,
            }
          : null;
  const paperLink = paper ? (
    <a
      href={paper.href}
      className={styles.button}
      data-variant="quiet"
      target={paper.tab ? "_blank" : undefined}
      rel={paper.tab ? "noopener noreferrer" : undefined}
    >
      <Icon name={paper.icon} />
      {paper.label}
    </a>
  ) : null;

  const mainButton = ((): React.ReactNode => {
    const a = step.action;
    if (!a) return null;
    if (a.type === "advance")
      return (
        <OrderForm action={advanceAction} order={order} fields={{ to: a.to }}>
          <Submit className={styles.mainButton}>{a.label}</Submit>
        </OrderForm>
      );
    if (a.type === "resume")
      return (
        <OrderForm action={resumeAction} order={order}>
          <Submit className={styles.mainButton}>{a.label}</Submit>
        </OrderForm>
      );
    if (a.type === "reconcile")
      return (
        <OrderForm action={reconcileAction} order={order}>
          <Submit className={styles.mainButton}>{a.label}</Submit>
        </OrderForm>
      );
    if (a.type === "shipment")
      return (
        <OrderForm
          action={shipmentStateAction}
          order={order}
          fields={{ shipmentId: a.shipmentId, to: a.to }}
        >
          <Ask label={a.label} question={a.confirm} className={styles.mainButton} />
        </OrderForm>
      );
    if (a.what === "refund" && refund) {
      if (refundsOff) return null;
      const sum = money(refund.amount.amount);
      return (
        <OrderForm action={submitRefundAction} order={order} fields={{ refundId: refund.id }}>
          <Ask
            label={`Devolver ${sum}`}
            question={{
              title: `¿Devolver ${sum} al cliente?`,
              button: `Sí, devolver ${sum}`,
              effects: [
                "El dinero sale de la cuenta de Mercado Pago de NEOGEN.",
                "Es el total del pedido.",
                "El cliente recibe un aviso cuando Mercado Pago lo confirme.",
                "No se puede deshacer.",
              ],
            }}
            className={styles.mainButton}
          />
        </OrderForm>
      );
    }
    if (a.what === "cancel_label" && active)
      return (
        <OrderForm action={cancelLabelAction} order={order} fields={{ shipmentId: active.id }}>
          <Ask
            label="Cancelar la guía"
            question={{
              title: "¿Cancelar esta guía?",
              button: "Sí, cancelar la guía",
              effects: [
                "La etiqueta deja de servir: no la pegues en ningún paquete.",
                "No se mueve dinero del cliente.",
                "La paquetería puede negarse si ya recogió el paquete.",
                "No se puede deshacer.",
              ],
            }}
            className={styles.mainButton}
          />
        </OrderForm>
      );
    if (a.what === "void_shipment" && active)
      return (
        <OrderForm
          action={shipmentStateAction}
          order={order}
          fields={{ shipmentId: active.id, to: "cancelled" }}
        >
          <Ask label="Anular este envío" question={VOID_QUESTION} className={styles.mainButton} />
        </OrderForm>
      );
    if (a.what === "outcome" && active)
      return (
        <div className={styles.options}>
          <OrderForm
            action={shipmentStateAction}
            order={order}
            fields={{ shipmentId: active.id, to: "in_transit" }}
          >
            <Submit className={styles.option}>
              <OptionFace {...BACK_ON_ITS_WAY} />
            </Submit>
          </OrderForm>
          <OrderForm
            action={shipmentStateAction}
            order={order}
            fields={{ shipmentId: active.id, to: "delivered" }}
          >
            <Ask
              label={<OptionFace {...PARCEL.delivered} />}
              question={DELIVERED_CONFIRM}
              className={styles.option}
            />
          </OrderForm>
          <OrderForm
            action={shipmentStateAction}
            order={order}
            fields={{ shipmentId: active.id, to: "returned" }}
          >
            <Ask
              label={<OptionFace {...PARCEL.returned} />}
              question={RETURNED_CONFIRM}
              className={styles.option}
            />
          </OrderForm>
        </div>
      );
    if (a.what === "ship") {
      if (!wanted)
        return (
          <SheetLink to="registrar-envio" className={styles.mainButton}>
            Registrar el envío
          </SheetLink>
        );
      return (
        <>
          {labelsOff ? labelsAreOff : null}
          <div className={styles.options}>
            {labelsOff ? null : (
              <OrderForm action={bookLabelAction} order={order}>
                <Submit className={styles.option}>
                  <OptionFace
                    icon="label"
                    title="Comprar la guía"
                    hint="Con la paquetería que eligió el cliente. Nunca compra dos para un pedido."
                  />
                </Submit>
              </OrderForm>
            )}
            <SheetLink to="registrar-envio" className={styles.option}>
              <OptionFace
                icon="truck"
                title="Lo envío por mi cuenta"
                hint="Contrataste otra paquetería: anota cuál y su número de rastreo."
              />
            </SheetLink>
          </div>
        </>
      );
    }
    if (a.what === "label" && active) {
      if (lookFirst)
        return (
          <div className={styles.options}>
            <SheetLink to="rastreo" className={styles.option}>
              <OptionFace
                icon="hash"
                title="Sí existe: anotar su número"
                hint="Usa el número de rastreo que aparece en Skydropx."
              />
            </SheetLink>
            <SheetLink to="anular-envio" className={styles.option}>
              <OptionFace
                icon="label"
                title="No existe: anular este envío"
                hint="Después podrás comprar otra guía."
              />
            </SheetLink>
          </div>
        );
      if (!retryable) return null;
      return labelsOff ? (
        labelsAreOff
      ) : (
        <OrderForm action={bookLabelAction} order={order} fields={{ shipmentId: active.id }}>
          <Submit className={styles.mainButton}>{retryLabel}</Submit>
        </OrderForm>
      );
    }
    return null;
  })();
  /* These answer with cards, which take the whole width under the words. */
  const wide = here === "outcome" || here === "ship" || (here === "label" && lookFirst);

  const todo =
    here === "refund" && refund && refundsOff
      ? [
          { text: "El reembolso ya quedó registrado.", done: true },
          {
            text: `Entra a la cuenta de Mercado Pago y devuelve ${money(refund.amount.amount)} desde ahí. Este sitio tiene apagados los reembolsos reales. Cuando Mercado Pago lo confirme, este pedido se actualiza solo.`,
          },
        ]
      : step.todo;
  const bookingError = active?.booking?.lastError
    ? (OPS.bookingErrors[active.booking.lastError] ?? "la paquetería no explicó por qué")
    : null;
  const detail =
    here === "label" && lookFirst
      ? "No se sabe si la guía existe. Búscala en Skydropx y elige qué encontraste."
      : here === "label" && bookingError
        ? `${step.detail} Motivo: ${bookingError}.`
        : step.detail;

  /* What goes in the box, with its picture. */
  const packing = [
    ...order.lines.map((l) => ({ ...l, gift: false })),
    ...(order.gifts ?? []).map((g) => ({ ...g, gift: true })),
  ];
  const packingList = (
    <ul className={styles.packing}>
      {packing.map((l, i) => (
        <li key={i}>
          <Picture src={pictures[l.variantId]} />
          <strong className={styles.packingQty}>{l.quantity} ×</strong>
          <span className={styles.packingName}>
            {l.name}
            <span>
              {l.presentation}
              {l.gift ? " · regalo" : ""}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );

  /* History, newest first, grouped by day in Mexico City. */
  const events = [...order.events].reverse();
  const days: { day: string; events: OrderEvent[] }[] = [];
  for (const e of events) {
    const day = dayFormat.format(new Date(e.at));
    const last = days.at(-1);
    if (last && last.day === day) last.events.push(e);
    else days.push({ day, events: [e] });
  }
  const sentMails = messages.filter((m) => m.status === "sent").length;

  return (
    <Shell current="orders" operator={operator}>
      <PageHeader
        back={{ href: "/ops/pedidos", label: "Pedidos" }}
        title={`Pedido de ${order.contact.name}`}
        description={
          <>
            <span className={styles.reference}>{order.id}</span> · {units}{" "}
            {units === 1 ? "unidad" : "unidades"} · {money(order.totals.total.amount)} · recibido{" "}
            <span title={dateTime.format(new Date(order.createdAt))}>
              {age(order.createdAt, nowMs)}
            </span>
          </>
        }
        actions={
          step.action?.type === "advance" && !todo?.some((t) => t.button === "items") ? null : (
            <Link href={slip} className={styles.button} data-variant="quiet">
              <Icon name="print" />
              Hoja de empaque
            </Link>
          )
        }
      />

      <Flash ok={ok} error={error} />

      {/* ---- where it is, and the one thing to do ------------------------- */}
      <section
        id="preparacion"
        className={styles.nextBlock}
        data-kind={step.kind}
        aria-labelledby="next-title"
      >
        {/* Where the shipping, payment and cancelling actions return. */}
        <span id="envio" className={styles.anchor} />
        <span id="pago" className={styles.anchor} />
        <span id="cancelar" className={styles.anchor} />
        <div className={styles.nextProgress}>
          {exception ? (
            <State tone={exception.tone} strong>
              {exception.label}
            </State>
          ) : null}
          <Progress
            steps={lifecycle(order, now, missing?.size === 0)}
            date={(iso) => dateTime.format(new Date(iso))}
          />
        </div>
        <div className={`${styles.nextRow} ${styles.noPrint}`}>
          <div className={styles.nextText}>
            <p className={styles.nextLabel}>
              {step.kind === "act"
                ? "Qué hacer ahora"
                : step.kind === "problem"
                  ? "Necesita tu ayuda"
                  : step.kind === "wait"
                    ? "Por ahora, espera"
                    : "Terminado"}
            </p>
            <h2 id="next-title" className={styles.nextTitle}>
              {step.title}
            </h2>
            {detail ? <p className={styles.nextDetail}>{detail}</p> : null}
          </div>
          {todo ? (
            <ol className={styles.todo}>
              {todo.map((t, i) => (
                <li key={t.text} data-done={t.done || undefined}>
                  <span className={styles.todoNumber} aria-hidden="true">
                    {t.done ? <Icon name="check" /> : i + 1}
                  </span>
                  <span className={styles.todoText}>
                    {t.done ? <span className="sr-only">Hecho: </span> : null}
                    {t.text}
                  </span>
                  {t.button === "paper" ? (
                    paperLink
                  ) : t.button === "items" ? (
                    <div className={styles.todoWide}>{packingList}</div>
                  ) : t.button === "action" ? (
                    wide ? (
                      <div className={styles.todoWide}>{mainButton}</div>
                    ) : (
                      mainButton
                    )
                  ) : null}
                </li>
              ))}
            </ol>
          ) : wide ? (
            <div className={styles.todoWide}>{mainButton}</div>
          ) : paperLink || mainButton ? (
            <div className={styles.nextActions}>
              {paperLink}
              {mainButton}
            </div>
          ) : null}
        </div>
        {undo ? (
          <form action={advanceAction} className={`${styles.undo} ${styles.noPrint}`}>
            <input type="hidden" name="orderId" value={order.id} />
            <input type="hidden" name="to" value={undo.to} />
            <span>¿Te equivocaste?</span>
            <Submit className={styles.linkButton}>{undo.label}</Submit>
          </form>
        ) : null}
        {reasons.length > 0 ? (
          <ul className={`${styles.attentionList} ${styles.noPrint}`} aria-label="Avisos">
            {reasons.map((r) => {
              const fix =
                r === "carrier_cancel_pending" && active && labelUnknown(order, active)
                  ? { href: "#anular-envio", label: "Anular el envío" }
                  : FIX[r];
              /* The label is asked for right here, not in another section. */
              const buys =
                !labelsOff &&
                ((r === "shipping_failed" && retryable) || (r === "shipping_unbooked" && wanted));
              return (
                <li key={r}>
                  <State tone="bad" strong>
                    {OPS.attention[r]}
                  </State>
                  <span className={styles.actions}>
                    {buys ? (
                      <OrderForm
                        action={bookLabelAction}
                        order={order}
                        fields={retryable && active ? { shipmentId: active.id } : {}}
                      >
                        <Submit className={styles.button} variant="quiet">
                          <Icon name="label" />
                          {retryable ? retryLabel : "Comprar la guía"}
                        </Submit>
                      </OrderForm>
                    ) : fix ? (
                      <a href={fix.href} className={styles.textLink}>
                        {fix.label}
                      </a>
                    ) : null}
                    {ACKNOWLEDGEABLE.includes(r) ? (
                      <OrderForm action={ackAction} order={order} fields={{ reason: r }}>
                        <Submit className={styles.button} variant="quiet" size="small">
                          Ya lo revisé
                        </Submit>
                      </OrderForm>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      <Intents
        order={order}
        now={now}
        step={step}
        dispatched={dispatched}
        cancellable={cancellable}
        correctable={correctable}
      />

      <div className={styles.detail}>
        <div className={styles.column}>
          {/* ---------------------------------------------------- items */}
          <Section id="articulos" title="Qué lleva">
            <ul className={styles.items}>
              {order.lines.map((line, index) => {
                const assigned = order.fulfilment.lots.filter((a) => a.line === index);
                const available = lotsFor(line.variantId);
                return (
                  <li key={index} className={styles.item}>
                    <div className={styles.itemMain}>
                      <Picture src={pictures[line.variantId]} />
                      <span>
                        <span className={styles.itemName}>{line.name}</span>
                        <span className={styles.itemDetail}>
                          {line.presentation} · <strong>{line.quantity}</strong>{" "}
                          {line.quantity === 1 ? "unidad" : "unidades"}
                        </span>
                        {line.madeToOrder ? (
                          <State tone={missing?.has(line.variantId) ? "warn" : "quiet"}>
                            {missing?.has(line.variantId)
                              ? `Sobre pedido · ${missing.get(line.variantId) === 1 ? "falta 1" : `faltan ${missing.get(line.variantId)}`}`
                              : "Sobre pedido"}
                          </State>
                        ) : null}
                      </span>
                      <span className={styles.itemPrice}>
                        {money(line.lineTotal.amount)}
                        {line.quantity > 1 ? (
                          <span className={styles.muted}>{money(line.unitPrice.amount)} c/u</span>
                        ) : null}
                      </span>
                    </div>
                    {assigned.length > 0 || available.length > 0 ? (
                      <div className={styles.itemLots}>
                        {assigned.map((a) => (
                          <span key={a.lotId} className={styles.lot}>
                            Lote <span className={styles.mono}>{a.lotId}</span> × {a.quantity}
                            {canAssign ? (
                              <form action={unassignLotAction}>
                                <input type="hidden" name="orderId" value={order.id} />
                                <input type="hidden" name="line" value={index} />
                                <input type="hidden" name="lotId" value={a.lotId} />
                                <Submit
                                  className={styles.button}
                                  variant="quiet"
                                  size="small"
                                  label={`Quitar lote ${a.lotId}`}
                                >
                                  Quitar
                                </Submit>
                              </form>
                            ) : null}
                          </span>
                        ))}
                        {canAssign && available.length > 0 ? (
                          <details className={`${styles.inlineFold} ${styles.noPrint}`}>
                            <summary>
                              {assigned.length > 0
                                ? "Añadir otro lote"
                                : "Indicar el lote (opcional)"}
                            </summary>
                            <form action={assignLotAction} className={styles.inlineForm}>
                              <input type="hidden" name="orderId" value={order.id} />
                              <input type="hidden" name="line" value={index} />
                              <label className={styles.label}>
                                <span className={styles.labelText}>Lote</span>
                                <select name="lotId" className={styles.select}>
                                  {available.map((lot) => (
                                    <option key={lot.id} value={lot.id}>
                                      {lot.id}
                                      {lot.status === "in-stock" ? "" : ` · ${lot.status}`}
                                      {lot.expiresOn ? ` · caduca ${lot.expiresOn}` : ""}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className={styles.label}>
                                <span className={styles.labelText}>Unidades</span>
                                <input
                                  name="quantity"
                                  type="number"
                                  min={1}
                                  max={line.quantity}
                                  defaultValue={line.quantity}
                                  className={`${styles.input} ${styles.inputNarrow}`}
                                />
                              </label>
                              <Submit className={styles.button} variant="quiet">
                                Guardar lote
                              </Submit>
                            </form>
                          </details>
                        ) : null}
                        {assigned.length === 0 && !canAssign ? (
                          <span className={styles.muted}>Sin lote asignado.</span>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
              {(order.gifts ?? []).map((gift) => (
                <li key={`gift-${gift.variantId}`} className={styles.item}>
                  <div className={styles.itemMain}>
                    <Picture src={pictures[gift.variantId]} />
                    <span>
                      <span className={styles.itemName}>{gift.name}</span>
                      <span className={styles.itemDetail}>
                        {gift.presentation} · <strong>{gift.quantity}</strong>{" "}
                        {gift.quantity === 1 ? "unidad" : "unidades"}
                      </span>
                    </span>
                    <span className={styles.itemPrice}>De regalo</span>
                  </div>
                </li>
              ))}
            </ul>
            {registryEmpty ? (
              <p className={styles.hint}>
                No hay lotes registrados de estos productos. No impide prepararlos ni enviarlos.
              </p>
            ) : null}
          </Section>

          {/* -------------------------------------------------- shipment */}
          <Section
            id="guia"
            title="Envío"
            aside={
              <State tone={parcel.tone} label="Envío" strong>
                {parcel.label}
              </State>
            }
          >
            <div className={styles.fact}>
              <span className={styles.badge}>
                <Icon name="pin" />
              </span>
              <div className={styles.factText}>
                <span className={styles.factLabel}>Se entrega a</span>
                <strong>{order.shipping.recipient}</strong>
                <span>{formatAddress(order.shipping)}</span>
                {order.shipping.notes ? (
                  <span className={styles.muted}>Indicaciones: {order.shipping.notes}</span>
                ) : null}
              </div>
              {correctable ? (
                <SheetLink to="corregir" className={`${styles.textLink} ${styles.noPrint}`}>
                  Cambiar
                </SheetLink>
              ) : null}
            </div>

            {order.shipments.length === 0 && !(paid && f === "ready_to_ship") ? (
              <div className={styles.fact}>
                <span className={styles.badge}>
                  <Icon name="truck" />
                </span>
                <p className={styles.factText}>
                  {f === "cancelled"
                    ? "No se envió: el pedido está cancelado."
                    : order.delivery.quote
                      ? `${tierOf(order.delivery) === "priority" ? "Envío prioritario: el cliente pagó la diferencia" : "Envío incluido"}. Sale por ${order.delivery.quote.carrier} · ${order.delivery.quote.service}.${labelsOff ? "" : waitsForProduct(order) ? " La guía se compra sola cuando empieces a prepararlo." : " La guía se compra sola al confirmarse el pago."}`
                      : "Aquí verás el envío cuando el pedido esté empacado."}
                </p>
              </div>
            ) : null}

            {wanted && here !== "ship" ? (
              labelsOff ? (
                labelsAreOff
              ) : (
                <div className={styles.noPrint}>
                  <ActionRow
                    action={bookLabelAction}
                    order={order}
                    label="Comprar la guía"
                    icon="label"
                    effects={["Nunca compra dos guías para un pedido", E.noNotice]}
                  />
                </div>
              )
            ) : null}

            {order.shipments.map((s: Shipment) => {
              /* A cancelled label still prints, with an address nobody should use. */
              const labelUsable =
                s.booking &&
                s.providerRef &&
                s.labelRef &&
                s.state !== "cancelled" &&
                !(order.cancellation && s.state === "pending");
              /* Once: the step above already has it. */
              const labelAbove = paper?.href === labelHref(s);
              const current = s.id === active?.id;
              const suffix = current ? "" : `-${s.id}`;
              return (
                <article key={s.id} className={styles.shipment}>
                  <div className={styles.fact}>
                    <span className={styles.badge}>
                      <Icon name="truck" />
                    </span>
                    <div className={styles.factText}>
                      <span className={styles.factLabel}>
                        {s.carrier ?? "Paquetería sin indicar"}
                        {s.service ? ` · ${s.service}` : ""}
                      </span>
                      {s.trackingNumber ? (
                        <strong className={styles.tracking}>{s.trackingNumber}</strong>
                      ) : (
                        <span>Sin número de rastreo todavía</span>
                      )}
                      {order.shipments.length > 1 ? (
                        <State tone={SHIPMENT_TONE[s.state]} label="Estado de este envío">
                          {OPS.shipment[s.state]}
                        </State>
                      ) : null}
                      {s.shippedAt ? (
                        <span>Salió el {dateTime.format(new Date(s.shippedAt))}</span>
                      ) : null}
                      {s.deliveredAt ? (
                        <span>Se entregó el {dateTime.format(new Date(s.deliveredAt))}</span>
                      ) : null}
                      {s.exception ? (
                        <State tone="bad" strong>
                          Problema: {OPS.shipmentException[s.exception]}
                        </State>
                      ) : null}
                      {s.booking && s.booking.status !== "created" ? (
                        <>
                          <State
                            tone={
                              s.booking.status === "failed" || s.booking.lastError ? "bad" : "warn"
                            }
                            strong
                          >
                            {s.booking.status === "failed"
                              ? "No se pudo comprar la guía"
                              : s.booking.lastError
                                ? "Todavía no se pudo comprar la guía"
                                : "La paquetería está generando la guía"}
                          </State>
                          {s.booking.lastError ? (
                            <span className={styles.muted}>
                              Motivo:{" "}
                              {OPS.bookingErrors[s.booking.lastError] ??
                                "la paquetería no explicó por qué"}{" "}
                              ({s.booking.attempts}{" "}
                              {s.booking.attempts === 1 ? "intento" : "intentos"})
                            </span>
                          ) : null}
                        </>
                      ) : null}
                    </div>
                  </div>

                  {current &&
                  here !== "label" &&
                  here !== "void_shipment" &&
                  labelUnknown(order, s) ? (
                    <p className={styles.hint}>
                      {order.cancellation
                        ? "Búscala en Skydropx. Si existe, cancélala ahí. Cuando estés seguro de que no hay una guía activa, anula este envío."
                        : lookFirst
                          ? "Búscala en Skydropx. Si existe, anota su número de rastreo. Si no existe, anula este envío y compra otra guía."
                          : null}
                    </p>
                  ) : null}

                  <div className={`${styles.tools} ${styles.noPrint}`}>
                    {current && retryable && here !== "label" ? (
                      labelsOff ? (
                        labelsAreOff
                      ) : (
                        <OrderForm
                          action={bookLabelAction}
                          order={order}
                          fields={{ shipmentId: s.id }}
                        >
                          <Submit className={styles.button} variant="quiet">
                            <Icon name="label" />
                            {retryLabel}
                          </Submit>
                        </OrderForm>
                      )
                    ) : null}
                    {s.trackingUrl && paper?.href !== s.trackingUrl ? (
                      <a
                        href={s.trackingUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                        className={styles.button}
                        data-variant="quiet"
                      >
                        <Icon name="external" />
                        Ver dónde está
                      </a>
                    ) : null}
                    {labelUsable && !labelAbove ? (
                      <a
                        className={styles.button}
                        data-variant="quiet"
                        href={labelHref(s)}
                        target="_blank"
                        rel="noopener"
                      >
                        <Icon name="download" />
                        Descargar la guía (PDF)
                      </a>
                    ) : null}
                    {s.booking && s.providerRef && s.state !== "cancelled" ? (
                      <ActionRow
                        action={refreshShipmentAction}
                        order={order}
                        label="Actualizar el rastreo"
                        icon="refresh"
                      />
                    ) : null}
                    {s.state !== "cancelled" && s.state !== "returned" ? (
                      <SheetLink
                        to={`rastreo${suffix}`}
                        className={styles.button}
                        data-variant="quiet"
                      >
                        <Icon name="pencil" />
                        {s.trackingNumber ? "Corregir el número" : "Añadir el número"}
                      </SheetLink>
                    ) : null}
                    <SheetLink
                      to={`costos${suffix}`}
                      className={styles.button}
                      data-variant="quiet"
                    >
                      <Icon name="list" />
                      Costos y datos técnicos
                    </SheetLink>
                  </div>

                  {s.state !== "cancelled" && s.state !== "returned" ? (
                    <Sheet
                      id={`rastreo${suffix}`}
                      icon="hash"
                      title={
                        s.trackingNumber
                          ? "Corregir el número de rastreo"
                          : "Añadir el número de rastreo"
                      }
                    >
                      <TrackingForm order={order} shipment={s} />
                    </Sheet>
                  ) : null}
                  <Sheet
                    id={`costos${suffix}`}
                    icon="list"
                    title="Costos y datos técnicos del envío"
                  >
                    <dl className={styles.facts}>
                      {s.booking ? (
                        <>
                          <dt>Costo de la guía</dt>
                          <dd>{money(s.booking.cost.amount)}</dd>
                          <dt>Pagó el cliente</dt>
                          <dd>{money(order.totals.shipping.amount)}</dd>
                          <dt>Pagó NEOGEN (envío incluido)</dt>
                          <dd>{money(order.delivery.quote?.subsidy.amount ?? 0)}</dd>
                          <dt>Guía</dt>
                          <dd>
                            {s.booking.status === "created"
                              ? "Comprada"
                              : s.booking.status === "failed"
                                ? "No se pudo comprar"
                                : "En proceso"}
                          </dd>
                        </>
                      ) : null}
                      <dt>Registrado</dt>
                      <dd>{s.provider === "manual" ? "A mano" : s.provider}</dd>
                      <dt>Identificador</dt>
                      <dd className={styles.mono}>
                        {s.id}
                        {s.providerRef ? ` · ${s.providerRef}` : ""}
                      </dd>
                      {s.providerStatus ? (
                        <>
                          <dt>Estado según la paquetería</dt>
                          <dd className={styles.mono}>{s.providerStatus}</dd>
                        </>
                      ) : null}
                    </dl>
                  </Sheet>
                </article>
              );
            })}
          </Section>

          {/* ----------------------------------------------- the record */}
          <Section id="historial" title="Qué ha pasado">
            <ol className={styles.timeline} data-dated>
              {events.slice(0, RECENT).map((e) => (
                <EventItem key={e.seq} event={e} dated />
              ))}
            </ol>
            <div className={`${styles.tools} ${styles.noPrint}`}>
              <SheetLink to="historial-completo" className={styles.button} data-variant="quiet">
                <Icon name="clock" />
                Ver todo el historial ({order.events.length})
              </SheetLink>
              <SheetLink to="correos" className={styles.button} data-variant="quiet">
                <Icon name="mail" />
                Correos enviados ({sentMails} de {messages.length})
              </SheetLink>
            </div>
          </Section>

          <section aria-labelledby="detalles-title" className={styles.noPrint}>
            <h2 id="detalles-title" className={styles.groupTitle}>
              Para consultar o anotar
            </h2>
            <div className={styles.tools}>
              <SheetLink to="apartado" className={styles.button} data-variant="quiet">
                <Icon name="box" />
                Producto apartado
              </SheetLink>
              <SheetLink to="datos-pago" className={styles.button} data-variant="quiet">
                <Icon name="list" />
                Datos técnicos del pago
              </SheetLink>
              <SheetLink to="otro-sistema" className={styles.button} data-variant="quiet">
                <Icon name="hash" />
                Anotar el número de otro sistema
              </SheetLink>
            </div>
          </section>

          <Sheet id="historial-completo" icon="clock" title="Todo lo que ha pasado" wide>
            <label className={styles.check}>
              <input type="checkbox" className={styles.techToggle} />
              Mostrar los datos técnicos
            </label>
            {days.map((d) => (
              <div key={d.day} className={styles.historyDay}>
                <h3 className={styles.historyDate}>{d.day}</h3>
                <ol className={styles.timeline}>
                  {d.events.map((e) => (
                    <EventItem key={e.seq} event={e} />
                  ))}
                </ol>
              </div>
            ))}
          </Sheet>
          <Sheet id="correos" icon="mail" title="Correos de este pedido">
            {messages.length === 0 ? (
              <p className={styles.hint}>
                Se crean solos cuando se confirma el pago, sale el paquete, se entrega, se cancela o
                se reembolsa.
              </p>
            ) : (
              <ul className={styles.plainList}>
                {messages.map((m) => (
                  <li key={m.message.id} className={styles.spreadRow}>
                    <Link href={`/ops/mensajes?id=${encodeURIComponent(m.message.id)}`}>
                      {OPS.messages[m.message.kind]}
                    </Link>
                    <State
                      tone={m.status === "sent" ? "good" : m.status === "failed" ? "bad" : "warn"}
                    >
                      {OPS.outboxShort[m.status]}
                    </State>
                  </li>
                ))}
              </ul>
            )}
          </Sheet>
          <Sheet id="apartado" icon="box" title="Lo que este pedido tomó del inventario">
            {holds.length === 0 ? (
              <p className={styles.hint}>
                Estos productos no se han contado en Inventario, así que la tienda los ofrece con
                envío normal y no se apartan.
              </p>
            ) : (
              <ul className={styles.plainList}>
                {holds.map((h) => (
                  <li key={h.variantId} className={styles.spreadRow}>
                    <span>
                      {h.quantity} × {skuLabel(h.variantId)}
                    </span>
                    <span className={styles.muted}>{dateTime.format(new Date(h.updatedAt))}</span>
                    <State
                      tone={
                        h.status === "held" ? "active" : h.status === "consumed" ? "good" : "quiet"
                      }
                    >
                      {OPS.holdStatus[h.status] ?? h.status}
                    </State>
                  </li>
                ))}
              </ul>
            )}
          </Sheet>
          <Sheet id="datos-pago" icon="list" title="Datos técnicos del pago" wide>
            <p className={styles.sheetLead}>
              Referencias e intentos, por si te los pide Mercado Pago.
            </p>
            <dl className={styles.facts}>
              <dt>Referencia</dt>
              <dd className={styles.mono}>{order.providerRef ?? "—"}</dd>
              {decline ? (
                <>
                  <dt>Código</dt>
                  <dd className={styles.mono}>{decline}</dd>
                </>
              ) : null}
            </dl>
            {order.attempts.length > 0 ? (
              <div
                className={styles.tableWrap}
                tabIndex={0}
                role="region"
                aria-label="Intentos de pago"
              >
                <table className={styles.table}>
                  <caption className="sr-only">Intentos de pago</caption>
                  <thead>
                    <tr>
                      <th scope="col">Intento</th>
                      <th scope="col">Enviado</th>
                      <th scope="col">Resultado</th>
                      <th scope="col">Referencia</th>
                      <th scope="col">Código</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.attempts.map((a) => (
                      <tr key={a.seq}>
                        <td className={styles.mono}>{a.seq}</td>
                        <td>{dateTime.format(new Date(a.at))}</td>
                        <td>{OPS.attemptOutcomes[a.outcome] ?? a.outcome}</td>
                        <td className={styles.mono}>{a.providerRef ?? "—"}</td>
                        <td className={styles.mono}>{a.errorCode ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className={styles.hint}>Sin intentos de pago.</p>
            )}
          </Sheet>
          <Sheet id="otro-sistema" icon="hash" title="Anotar el número de otro sistema">
            <p className={styles.sheetLead}>Por ejemplo, de facturación o contabilidad.</p>
            <OrderForm action={externalRefAction} order={order} className={styles.form}>
              <label className={styles.label}>
                <span className={styles.labelText}>¿De qué sistema es?</span>
                <input
                  name="system"
                  className={styles.input}
                  maxLength={40}
                  placeholder="p. ej. Facturación"
                  required
                />
              </label>
              <label className={styles.label}>
                <span className={styles.labelText}>Número o referencia</span>
                <input name="ref" className={styles.input} maxLength={120} required />
              </label>
              <SheetActions label="Guardar" />
            </OrderForm>
          </Sheet>
          {paid && f === "ready_to_ship" && (!active || active.state === "returned") ? (
            <Sheet
              id="registrar-envio"
              icon="truck"
              title={wanted ? "Lo envío por mi cuenta" : "Registrar el envío"}
            >
              <ShipmentForm order={order} />
            </Sheet>
          ) : null}
        </div>

        <div className={styles.column}>
          {/* -------------------------------------------------- customer */}
          <Section id="cliente" title="Cliente">
            <div className={styles.fact}>
              <span className={styles.badge}>
                <Icon name="user" />
              </span>
              <div className={styles.factText}>
                <strong>{order.contact.name}</strong>
                <span>Habla {order.locale === "es" ? "español" : "inglés"}</span>
              </div>
            </div>
            <div className={styles.contact}>
              <a href={`tel:+${order.contact.phone}`}>
                <Icon name="phone" />
                <span>
                  <span className="sr-only">Llamar: </span>
                  {formatPhoneDisplay(order.contact.phone)}
                </span>
              </a>
              <a href={`mailto:${order.contact.email}`}>
                <Icon name="mail" />
                <span>
                  <span className="sr-only">Escribir: </span>
                  {order.contact.email}
                </span>
              </a>
            </div>
          </Section>

          {/* --------------------------------------------------- payment */}
          <Section
            id="cobro"
            title="Pago"
            aside={
              <State tone={PAYMENT_TONE[order.state]} label="Pago" strong>
                {OPS.payment[order.state]}
              </State>
            }
          >
            <dl className={styles.sums}>
              <dt>Productos</dt>
              <dd>{money(order.totals.subtotal.amount)}</dd>
              <dt>Envío</dt>
              <dd>
                {order.totals.shipping.amount === 0
                  ? "Gratis"
                  : money(order.totals.shipping.amount)}
              </dd>
              <dt>Total</dt>
              <dd>{money(order.totals.total.amount)}</dd>
            </dl>
            <p className={styles.sentence}>
              {order.state === "paid"
                ? `El cliente pagó ${money(order.totals.total.amount)}${whenPaid}.`
                : order.state === "refunded"
                  ? `Se devolvió el dinero${whenPaid}.`
                  : order.state === "disputed"
                    ? `El banco del cliente reclamó el cargo${whenPaid}.`
                    : inFlight
                      ? "Mercado Pago todavía no confirma ni rechaza el pago."
                      : order.state === "payment_failed"
                        ? "El último intento de pago no se completó."
                        : order.state === "cancelled"
                          ? "Se canceló sin cobrar nada."
                          : "El cliente todavía no intenta pagar."}
              {decline && order.state !== "paid"
                ? ` Motivo: ${(OPS.declines[decline] ?? decline).toLowerCase()}.`
                : ""}
              {provider?.mode() === "test" ? " Es un pago de prueba, sin dinero real." : ""}
            </p>

            {inFlight && step.action?.type !== "reconcile" ? (
              <ActionRow
                action={reconcileAction}
                order={order}
                label="Consultar a Mercado Pago"
                icon="refresh"
                effects={["Solo pregunta: no cancela ni cobra nada"]}
              />
            ) : null}
            {order.refunds.length > 0 ? (
              <ul className={styles.refunds}>
                {order.refunds.map((r) => (
                  <li key={r.id} className={styles.refund}>
                    <span className={styles.refundAmount}>
                      Reembolso de {money(r.amount.amount)}
                    </span>
                    <State
                      tone={
                        r.status === "confirmed" ? "good" : r.status === "failed" ? "bad" : "warn"
                      }
                    >
                      {OPS.refund[r.status]}
                    </State>
                    <span className={styles.muted}>
                      {OPS.refundReasons[r.reason]} · {dateTime.format(new Date(r.requestedAt))}
                      {r.requestedBy ? ` · ${r.requestedBy}` : ""}
                      {r.error ? ` · ${refundError(r.error)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </Section>

          {/* ----------------------------------------------------- terms */}
          <Section id="pedido" title="Condiciones del pedido">
            <dl className={styles.facts}>
              <dt>Entrega</dt>
              <dd>
                {order.delivery.quote
                  ? `${order.delivery.quote.carrier} · ${order.delivery.quote.service}`
                  : order.route === "priority"
                    ? "Ruta prioritaria"
                    : "Ruta nacional"}
                {order.delivery.estimateDays !== null
                  ? ` · ${order.delivery.estimateDays} ${
                      order.delivery.quote
                        ? order.delivery.estimateDays === 1
                          ? "día"
                          : "días"
                        : order.delivery.estimateDays === 1
                          ? "día hábil"
                          : "días hábiles"
                    } (estimado)`
                  : ""}
              </dd>
              {order.acknowledged.length ? (
                <>
                  <dt>Aceptó</dt>
                  <dd>
                    <ul className={styles.plainList}>
                      {order.acknowledged.map((a) => (
                        <li key={a.id}>
                          {OPS.acknowledgements[a.id] ?? a.id}{" "}
                          <span className={styles.muted}>
                            (v{a.version}, {dateTime.format(new Date(a.acceptedAt))})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </>
              ) : null}
              {order.cancellation ? (
                <>
                  <dt>Cancelado</dt>
                  <dd>
                    {OPS.cancelReasons[order.cancellation.reason]} ·{" "}
                    {dateTime.format(new Date(order.cancellation.at))}
                    {order.cancellation.by ? ` · ${order.cancellation.by}` : ""}
                  </dd>
                </>
              ) : null}
              {order.externalRefs.map((r) => (
                <Fragment key={`${r.system}:${r.ref}`}>
                  <dt>{r.system}</dt>
                  <dd className={styles.mono}>{r.ref}</dd>
                </Fragment>
              ))}
            </dl>
          </Section>

          {/* ----------------------------------------------------- notes */}
          <Section
            id="notas"
            title="Notas del equipo"
            description="El cliente nunca las ve. No se pueden borrar."
          >
            {order.notes.map((n, i) => (
              <div key={i}>
                <p className={styles.note}>{n.text}</p>
                <span className={styles.eventMeta}>
                  {n.by ?? "—"} · {dateTime.format(new Date(n.at))}
                </span>
              </div>
            ))}
            <form action={noteAction} className={`${styles.form} ${styles.noPrint}`}>
              <input type="hidden" name="orderId" value={order.id} />
              <label className={styles.label}>
                <span className="sr-only">Nueva nota</span>
                <textarea
                  name="text"
                  className={styles.textarea}
                  maxLength={1000}
                  placeholder="Escribe una nota…"
                  required
                />
              </label>
              <div>
                <Submit className={styles.button} variant="quiet">
                  Guardar nota
                </Submit>
              </div>
            </form>
          </Section>
        </div>
      </div>
    </Shell>
  );
}
