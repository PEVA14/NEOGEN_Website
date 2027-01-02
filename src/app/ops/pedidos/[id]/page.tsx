import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";

import { formatAddress, formatPhoneDisplay, MX_STATES, tierOf } from "@/domain/checkout";
import {
  ACKNOWLEDGEABLE,
  activeShipment,
  attentionReasons,
  cancelRefused,
  FULFILMENT_TRANSITIONS,
  labelUnknown,
  lastDecline,
  liveLabel,
  openRefund,
  paymentExpired,
  needsBooking,
  REQUOTE_UNANSWERED,
  SHIPMENT_TRANSITIONS,
  waitsForProduct,
} from "@/domain/order";
import { isOrderId } from "@/payments/instrument";
import { providerById } from "@/payments";
import {
  ackAction,
  advanceAction,
  assignLotAction,
  bookLabelAction,
  cancelAction,
  cancelLabelAction,
  correctDeliveryAction,
  expirePaymentAction,
  externalRefAction,
  holdAction,
  noteAction,
  recordShipmentAction,
  reconcileAction,
  refreshShipmentAction,
  requestRefundAction,
  resumeAction,
  shipmentStateAction,
  submitRefundAction,
  trackingAction,
  unassignLotAction,
} from "@/server/ops/actions";
import { requireOperator } from "@/server/ops/auth";
import { missingFor, skuLabel } from "@/server/ops/data";
import { lotsFor } from "@/server/orders";
import { refundsSwitchedOn } from "@/server/payments";
import { inventoryStore, notificationOutbox, orderRepository } from "@/server/persistence";
import { shippingProviderById } from "@/shipping";

import { age, dateTime, money, OPS, refundError } from "../../copy";
import {
  DELIVERED_CONFIRM,
  DISPATCH_CONFIRM,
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
import { ConfirmSubmit, Submit } from "../../client";
import { Effects, Fold, PageHeader, Progress, Section, State } from "../../ui";

import type { NextAction, Question } from "../../lifecycle";
import type {
  AttentionReason,
  EventState,
  Order,
  OrderEvent,
  Shipment,
  ShipmentState,
} from "@/domain/order";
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

/**
 * WHAT EACH SHIPMENT MOVE IS CALLED, AND WHAT IT DOES — keyed by where the
 * shipment is and where it goes, because "back to in transit" after an
 * incident is not the same act as dispatching. The moves themselves are the
 * domain's (`SHIPMENT_TRANSITIONS`); only their words live here.
 */
function shipmentMove(
  from: ShipmentState,
  to: ShipmentState,
): { label: string; effects: Parameters<typeof Effects>[0]["items"]; confirm?: Question } {
  if (to === "in_transit" && from === "pending") {
    return {
      label: "La paquetería ya lo tiene",
      effects: [{ text: E.irreversible, strong: true }, E.notifies, E.stockOut],
      confirm: DISPATCH_CONFIRM,
    };
  }
  if (to === "in_transit") {
    return {
      label: "Ya se resolvió: sigue en camino",
      effects: [E.noNotice],
    };
  }
  if (to === "exception") {
    return {
      label: "Hubo un problema con la entrega",
      effects: ["Marca el pedido para que alguien lo revise", E.reversible, E.noNotice],
    };
  }
  if (to === "delivered") {
    return {
      label: "Ya se entregó",
      effects: [E.notifies, "Termina el envío"],
      confirm: DELIVERED_CONFIRM,
    };
  }
  if (to === "returned") {
    return {
      label: "El paquete regresó a NEOGEN",
      effects: [
        { text: E.irreversible, strong: true },
        "No suma el producto al inventario: hazlo en Inventario",
        E.noNotice,
      ],
      confirm: {
        title: "¿El paquete ya está de vuelta en NEOGEN?",
        button: "Sí, ya regresó",
        effects: [
          "El envío se cierra como devuelto. No se puede deshacer.",
          "El producto no se suma solo: si se puede vender otra vez, súmalo en Inventario.",
          "El cliente no recibe ningún aviso.",
        ],
      },
    };
  }
  return {
    label: "Anular este envío",
    effects: ["El pedido no se cancela: podrás registrar otro envío", E.noNotice],
    confirm: {
      title: "¿Anular este envío?",
      button: "Sí, anularlo",
      effects: [
        "El pedido sigue en pie: podrás registrar otro envío.",
        "Si ya contrataste una guía por tu cuenta, cancélala también con la paquetería.",
        "El cliente no recibe ningún aviso.",
      ],
    },
  };
}

/** Where on the page a flagged problem is dealt with. */
const FIX: Partial<Record<AttentionReason, { href: string; label: string }>> = {
  payment_stalled: { href: "#pago", label: "Ir al pago" },
  refund_open: { href: "#pago", label: "Ir al reembolso" },
  shipping_failed: { href: "#envio", label: "Ir a la guía" },
  shipping_unbooked: { href: "#envio", label: "Ir a la guía" },
  shipment_exception: { href: "#envio", label: "Ir al envío" },
  carrier_cancel_pending: { href: "#envio", label: "Ir a la guía" },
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

function Hidden({ order }: { order: Order }) {
  return <input type="hidden" name="orderId" value={order.id} />;
}

/**
 * ONE ACTION, SELF-EXPLAINED: the button, then what it does. Posts to the
 * same server action, with the same fields, as before this layout existed.
 */
function ActionRow({
  action,
  order,
  fields = {},
  label,
  effects,
  confirm,
  variant = "quiet",
}: {
  action: (form: FormData) => Promise<void>;
  order: Order;
  fields?: Record<string, string>;
  label: string;
  effects: Parameters<typeof Effects>[0]["items"];
  /** Asked in a window before it happens; the server checks the answer. */
  confirm?: Question;
  variant?: "primary" | "quiet" | "danger";
}) {
  return (
    <form action={action} className={styles.actionRow}>
      <Hidden order={order} />
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {confirm ? (
        <Ask
          label={label}
          question={confirm}
          className={styles.button}
          variant={variant === "primary" ? undefined : variant}
        />
      ) : (
        <Submit className={styles.button} variant={variant === "primary" ? undefined : variant}>
          {label}
        </Submit>
      )}
      <Effects items={effects} />
    </form>
  );
}

/** A `Question` as its button and its window. */
function Ask({
  label,
  question,
  className,
  variant,
}: {
  label: string;
  question: Question;
  className: string;
  variant?: "quiet" | "danger";
}) {
  return (
    <ConfirmSubmit
      label={label}
      title={question.title}
      confirm={question.button}
      className={className}
      variant={variant}
    >
      <ul>
        {question.effects.map((effect) => (
          <li key={effect}>{effect}</li>
        ))}
      </ul>
    </ConfirmSubmit>
  );
}

/** Real labels are switched off: say so where the button would be, instead of offering it. */
function LabelsOff() {
  return (
    <p className={`${styles.hint} ${styles.noPrint}`}>
      La compra de guías reales está apagada en este sitio. Contrata el envío por tu cuenta y
      regístralo cuando el pedido esté empacado, o espera a que se active.
    </p>
  );
}

function TextField({
  name,
  label,
  value,
  ...input
}: {
  name: string;
  label: string;
  value: string | null;
} & Omit<React.ComponentProps<"input">, "name" | "value" | "defaultValue" | "className">) {
  return (
    <label className={styles.label}>
      <span className={styles.labelText}>{label}</span>
      <input name={name} defaultValue={value ?? ""} className={styles.input} {...input} />
    </label>
  );
}

/**
 * CORRECT THE ADDRESS OR THE CONTACT, until the parcel leaves. The server
 * validates with the same rules as checkout; the limits here only save a trip.
 */
function CorrectionForm({ order, replacesLabel }: { order: Order; replacesLabel: boolean }) {
  const a = order.shipping;
  const c = order.contact;
  return (
    <Fold
      id="corregir"
      title="Corregir la dirección o el contacto"
      hint="Se puede hasta que el paquete salga."
    >
      <form action={correctDeliveryAction} className={styles.form}>
        <Hidden order={order} />
        <h3 className={styles.formTitle}>Dirección de entrega</h3>
        <div className={styles.formRow}>
          <TextField
            name="recipient"
            label="Quién recibe"
            value={a.recipient}
            maxLength={120}
            required
          />
          <TextField name="street" label="Calle" value={a.street} maxLength={160} required />
          <TextField
            name="numeroExterior"
            label="Número exterior"
            value={a.numeroExterior}
            maxLength={20}
            required
          />
          <TextField
            name="numeroInterior"
            label="Número interior (opcional)"
            value={a.numeroInterior}
            maxLength={20}
          />
          <TextField name="colonia" label="Colonia" value={a.colonia} maxLength={120} required />
          <TextField
            name="postalCode"
            label="Código postal"
            value={a.postalCode}
            inputMode="numeric"
            pattern="[0-9]{5}"
            title="5 dígitos"
            maxLength={5}
            required
          />
          <TextField name="city" label="Ciudad" value={a.city} maxLength={120} required />
          <label className={styles.label}>
            <span className={styles.labelText}>Estado</span>
            <select name="state" defaultValue={a.state} className={styles.select} required>
              {MX_STATES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <TextField
          name="notes"
          label="Indicaciones para la entrega (opcional)"
          value={a.notes}
          maxLength={400}
        />
        <h3 className={styles.formTitle}>Contacto</h3>
        <div className={styles.formRow}>
          <TextField name="name" label="Nombre" value={c.name} maxLength={120} required />
          <TextField
            name="phone"
            label="Teléfono"
            value={formatPhoneDisplay(c.phone)}
            type="tel"
            maxLength={40}
            required
          />
          <TextField
            name="email"
            label="Correo"
            value={c.email}
            type="email"
            maxLength={254}
            required
          />
        </div>
        <p className={styles.hint}>
          El precio que pagó el cliente no cambia. Si cambia el correo, los avisos que falten llegan
          al nuevo; los que ya salieron no se repiten, y el enlace del correo anterior deja de
          servir.
        </p>
        {replacesLabel ? (
          <label className={styles.check}>
            <input type="checkbox" name="replaceLabel" value="yes" required />
            Entiendo que, si cambio la dirección o el teléfono, la guía actual se cancela y debo
            comprar otra
          </label>
        ) : null}
        <div className={styles.actionRow}>
          <Submit className={styles.button}>Guardar la corrección</Submit>
          <Effects
            items={[E.noMoney, E.noNotice, "En el historial queda qué dato cambió y quién lo hizo"]}
          />
        </div>
      </form>
    </Fold>
  );
}

/** The next-step block's button, from the existing action it names. */
function NextButton({ order, action }: { order: Order; action: NextAction }) {
  if (action.type === "jump") {
    return (
      <a href={action.href} className={styles.mainButton}>
        {action.label}
      </a>
    );
  }
  const [act, fields]: [(form: FormData) => Promise<void>, Record<string, string>] =
    action.type === "advance"
      ? [advanceAction, { to: action.to }]
      : action.type === "resume"
        ? [resumeAction, {}]
        : action.type === "shipment"
          ? [shipmentStateAction, { shipmentId: action.shipmentId, to: action.to }]
          : [reconcileAction, {}];
  return (
    <form action={act}>
      <Hidden order={order} />
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {action.type === "shipment" ? (
        <Ask label={action.label} question={action.confirm} className={styles.mainButton} />
      ) : (
        <Submit className={styles.mainButton}>{action.label}</Submit>
      )}
    </form>
  );
}

/**
 * ONE ORDER — what to do now, then everything else.
 *
 * Top to bottom: how far along it is, the ONE next step with its button, then
 * what is in it, its shipping and its payment. What is rarely needed —
 * pausing, stepping back, refunding, cancelling, the history and the
 * technical record — waits in folds named by the question a person would
 * ask. Every form offers only what is legal from where the order is now, and
 * the server refuses anything else regardless (`server/ops/actions.ts`).
 *
 * ANCHORS ARE A CONTRACT: actions return to `#preparacion`, `#envio`,
 * `#pago`, `#articulos`, `#notas` and `#cancelar`. `#preparacion` is the
 * next-step block itself, so after a step the page shows the one that follows.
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
  const f = order.fulfilment.state;
  const paid = order.state === "paid";
  const active = activeShipment(order);
  const refund = openRefund(order);
  const refundToSend = refund && (refund.status === "requested" || refund.status === "failed");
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
  const labelToReplace = active !== null && liveLabel(active);
  const labelsOff = order.delivery.quote
    ? shippingProviderById(order.delivery.quote.provider)?.labels() === "off"
    : false;
  const refundsOff = provider !== null && !refundsSwitchedOn(provider);
  const registryEmpty = order.lines.every((l) => lotsFor(l.variantId).length === 0);

  /* What is flagged and not already said by the next step. */
  const reasons = attentionReasons(order, now).filter((r) => !step.covers?.includes(r));

  /*
   * The preparation moves that are legal now, minus the one the next step
   * already offers: each action appears once on the page.
   */
  const nextTo = step.action?.type === "advance" ? step.action.to : null;
  const moves: {
    to: string;
    title: string;
    label: string;
    effects: string[];
    /** Undoes the step just taken. */
    back?: boolean;
  }[] = [];
  if (paid && f !== "on_hold" && FULFILMENT_TRANSITIONS[f].includes("preparing")) {
    if (nextTo !== "preparing") {
      moves.push(
        f === "ready_to_ship"
          ? {
              to: "preparing",
              title: "Todavía no está empacado",
              label: "Regresar a «En preparación»",
              effects: [E.reversible, E.noNotice],
              back: true,
            }
          : {
              to: "preparing",
              title: "Empezar a prepararlo",
              label: "Empezar a preparar",
              effects: [E.reversible, E.noNotice],
            },
      );
    }
  }
  if (paid && f === "preparing") {
    if (nextTo !== "ready_to_ship") {
      moves.push({
        to: "ready_to_ship",
        title: "Ya terminé de empacarlo",
        label: "Ya está empacado",
        effects: [E.reversible, E.noNotice],
      });
    }
    moves.push({
      to: "queued",
      title: "Todavía no lo voy a preparar",
      label: "Regresar a «Por preparar»",
      effects: [E.reversible, E.noNotice],
      back: true,
    });
  }

  /* A step pressed by mistake is undone right under the next one, not in a fold. */
  const undo = moves.find((m) => m.back);
  const otherMoves = moves.filter((m) => !m.back);

  /* The paper this step needs, beside its button. */
  const paper =
    step.action?.type === "advance"
      ? { href: `/ops/pedidos/${order.id}/empaque`, label: "Hoja de empaque", tab: false }
      : step.action?.type === "shipment" &&
          step.action.to === "in_transit" &&
          active?.booking &&
          active.providerRef &&
          active.labelRef
        ? {
            href: `/ops/pedidos/${encodeURIComponent(order.id)}/guia?envio=${encodeURIComponent(active.id)}`,
            label: "Descargar la guía (PDF)",
            tab: true,
          }
        : step.action?.type === "shipment" && active?.trackingUrl
          ? { href: active.trackingUrl, label: "Ver el rastreo", tab: true }
          : null;

  /* History, newest first, grouped by day in Mexico City. */
  const days: { day: string; events: OrderEvent[] }[] = [];
  for (const e of [...order.events].reverse()) {
    const day = dayFormat.format(new Date(e.at));
    const last = days.at(-1);
    if (last && last.day === day) last.events.push(e);
    else days.push({ day, events: [e] });
  }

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
          step.action?.type === "advance" ? null : (
            <Link
              href={`/ops/pedidos/${order.id}/empaque`}
              className={styles.button}
              data-variant="quiet"
            >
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
                    ? "Por ahora, nada"
                    : "Terminado"}
            </p>
            <h2 id="next-title" className={styles.nextTitle}>
              {step.title}
            </h2>
            {step.detail ? <p className={styles.nextDetail}>{step.detail}</p> : null}
          </div>
          {step.action || paper ? (
            <div className={styles.nextActions}>
              {paper ? (
                <a
                  href={paper.href}
                  className={styles.mainButton}
                  data-variant="quiet"
                  target={paper.tab ? "_blank" : undefined}
                  rel={paper.tab ? "noopener noreferrer" : undefined}
                >
                  {paper.label}
                </a>
              ) : null}
              {step.action ? <NextButton order={order} action={step.action} /> : null}
            </div>
          ) : null}
        </div>
        {undo ? (
          <form action={advanceAction} className={`${styles.undo} ${styles.noPrint}`}>
            <Hidden order={order} />
            <input type="hidden" name="to" value={undo.to} />
            <span>¿Te equivocaste?</span>
            <Submit className={styles.linkButton}>{undo.label}</Submit>
          </form>
        ) : null}
        {reasons.length > 0 ? (
          <ul className={`${styles.attentionList} ${styles.noPrint}`} aria-label="Avisos">
            {reasons.map((r) => {
              const fix = FIX[r];
              return (
                <li key={r}>
                  <State tone="bad" strong>
                    {OPS.attention[r]}
                  </State>
                  <span className={styles.actions}>
                    {fix ? (
                      <a href={fix.href} className={styles.textLink}>
                        {fix.label}
                      </a>
                    ) : null}
                    {ACKNOWLEDGEABLE.includes(r) ? (
                      <form action={ackAction}>
                        <Hidden order={order} />
                        <input type="hidden" name="reason" value={r} />
                        <Submit className={styles.button} variant="quiet" size="small">
                          Ya lo revisé
                        </Submit>
                      </form>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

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
                      <span className={styles.itemQty}>{line.quantity}</span>
                      <span>
                        <span className={styles.itemName}>
                          {line.name} · {line.presentation}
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
                                <Hidden order={order} />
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
                              <Hidden order={order} />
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
                    <span className={styles.itemQty}>{gift.quantity}</span>
                    <span>
                      <span className={styles.itemName}>
                        {gift.name} · {gift.presentation}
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
            id="envio"
            title="Envío"
            aside={
              <State tone={parcel.tone} label="Envío" strong>
                {parcel.label}
              </State>
            }
          >
            <div className={styles.address}>
              <strong>{order.shipping.recipient}</strong>
              <span>{formatAddress(order.shipping)}</span>
              {order.shipping.notes ? (
                <span className={styles.muted}>Indicaciones: {order.shipping.notes}</span>
              ) : null}
            </div>

            {order.shipments.length === 0 && !(paid && f === "ready_to_ship") ? (
              <p className={styles.hint}>
                {f === "cancelled"
                  ? "No se envió: el pedido está cancelado."
                  : order.delivery.quote
                    ? `${tierOf(order.delivery) === "priority" ? "Envío prioritario: el cliente pagó la diferencia" : "Envío incluido"}. Sale por ${order.delivery.quote.carrier} · ${order.delivery.quote.service}.${labelsOff ? "" : waitsForProduct(order) ? " La guía se compra sola cuando empieces a prepararlo." : " La guía se compra sola al confirmarse el pago."}`
                    : "Aquí registrarás el envío cuando el pedido esté empacado."}
              </p>
            ) : null}

            {correctable ? (
              <div className={`${styles.folds} ${styles.noPrint}`}>
                <CorrectionForm order={order} replacesLabel={labelToReplace} />
              </div>
            ) : null}

            {needsBooking(order) ? (
              labelsOff ? (
                <LabelsOff />
              ) : (
                <div className={styles.noPrint}>
                  <ActionRow
                    action={bookLabelAction}
                    order={order}
                    label="Comprar la guía"
                    variant="primary"
                    effects={[
                      "Con el servicio cotizado para este pedido",
                      "Nunca compra dos guías para un pedido",
                      E.noNotice,
                    ]}
                  />
                </div>
              )
            ) : null}

            {order.shipments.map((s: Shipment) => {
              const nextMove = step.action?.type === "shipment" ? step.action : null;
              const others = SHIPMENT_TRANSITIONS[s.state].filter(
                (to) =>
                  !(nextMove?.shipmentId === s.id && nextMove.to === to) &&
                  /* A live label is cancelled at the carrier, below; not here. */
                  !(to === "cancelled" && liveLabel(s)) &&
                  /* A stopped order is never handed over. */
                  !(s.state === "pending" && to !== "cancelled" && order.cancellation),
              );
              /* Retrying cannot help: someone looks for the label in Skydropx first. */
              const lookFirst = s.booking?.lastError === REQUOTE_UNANSWERED;
              const canRetry =
                s.booking &&
                s.state === "pending" &&
                !lookFirst &&
                s.booking.status !== "created" &&
                !s.providerRef &&
                paid &&
                !order.cancellation;
              const canCancelLabel = Boolean(s.providerRef) && s.state === "pending";
              /* After a problem, or a cancelled order, these ARE the work: show them. */
              const unknownLabel = labelUnknown(order, s);
              const labelUsable =
                s.state !== "cancelled" && !(order.cancellation && s.state === "pending");
              const movesOpen =
                s.state === "exception" ||
                Boolean((order.cancellation || lookFirst) && unknownLabel);
              const cancelOpen = canCancelLabel && Boolean(s.cancelRequestedAt);
              const moveRows = others.map((to) => {
                const move = shipmentMove(s.state, to);
                return (
                  <ActionRow
                    key={to}
                    action={shipmentStateAction}
                    order={order}
                    fields={{ shipmentId: s.id, to }}
                    label={move.label}
                    effects={move.effects}
                    confirm={move.confirm}
                  />
                );
              });
              const cancelLabelForm = (
                <form action={cancelLabelAction} className={styles.form}>
                  <Hidden order={order} />
                  <input type="hidden" name="shipmentId" value={s.id} />
                  <p className={styles.hint}>
                    No cancela el pedido ni mueve dinero, y no se compra otra guía sola. La
                    paquetería puede negarse si ya recogió el paquete.
                  </p>
                  <div>
                    <Ask
                      label="Cancelar la guía"
                      question={{
                        title: "¿Cancelar esta guía?",
                        button: "Sí, cancelar la guía",
                        effects: [
                          "La etiqueta deja de servir: no la pegues en ningún paquete.",
                          "El pedido sigue en pie y no se mueve dinero del cliente.",
                          "No se puede deshacer. Para enviarlo habrá que comprar otra guía.",
                        ],
                      }}
                      className={styles.button}
                      variant="danger"
                    />
                  </div>
                </form>
              );
              return (
                <article key={s.id} className={styles.shipment}>
                  <dl className={styles.facts}>
                    <dt>Paquetería</dt>
                    <dd>
                      {s.carrier ?? "Sin indicar"}
                      {s.service ? ` · ${s.service}` : ""}
                      {order.shipments.length > 1 ? (
                        <>
                          {" · "}
                          <State tone={SHIPMENT_TONE[s.state]} label="Estado de este envío">
                            {OPS.shipment[s.state]}
                          </State>
                        </>
                      ) : null}
                    </dd>
                    {s.booking && s.booking.status !== "created" ? (
                      <>
                        <dt>Guía</dt>
                        <dd>
                          <State
                            tone={
                              s.booking.status === "failed" || s.booking.lastError ? "bad" : "warn"
                            }
                            strong
                          >
                            {s.booking.status === "failed"
                              ? "No se pudo comprar"
                              : s.booking.lastError
                                ? "Todavía no se pudo comprar"
                                : "La paquetería la está generando"}
                          </State>
                          {s.booking.lastError ? (
                            <span className={styles.muted}>
                              {" "}
                              Motivo:{" "}
                              {OPS.bookingErrors[s.booking.lastError] ??
                                "la paquetería no explicó por qué"}{" "}
                              ({s.booking.attempts}{" "}
                              {s.booking.attempts === 1 ? "intento" : "intentos"})
                            </span>
                          ) : null}
                        </dd>
                      </>
                    ) : null}
                    <dt>Rastreo</dt>
                    <dd>
                      {s.trackingNumber ? (
                        <span className={styles.mono}>{s.trackingNumber}</span>
                      ) : (
                        <span className={styles.muted}>Sin número todavía</span>
                      )}
                      {s.trackingUrl ? (
                        <>
                          {" · "}
                          <a href={s.trackingUrl} rel="noopener noreferrer" target="_blank">
                            Ver dónde está
                          </a>
                        </>
                      ) : null}
                    </dd>
                    {s.shippedAt ? (
                      <>
                        <dt>Salió</dt>
                        <dd>{dateTime.format(new Date(s.shippedAt))}</dd>
                      </>
                    ) : null}
                    {s.deliveredAt ? (
                      <>
                        <dt>Entregado</dt>
                        <dd>{dateTime.format(new Date(s.deliveredAt))}</dd>
                      </>
                    ) : null}
                    {s.exception ? (
                      <>
                        <dt>Problema</dt>
                        <dd>{OPS.shipmentException[s.exception]}</dd>
                      </>
                    ) : null}
                  </dl>

                  {order.cancellation && unknownLabel ? (
                    <p className={styles.hint}>
                      Búscala en Skydropx. Si existe, cancélala ahí. Cuando estés seguro de que no
                      hay una guía activa, anula este envío.
                    </p>
                  ) : null}

                  {!order.cancellation && lookFirst && unknownLabel ? (
                    <p className={styles.hint}>
                      Búscala en Skydropx. Si existe, usa su número de rastreo. Si no existe, anula
                      este envío y compra otra guía.
                    </p>
                  ) : null}

                  <div className={`${styles.actionList} ${styles.noPrint}`}>
                    {canRetry && labelsOff ? (
                      <LabelsOff />
                    ) : canRetry ? (
                      <ActionRow
                        action={bookLabelAction}
                        order={order}
                        fields={{ shipmentId: s.id }}
                        label={
                          s.booking!.status === "failed"
                            ? "Intentar comprar la guía otra vez"
                            : "Volver a pedir la guía"
                        }
                        variant={s.booking!.status === "failed" ? "primary" : "quiet"}
                        effects={[
                          "Nunca compra dos guías para un pedido",
                          "Si el precio venció, se cotiza de nuevo",
                        ]}
                      />
                    ) : null}
                    {/* A cancelled label still prints, with an address nobody should use. */}
                    {s.booking && s.providerRef && s.labelRef && labelUsable ? (
                      <div>
                        <a
                          className={styles.button}
                          data-variant="quiet"
                          href={`/ops/pedidos/${encodeURIComponent(order.id)}/guia?envio=${encodeURIComponent(s.id)}`}
                          target="_blank"
                          rel="noopener"
                        >
                          Descargar la guía (PDF)
                        </a>
                      </div>
                    ) : null}
                    {s.booking && s.providerRef && s.state !== "cancelled" ? (
                      <ActionRow
                        action={refreshShipmentAction}
                        order={order}
                        label="Actualizar el rastreo"
                        effects={["Le pregunta a la paquetería dónde va el paquete"]}
                      />
                    ) : null}
                    {movesOpen ? moveRows : null}
                  </div>

                  {cancelOpen ? (
                    <div className={`${styles.callout} ${styles.noPrint}`}>
                      <h3 className={styles.formTitle}>Cancela la guía de este pedido</h3>
                      {cancelLabelForm}
                    </div>
                  ) : null}

                  <div className={styles.folds}>
                    {(!movesOpen && others.length > 0) || (canCancelLabel && !cancelOpen) ? (
                      <Fold title="¿Pasó otra cosa con este envío?">
                        {movesOpen ? null : <div className={styles.actionList}>{moveRows}</div>}
                        {canCancelLabel && !cancelOpen ? (
                          <div className={styles.subsection}>
                            <h3 className={styles.formTitle}>Cancelar la guía en la paquetería</h3>
                            {cancelLabelForm}
                          </div>
                        ) : null}
                      </Fold>
                    ) : null}
                    {s.state !== "cancelled" && s.state !== "returned" ? (
                      <Fold
                        title={
                          s.trackingNumber
                            ? "Corregir el número de rastreo"
                            : "Añadir el número de rastreo"
                        }
                      >
                        <form action={trackingAction} className={styles.form}>
                          <Hidden order={order} />
                          <input type="hidden" name="shipmentId" value={s.id} />
                          <div className={styles.formRow}>
                            <label className={styles.label}>
                              <span className={styles.labelText}>Paquetería</span>
                              <input
                                name="carrier"
                                defaultValue={s.carrier ?? ""}
                                className={styles.input}
                                maxLength={80}
                              />
                            </label>
                            <label className={styles.label}>
                              <span className={styles.labelText}>Número de rastreo</span>
                              <input
                                name="trackingNumber"
                                defaultValue={s.trackingNumber ?? ""}
                                className={styles.input}
                                maxLength={80}
                              />
                            </label>
                            <label className={styles.label}>
                              <span className={styles.labelText}>Enlace de rastreo (opcional)</span>
                              <input
                                name="trackingUrl"
                                type="url"
                                defaultValue={s.trackingUrl ?? ""}
                                className={styles.input}
                                placeholder="https://"
                              />
                            </label>
                          </div>
                          <div className={styles.actionRow}>
                            <Submit className={styles.button}>Guardar rastreo</Submit>
                            <Effects
                              items={[
                                s.shippedAt && !s.trackingNumber
                                  ? "Avisa al cliente con el número de rastreo"
                                  : E.noNotice,
                              ]}
                            />
                          </div>
                        </form>
                      </Fold>
                    ) : null}
                    <Fold title="Costos y datos técnicos del envío">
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
                    </Fold>
                  </div>
                </article>
              );
            })}

            {paid && f === "ready_to_ship" && (!active || active.state === "returned") ? (
              <form action={recordShipmentAction} className={`${styles.form} ${styles.noPrint}`}>
                <Hidden order={order} />
                <h3 className={styles.formTitle}>
                  {needsBooking(order)
                    ? "¿Lo enviaste por tu cuenta? Regístralo aquí"
                    : "Registra el envío que contrataste"}
                </h3>
                <div className={styles.formRow}>
                  <label className={styles.label}>
                    <span className={styles.labelText}>Paquetería</span>
                    <input
                      name="carrier"
                      className={styles.input}
                      maxLength={80}
                      placeholder="p. ej. Estafeta"
                    />
                  </label>
                  <label className={styles.label}>
                    <span className={styles.labelText}>Número de rastreo</span>
                    <input name="trackingNumber" className={styles.input} maxLength={80} />
                  </label>
                  <label className={styles.label}>
                    <span className={styles.labelText}>Servicio (opcional)</span>
                    <input
                      name="service"
                      className={styles.input}
                      maxLength={80}
                      placeholder="p. ej. Día siguiente"
                    />
                  </label>
                  <label className={styles.label}>
                    <span className={styles.labelText}>Enlace de rastreo (opcional)</span>
                    <input
                      name="trackingUrl"
                      type="url"
                      className={styles.input}
                      placeholder="https://"
                    />
                  </label>
                </div>
                <label className={styles.check}>
                  <input type="checkbox" name="dispatched" value="yes" />
                  La paquetería ya recogió el paquete
                </label>
                <p className={styles.hint}>
                  Si marcas la casilla, se avisa al cliente y no se puede deshacer. Si no, podrás
                  confirmarlo después.
                </p>
                <div>
                  <Submit
                    className={styles.button}
                    variant={needsBooking(order) ? "quiet" : undefined}
                  >
                    Registrar el envío
                  </Submit>
                </div>
              </form>
            ) : null}
          </Section>

          {/* --------------------------------------------------- payment */}
          <Section
            id="pago"
            title="Pago"
            aside={
              <State tone={PAYMENT_TONE[order.state]} label="Pago" strong>
                {OPS.payment[order.state]}
              </State>
            }
          >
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
                effects={["Solo pregunta: no cancela ni cobra nada"]}
              />
            ) : null}

            {paymentExpired(order, now) ? (
              <div className={`${styles.folds} ${styles.noPrint}`}>
                <Fold
                  title="Cancelar el pago pendiente"
                  hint={
                    cancelRefused(order)
                      ? "Mercado Pago no permitió cancelarlo. Puedes volver a intentarlo; la revisión diaria también lo intenta."
                      : "Lleva más de una hora sin resolverse. Si no haces nada, se cancela solo en la revisión diaria."
                  }
                >
                  <form action={expirePaymentAction} className={styles.form}>
                    <Hidden order={order} />
                    <Effects
                      items={[
                        { text: E.irreversible, strong: true },
                        "No se cobra nada",
                        E.stockReleased,
                        "El cliente puede volver a pagar",
                      ]}
                    />
                    <div>
                      <Ask
                        label="Cancelar el pago"
                        question={{
                          title: "¿Cancelar este pago?",
                          button: "Sí, cancelar el pago",
                          effects: [
                            "Mercado Pago cierra el intento. No se cobra nada.",
                            "El producto apartado vuelve a estar a la venta.",
                            "El cliente puede volver a pagar. No se puede deshacer.",
                          ],
                        }}
                        className={styles.button}
                        variant="danger"
                      />
                    </div>
                  </form>
                </Fold>
              </div>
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

            {refundToSend && refundsOff ? (
              <div className={`${styles.callout} ${styles.noPrint}`}>
                <h3 className={styles.formTitle}>Devuélvelo desde Mercado Pago</h3>
                <p className={styles.sentence}>
                  Los reembolsos reales están apagados en este sitio, así que el panel no puede
                  enviarlo. Devuelve {money(refund.amount.amount)} desde la cuenta de Mercado Pago:
                  cuando lo confirme, este pedido se actualiza solo.
                </p>
              </div>
            ) : refundToSend ? (
              <form
                action={submitRefundAction}
                className={`${styles.form} ${styles.callout} ${styles.noPrint}`}
              >
                <Hidden order={order} />
                <input type="hidden" name="refundId" value={refund.id} />
                <h3 className={styles.formTitle}>
                  Paso 2 de 2: devolver {money(refund.amount.amount)}
                </h3>
                <Effects
                  items={[
                    { text: E.moneyMoves, strong: true },
                    { text: E.irreversible, strong: true },
                    "Avisa al cliente cuando Mercado Pago lo confirme",
                  ]}
                />
                <div>
                  <Ask
                    label="Enviar el reembolso"
                    question={{
                      title: `¿Devolver ${money(refund.amount.amount)} al cliente?`,
                      button: `Sí, devolver ${money(refund.amount.amount)}`,
                      effects: [
                        "El dinero sale de la cuenta de Mercado Pago de NEOGEN.",
                        "Es el total del pedido.",
                        "No se puede deshacer.",
                      ],
                    }}
                    className={styles.button}
                    variant="danger"
                  />
                </div>
              </form>
            ) : null}
          </Section>

          {/* ---------------------------------------------- rare actions */}
          <section aria-labelledby="otras-title" className={styles.noPrint}>
            <h2 id="otras-title" className={styles.groupTitle}>
              ¿Necesitas hacer otra cosa?
            </h2>
            <div className={styles.folds}>
              {otherMoves.map((m) => (
                <Fold key={m.to} title={m.title}>
                  <ActionRow
                    action={advanceAction}
                    order={order}
                    fields={{ to: m.to }}
                    label={m.label}
                    effects={m.effects}
                  />
                </Fold>
              ))}
              {f === "on_hold" && paid && step.action?.type !== "resume" ? (
                <Fold title="Reanudar el pedido" hint="Está en pausa.">
                  <ActionRow
                    action={resumeAction}
                    order={order}
                    label="Reanudar el pedido"
                    effects={[
                      order.fulfilment.hold
                        ? `Vuelve a «${OPS.fulfilment[order.fulfilment.hold.from]}»`
                        : "Continúa donde se quedó",
                      E.noNotice,
                    ]}
                  />
                </Fold>
              ) : null}
              {FULFILMENT_TRANSITIONS[f].includes("on_hold") ? (
                <Fold
                  title="Ponerlo en pausa"
                  hint="Para revisar la dirección o esperar producto. Nadie lo prepara mientras tanto."
                >
                  <form action={holdAction} className={styles.form}>
                    <Hidden order={order} />
                    <label className={styles.label}>
                      <span className={styles.labelText}>¿Por qué?</span>
                      <select name="reason" className={styles.select}>
                        <option value="operator">{OPS.holdReasons.operator}</option>
                        <option value="address_check">{OPS.holdReasons.address_check}</option>
                        <option value="stock_short">{OPS.holdReasons.stock_short}</option>
                      </select>
                    </label>
                    <div className={styles.actionRow}>
                      <Submit className={styles.button}>Poner en pausa</Submit>
                      <Effects items={[E.reversible, E.noNotice, E.noMoney]} />
                    </div>
                  </form>
                </Fold>
              ) : null}
              {paid && !refund ? (
                <Fold
                  title={dispatched ? "Devolver el dinero sin cancelar" : "Devolver el dinero"}
                  hint={
                    dispatched
                      ? "Para una devolución, un paquete perdido o un cobro doble."
                      : "Como no ha salido, también detiene el pedido."
                  }
                >
                  <form action={requestRefundAction} className={styles.form}>
                    <Hidden order={order} />
                    <p className={styles.hint}>
                      Son dos pasos: aquí lo registras y después lo envías desde Pago. El dinero no
                      se mueve hasta el segundo paso.
                      {dispatched
                        ? ""
                        : " Cuando Mercado Pago lo confirme, el pedido se cancela. Si ya tiene guía, el panel te pedirá cancelarla."}
                    </p>
                    <label className={styles.label}>
                      <span className={styles.labelText}>¿Por qué?</span>
                      <select name="reason" className={styles.select}>
                        {(
                          [
                            "customer_request",
                            "not_delivered",
                            "returned",
                            "duplicate_charge",
                            "operator_other",
                          ] as const
                        ).map((r) => (
                          <option key={r} value={r}>
                            {OPS.refundReasons[r]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className={styles.actionRow}>
                      <Submit className={styles.button}>Paso 1: registrar el reembolso</Submit>
                      <Effects items={[E.noMoney, E.noNotice]} />
                    </div>
                  </form>
                </Fold>
              ) : null}
              {cancellable ? (
                <Fold
                  id="cancelar"
                  title="Cancelar el pedido"
                  hint={
                    paid
                      ? "Se detiene y se registra el reembolso."
                      : order.state === "disputed"
                        ? "Se detiene. El dinero lo resuelve la disputa."
                        : "Se cierra sin cobrar."
                  }
                >
                  <form action={cancelAction} className={styles.form}>
                    <Hidden order={order} />
                    <p className={styles.hint}>
                      {paid
                        ? `Se registra un reembolso de ${money(order.totals.total.amount)}. El dinero se devuelve en un segundo paso, cuando lo envíes desde Pago.`
                        : order.state === "disputed"
                          ? "No se registra un reembolso: la disputa ya está moviendo el dinero."
                          : "El cliente no ha pagado, así que no hay nada que devolver."}
                    </p>
                    <Effects
                      items={
                        paid
                          ? [{ text: E.irreversible, strong: true }, E.notifies, E.stockReleased]
                          : order.state === "disputed"
                            ? [
                                { text: E.irreversible, strong: true },
                                E.noMoney,
                                E.notifies,
                                E.stockReleased,
                              ]
                            : [{ text: E.irreversible, strong: true }, E.noMoney, E.noNotice]
                      }
                    />
                    <label className={styles.label}>
                      <span className={styles.labelText}>¿Por qué?</span>
                      <select name="reason" className={styles.select}>
                        {(
                          [
                            "customer_request",
                            "payment_not_completed",
                            "stock_unavailable",
                            "fraud_suspected",
                            "address_undeliverable",
                            "operator_other",
                          ] as const
                        ).map((r) => (
                          <option key={r} value={r}>
                            {OPS.cancelReasons[r]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div>
                      <Ask
                        label="Cancelar el pedido"
                        question={{
                          title: `¿Cancelar el pedido de ${order.contact.name}?`,
                          button: "Sí, cancelar el pedido",
                          effects: [
                            paid
                              ? `Se registra un reembolso de ${money(order.totals.total.amount)}. El dinero se devuelve en el paso 2, desde Pago.`
                              : order.state === "disputed"
                                ? "El dinero no cambia: lo resuelve la disputa."
                                : "No hay dinero que devolver: el cliente no pagó.",
                            paid || order.state === "disputed"
                              ? "El cliente recibe un correo con la cancelación."
                              : "El cliente no recibe ningún aviso.",
                            "No se puede deshacer.",
                          ],
                        }}
                        className={styles.button}
                        variant="danger"
                      />
                    </div>
                  </form>
                </Fold>
              ) : f !== "cancelled" && !order.cancellation ? (
                <Fold id="cancelar" title="Cancelar el pedido" hint="Ahora no es posible.">
                  <p className={styles.hint}>
                    {order.state === "payment_processing"
                      ? "El pago se está procesando. Espera la respuesta de Mercado Pago."
                      : "El paquete ya salió. Si regresa, márcalo como devuelto en Envío y, si corresponde, devuelve el dinero."}
                  </p>
                </Fold>
              ) : null}
              <Fold
                title="Anotar el número de otro sistema"
                hint="Por ejemplo, de facturación o contabilidad."
              >
                <form action={externalRefAction} className={styles.form}>
                  <Hidden order={order} />
                  <div className={styles.formRow}>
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
                  </div>
                  <div>
                    <Submit className={styles.button}>Guardar</Submit>
                  </div>
                </form>
              </Fold>
            </div>
          </section>

          {/* ----------------------------------------------- the record */}
          <section aria-labelledby="registro-title">
            <h2 id="registro-title" className={styles.groupTitle}>
              Registro
            </h2>
            <div className={styles.folds}>
              <Fold
                id="historial"
                title="Historial"
                hint={`Todo lo que pasó y quién lo hizo (${order.events.length}).`}
              >
                <label className={`${styles.check} ${styles.noPrint}`}>
                  <input type="checkbox" className={styles.techToggle} />
                  Mostrar los datos técnicos
                </label>
                {days.map((d) => (
                  <div key={d.day} className={styles.historyDay}>
                    <h3 className={styles.historyDate}>{d.day}</h3>
                    <ol className={styles.timeline}>
                      {d.events.map((e) => {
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
                        const technical = [
                          e.note && !note ? e.note : null,
                          e.ref,
                          corrected ? null : meta || null,
                        ]
                          .filter(Boolean)
                          .join(" · ");
                        return (
                          <li
                            key={e.seq}
                            className={styles.event}
                            data-source={sourceOf(e)}
                            data-rejected={e.kind === "payment_event_rejected" ? "true" : undefined}
                          >
                            <span className={styles.eventTime}>
                              {timeFormat.format(new Date(e.at))}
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
                              {(note ?? corrected) ? (
                                <span className={styles.muted}>({note ?? corrected})</span>
                              ) : null}
                            </span>
                            <span className={styles.eventMeta}>
                              {OPS.sources[sourceOf(e)]}
                              {e.actor ? ` · ${e.actor}` : ""}
                            </span>
                            {technical ? (
                              <span className={styles.eventTech}>{technical}</span>
                            ) : null}
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </Fold>
              <Fold
                id="mensajes"
                title="Correos de este pedido"
                hint={
                  messages.length === 0
                    ? "Todavía no hay ninguno."
                    : `${messages.filter((m) => m.status === "sent").length} de ${messages.length} enviados.`
                }
              >
                {messages.length === 0 ? (
                  <p className={styles.hint}>
                    Se crean solos cuando se confirma el pago, sale el paquete, se entrega, se
                    cancela o se reembolsa.
                  </p>
                ) : (
                  <ul className={styles.plainList}>
                    {messages.map((m) => (
                      <li key={m.message.id} className={styles.spreadRow}>
                        <Link href={`/ops/mensajes?id=${encodeURIComponent(m.message.id)}`}>
                          {OPS.messages[m.message.kind]}
                        </Link>
                        <State
                          tone={
                            m.status === "sent" ? "good" : m.status === "failed" ? "bad" : "warn"
                          }
                        >
                          {OPS.outboxShort[m.status]}
                        </State>
                      </li>
                    ))}
                  </ul>
                )}
              </Fold>
              <Fold
                id="existencias"
                title="Producto apartado"
                hint={
                  holds.length === 0
                    ? "Nada apartado en inventario."
                    : "Lo que este pedido tomó del inventario."
                }
              >
                {holds.length === 0 ? (
                  <p className={styles.hint}>
                    Estos productos no se han contado en Inventario, así que la tienda los ofrece
                    con envío normal y no se apartan.
                  </p>
                ) : (
                  <ul className={styles.plainList}>
                    {holds.map((h) => (
                      <li key={h.variantId} className={styles.spreadRow}>
                        <span>
                          {h.quantity} × {skuLabel(h.variantId)}
                        </span>
                        <span className={styles.muted}>
                          {dateTime.format(new Date(h.updatedAt))}
                        </span>
                        <State
                          tone={
                            h.status === "held"
                              ? "active"
                              : h.status === "consumed"
                                ? "good"
                                : "quiet"
                          }
                        >
                          {OPS.holdStatus[h.status] ?? h.status}
                        </State>
                      </li>
                    ))}
                  </ul>
                )}
              </Fold>
              <Fold
                title="Datos técnicos del pago"
                hint="Referencias e intentos, por si te los pide Mercado Pago."
              >
                <div className={styles.form}>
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
                </div>
              </Fold>
            </div>
          </section>
        </div>

        <div className={styles.column}>
          {/* -------------------------------------------------- customer */}
          <Section id="cliente" title="Cliente">
            <dl className={styles.facts}>
              <dt>Nombre</dt>
              <dd>{order.contact.name}</dd>
              <dt>Teléfono</dt>
              <dd>
                <a href={`tel:+${order.contact.phone}`}>
                  {formatPhoneDisplay(order.contact.phone)}
                </a>
              </dd>
              <dt>Correo</dt>
              <dd>
                <a href={`mailto:${order.contact.email}`}>{order.contact.email}</a>
              </dd>
              <dt>Idioma</dt>
              <dd>{order.locale === "es" ? "Español" : "Inglés"}</dd>
            </dl>
          </Section>

          {/* ----------------------------------------------------- order */}
          <Section id="pedido" title="Resumen">
            <dl className={styles.facts}>
              <dt>Productos</dt>
              <dd>{money(order.totals.subtotal.amount)}</dd>
              <dt>Envío</dt>
              <dd>
                {order.totals.shipping.amount === 0
                  ? "Gratis"
                  : money(order.totals.shipping.amount)}
              </dd>
              <dt>Total</dt>
              <dd>
                <strong>{money(order.totals.total.amount)}</strong>
              </dd>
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
              <Hidden order={order} />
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
