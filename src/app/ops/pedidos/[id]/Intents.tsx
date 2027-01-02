import {
  activeShipment,
  cancelRefused,
  FULFILMENT_TRANSITIONS,
  liveLabel,
  openRefund,
  paymentExpired,
  SHIPMENT_TRANSITIONS,
} from "@/domain/order";
import {
  advanceAction,
  cancelAction,
  cancelLabelAction,
  expirePaymentAction,
  holdAction,
  requestRefundAction,
  resumeAction,
  shipmentStateAction,
} from "@/server/ops/actions";

import { SheetActions } from "../../client";
import { money, OPS } from "../../copy";
import { Icon } from "../../Icon";
import styles from "../../ops.module.css";
import { Consequences, Sheet, SheetLink } from "../../ui";
import { CorrectionForm, OptionFace, OrderForm, QUIET, Reasons } from "./forms";

import type { IconName } from "../../Icon";
import type { NextStep } from "../../lifecycle";
import type { Order, Shipment, ShipmentState } from "@/domain/order";

/** What can happen to a parcel, as a person would say it. */
export const PARCEL: Record<
  Exclude<ShipmentState, "pending" | "cancelled">,
  { icon: IconName; title: string; hint: string }
> = {
  in_transit: {
    icon: "truck",
    title: "La paquetería ya lo tiene",
    hint: "El cliente recibe un correo y el producto se descuenta del inventario. No se puede deshacer.",
  },
  delivered: {
    icon: "home",
    title: "Ya se entregó",
    hint: "El cliente recibe un correo y el envío se cierra. No se puede deshacer.",
  },
  exception: {
    icon: "alert",
    title: "Hubo un problema con la entrega",
    hint: "El pedido queda marcado para que alguien lo revise. El cliente no recibe aviso.",
  },
  returned: {
    icon: "undo",
    title: "Regresó a NEOGEN",
    hint: "El envío se cierra como devuelto. El producto no se suma solo: hazlo en Inventario. No se puede deshacer.",
  },
};

/** After a problem, "in transit" means it was solved: nobody is told, nothing moves. */
export const BACK_ON_ITS_WAY = {
  icon: "truck",
  title: "Ya se resolvió: sigue en camino",
  hint: "El cliente no recibe aviso.",
} as const;

/** What the parcel may do next, minus what the next step already offers. */
export function parcelMoves(order: Order, s: Shipment, step: NextStep) {
  const taken = step.action?.type === "shipment" ? step.action : null;
  return SHIPMENT_TRANSITIONS[s.state].filter(
    (to): to is keyof typeof PARCEL =>
      to !== "pending" &&
      to !== "cancelled" &&
      !(taken?.shipmentId === s.id && taken.to === to) &&
      /* A stopped order is never handed over. */
      !(s.state === "pending" && order.cancellation),
  );
}

/** Forget a shipment that will not happen; the order stays. */
export const VOID_QUESTION = {
  title: "¿Anular este envío?",
  button: "Sí, anularlo",
  effects: [
    "El pedido sigue en pie: podrás registrar otro envío.",
    "Si ya contrataste una guía por tu cuenta, cancélala también con la paquetería.",
    "El cliente no recibe ningún aviso.",
  ],
} as const;

/**
 * ONE INTENTION, AS A CARD. Every order shows the same ones in the same place,
 * so a person learns where "cancelar" lives once. The ones that do not apply
 * stay, quiet, saying why and what to do instead.
 */
function Intent({
  to,
  icon,
  title,
  hint,
  tone,
}: {
  /** The window it opens, or the page's own next step. Null: not possible now. */
  to: string | null;
  icon: IconName;
  title: string;
  hint: string;
  tone?: "danger";
}) {
  const face = <OptionFace icon={icon} title={title} hint={hint} tone={to ? tone : undefined} />;
  return (
    <li>
      {to === null ? (
        <div className={styles.option} data-off>
          {face}
        </div>
      ) : to === "preparacion" ? (
        <a href="#preparacion" className={styles.option}>
          {face}
        </a>
      ) : (
        <SheetLink to={to} className={styles.option}>
          {face}
          <span className={styles.optionGo}>
            <Icon name="chevron" />
          </span>
        </SheetLink>
      )}
    </li>
  );
}

/**
 * "¿NECESITAS HACER OTRA COSA?" — everything a person may want to do with an
 * order besides its next step: stop it, give the money back, cancel its label,
 * change where it goes, pause it, say what happened to the parcel. A card says
 * what it is for; its window says what will happen and asks.
 */
export function Intents({
  order,
  now,
  step,
  dispatched,
  cancellable,
  correctable,
}: {
  order: Order;
  now: string;
  step: NextStep;
  dispatched: boolean;
  cancellable: boolean;
  correctable: boolean;
}) {
  const f = order.fulfilment.state;
  const paid = order.state === "paid";
  const total = money(order.totals.total.amount);
  const who = order.contact.name;
  const active = activeShipment(order);
  const refund = openRefund(order);
  const stopped = f === "cancelled" || Boolean(order.cancellation);
  const disputed = order.state === "disputed";
  const here = step.action?.type === "here" ? step.action.what : null;
  const label = active !== null && liveLabel(active);

  /* ---- cancel the order */
  const cancel = {
    title: "Cancelar el pedido",
    icon: "cancel",
    tone: "danger",
    to: cancellable ? "cancelar-pedido" : null,
    hint: cancellable
      ? paid
        ? "Ya no se envía y se devuelve el dinero."
        : disputed
          ? "Ya no se envía. El dinero lo resuelve la disputa."
          : "Se cierra sin cobrar."
      : stopped
        ? "Este pedido ya está cancelado."
        : order.state === "payment_processing"
          ? "Ahora no: el pago se está procesando. Espera a que Mercado Pago responda."
          : "Ya no se puede: el paquete ya salió. Puedes devolver el dinero.",
  } as const;

  /* ---- give the money back */
  const refundable = paid && !refund;
  const giveBack = {
    title: "Devolver el dinero",
    icon: "money",
    to: refundable ? "devolver" : here === "refund" ? "preparacion" : null,
    hint: refundable
      ? dispatched
        ? "Por una devolución, un paquete perdido o un cobro doble."
        : "Como no ha salido, también detiene el pedido."
      : here === "refund"
        ? "Ya está registrado. Falta enviarlo: está arriba."
        : refund
          ? "Ya se envió. Falta que Mercado Pago lo confirme."
          : order.state === "refunded"
            ? "El dinero ya se devolvió."
            : disputed
              ? "El banco del cliente ya lo está resolviendo."
              : "El cliente no ha pagado: no hay nada que devolver.",
  } as const;

  /* ---- cancel the label, or forget a shipment that has none */
  const canCancelLabel = Boolean(active?.providerRef) && active?.state === "pending";
  const canVoid = active?.state === "pending" && !label;
  const labelAbove = here === "cancel_label" || here === "void_shipment";
  const guide = {
    title: canVoid && !canCancelLabel ? "Anular el envío" : "Cancelar la guía",
    icon: "label",
    tone: "danger",
    to: labelAbove
      ? "preparacion"
      : canCancelLabel
        ? "cancelar-guia"
        : canVoid
          ? "anular-envio"
          : null,
    hint: labelAbove
      ? "Es lo que sigue: está arriba."
      : canCancelLabel
        ? "La etiqueta deja de servir. El pedido sigue en pie."
        : canVoid
          ? "Para registrar otro. El pedido sigue en pie."
          : active && active.state !== "returned"
            ? "Ya no se puede: el paquete ya salió."
            : stopped
              ? "No tiene una guía activa."
              : "Todavía no tiene guía.",
  } as const;

  /* ---- change where it goes */
  const address = {
    title: "Cambiar la dirección o el contacto",
    icon: "pin",
    to: correctable ? "corregir" : null,
    hint: correctable
      ? "Calle, teléfono, correo… Se puede hasta que salga."
      : stopped
        ? "Este pedido ya no se envía."
        : dispatched || active?.state === "returned"
          ? "Ya no se puede: el paquete ya salió. Pídele el cambio a la paquetería."
          : disputed || order.state === "refunded"
            ? "Este pedido no se envía."
            : "Se puede cuando el pedido esté pagado.",
  } as const;

  /* ---- pause it, or go on */
  const held = f === "on_hold";
  const resumable = held && paid && step.action?.type !== "resume";
  const pausable = FULFILMENT_TRANSITIONS[f].includes("on_hold");
  const pause = {
    title: held ? "Reanudar el pedido" : "Ponerlo en pausa",
    icon: held ? "play" : "pause",
    to: resumable
      ? "reanudar"
      : step.action?.type === "resume"
        ? "preparacion"
        : pausable
          ? "pausar"
          : null,
    hint: resumable
      ? "Está en pausa."
      : step.action?.type === "resume"
        ? "Está en pausa. El botón está arriba."
        : pausable
          ? "Nadie lo prepara hasta que lo reanudes."
          : held
            ? "Está detenido por la disputa."
            : stopped
              ? "Este pedido ya está cancelado."
              : dispatched
                ? "Ya no hace falta: el paquete ya salió."
                : "Se puede cuando el pedido esté pagado.",
  } as const;

  /* ---- what happened to the parcel */
  const moves = active && here !== "outcome" ? parcelMoves(order, active, step) : [];
  const only = moves.length === 1 ? PARCEL[moves[0]] : null;
  const parcel = {
    title: only ? only.title : "Decir qué pasó con el paquete",
    icon: only ? only.icon : "truck",
    to: here === "outcome" ? "preparacion" : moves.length > 0 ? "paquete" : null,
    hint:
      here === "outcome"
        ? "Es lo que sigue: está arriba."
        : only
          ? active?.state === "delivered"
            ? "Si el cliente lo devolvió y ya está aquí."
            : "Si ya se lo llevaron."
          : moves.length > 0
            ? moves.includes("in_transit")
              ? "Sigue en camino, se entregó o regresó."
              : "Hubo un problema o regresó a NEOGEN."
            : active?.state === "pending" && step.action?.type === "shipment"
              ? "Primero entrégalo: está arriba."
              : active?.state === "returned"
                ? "Ya regresó a NEOGEN."
                : stopped
                  ? "Este pedido no se envió."
                  : "Cuando el paquete ya tenga guía.",
  } as const;

  const expired = paymentExpired(order, now);
  /* Preparation moves that are legal while something else comes first. */
  const nextTo = step.action?.type === "advance" ? step.action.to : null;
  const start =
    paid &&
    !held &&
    f !== "ready_to_ship" &&
    nextTo !== "preparing" &&
    FULFILMENT_TRANSITIONS[f].includes("preparing");
  const packed = paid && f === "preparing" && nextTo !== "ready_to_ship";

  return (
    <section aria-labelledby="otras-title" className={`${styles.intents} ${styles.noPrint}`}>
      <h2 id="otras-title" className={styles.intentsTitle}>
        ¿Necesitas hacer otra cosa?
      </h2>
      <ul className={styles.options}>
        {expired ? (
          <Intent
            to="cancelar-pago"
            icon="clock"
            title="Cancelar el pago pendiente"
            hint={
              cancelRefused(order)
                ? "Mercado Pago no lo permitió. Puedes volver a intentarlo."
                : "Lleva más de una hora sin resolverse."
            }
          />
        ) : null}
        {start ? (
          <Intent
            to="empezar"
            icon="box"
            title="Empezar a prepararlo"
            hint="El cliente no recibe aviso."
          />
        ) : null}
        {packed ? (
          <Intent
            to="empacado"
            icon="box"
            title="Ya terminé de empacarlo"
            hint="El cliente no recibe aviso."
          />
        ) : null}
        <Intent {...cancel} />
        <Intent {...giveBack} />
        <Intent {...guide} />
        <Intent {...address} />
        <Intent {...pause} />
        <Intent {...parcel} />
      </ul>

      {expired ? (
        <Sheet id="cancelar-pago" icon="clock" title="Cancelar el pago pendiente">
          <p className={styles.sheetLead}>
            {cancelRefused(order)
              ? "Mercado Pago no permitió cancelarlo antes. La revisión diaria también lo intenta."
              : "Lleva más de una hora sin resolverse. Si no haces nada, se cancela solo en la revisión diaria."}
          </p>
          <OrderForm action={expirePaymentAction} order={order} className={styles.form}>
            <Consequences
              items={[
                { icon: "money", text: "Mercado Pago cierra el intento. No se cobra nada." },
                { icon: "mail", text: "El cliente puede volver a pagar." },
                { icon: "box", text: "El producto apartado vuelve a estar a la venta." },
                { icon: "lock", text: "No se puede deshacer." },
              ]}
            />
            <SheetActions label="Sí, cancelar el pago" variant="danger" />
          </OrderForm>
        </Sheet>
      ) : null}

      {start ? (
        <Sheet id="empezar" icon="box" title="Empezar a prepararlo">
          <OrderForm
            action={advanceAction}
            order={order}
            fields={{ to: "preparing" }}
            className={styles.form}
          >
            <Consequences
              items={[
                { icon: "box", text: "El equipo ve que ya lo estás preparando." },
                { icon: "mail", text: "El cliente no recibe ningún aviso." },
                { icon: "undo", text: "Si te equivocas, lo puedes regresar." },
              ]}
            />
            <SheetActions label="Empezar a preparar" />
          </OrderForm>
        </Sheet>
      ) : null}

      {packed ? (
        <Sheet id="empacado" icon="box" title="Ya terminé de empacarlo">
          <OrderForm
            action={advanceAction}
            order={order}
            fields={{ to: "ready_to_ship" }}
            className={styles.form}
          >
            <Consequences
              items={[
                { icon: "box", text: "Pasa a «Listo para enviar»." },
                { icon: "mail", text: "El cliente no recibe ningún aviso." },
                { icon: "undo", text: "Si te equivocas, lo puedes regresar." },
              ]}
            />
            <SheetActions label="Ya está empacado" />
          </OrderForm>
        </Sheet>
      ) : null}

      {cancellable ? (
        <Sheet
          id="cancelar-pedido"
          wide
          icon="cancel"
          tone="danger"
          title={`¿Cancelar el pedido de ${who}?`}
        >
          <OrderForm action={cancelAction} order={order} className={styles.form}>
            <Consequences
              items={[
                {
                  icon: "money",
                  text: paid ? (
                    <>
                      Se registra un reembolso de <strong>{total}</strong>. El dinero sale en el
                      paso que sigue: te lo pedimos arriba, en «Qué hacer ahora».
                    </>
                  ) : disputed ? (
                    "El dinero no cambia: lo resuelve la disputa."
                  ) : (
                    "No hay dinero que devolver: el cliente no pagó."
                  ),
                },
                {
                  icon: "mail",
                  text:
                    paid || disputed
                      ? "El cliente recibe un correo con la cancelación."
                      : "El cliente no recibe ningún aviso.",
                },
                ...(paid || disputed
                  ? [
                      {
                        icon: "box",
                        text: "El producto apartado vuelve a estar a la venta.",
                      } as const,
                    ]
                  : []),
                ...(label
                  ? [
                      {
                        icon: "label",
                        text: "Ya tiene una guía. También te pediremos cancelarla.",
                      } as const,
                    ]
                  : []),
                { icon: "lock", text: "No se puede deshacer." },
              ]}
            />
            <Reasons
              options={(
                [
                  "customer_request",
                  "payment_not_completed",
                  "stock_unavailable",
                  "fraud_suspected",
                  "address_undeliverable",
                  "operator_other",
                ] as const
              ).map((r) => [r, OPS.cancelReasons[r]] as const)}
            />
            <SheetActions
              label="Sí, cancelar el pedido"
              variant="danger"
              back="No, dejarlo como está"
            />
          </OrderForm>
        </Sheet>
      ) : null}

      {refundable ? (
        <Sheet wide id="devolver" icon="money" title={`Devolver ${total} a ${who}`}>
          <ol className={styles.twoSteps}>
            <li data-now>
              <strong>Ahora: lo registras</strong>
              Dices por qué. Todavía no se mueve dinero.
            </li>
            <li>
              <strong>Después: lo devuelves</strong>
              El botón aparece arriba, en «Qué hacer ahora».
            </li>
          </ol>
          <OrderForm action={requestRefundAction} order={order} className={styles.form}>
            <Consequences
              items={[
                { icon: "money", text: "Por ahora no se mueve dinero." },
                { icon: "mail", text: "Por ahora el cliente no recibe ningún aviso." },
                ...(dispatched
                  ? []
                  : [
                      {
                        icon: "box",
                        text: "Cuando Mercado Pago confirme el reembolso, el pedido se cancela. Si ya tiene guía, te pediremos cancelarla.",
                      } as const,
                    ]),
              ]}
            />
            <Reasons
              options={(
                [
                  "customer_request",
                  "not_delivered",
                  "returned",
                  "duplicate_charge",
                  "operator_other",
                ] as const
              ).map((r) => [r, OPS.refundReasons[r]] as const)}
            />
            <SheetActions label="Registrar el reembolso" />
          </OrderForm>
        </Sheet>
      ) : null}

      {active && canCancelLabel && !labelAbove ? (
        <Sheet id="cancelar-guia" icon="label" tone="danger" title="¿Cancelar esta guía?">
          <p className={styles.sheetLead}>
            {active.carrier ?? "Paquetería"}
            {active.trackingNumber ? (
              <>
                {" · "}
                <span className={styles.mono}>{active.trackingNumber}</span>
              </>
            ) : null}
          </p>
          <OrderForm
            action={cancelLabelAction}
            order={order}
            fields={{ shipmentId: active.id }}
            className={styles.form}
          >
            <Consequences
              items={[
                {
                  icon: "label",
                  text: "La etiqueta deja de servir: no la pegues en ningún paquete. Para enviarlo habrá que comprar otra guía; no se compra sola.",
                },
                {
                  icon: "box",
                  text: "El pedido sigue en pie. La paquetería puede negarse si ya recogió el paquete.",
                },
                { icon: "money", text: "No se mueve dinero del cliente." },
                { icon: "lock", text: "No se puede deshacer." },
              ]}
            />
            <SheetActions label="Sí, cancelar la guía" variant="danger" />
          </OrderForm>
        </Sheet>
      ) : null}

      {active && canVoid && !canCancelLabel && !labelAbove ? (
        <Sheet id="anular-envio" icon="label" tone="danger" title={VOID_QUESTION.title}>
          <OrderForm
            action={shipmentStateAction}
            order={order}
            fields={{ shipmentId: active.id, to: "cancelled" }}
            className={styles.form}
          >
            <Consequences
              items={[
                { icon: "box", text: VOID_QUESTION.effects[0] },
                { icon: "label", text: VOID_QUESTION.effects[1] },
                { icon: "mail", text: VOID_QUESTION.effects[2] },
              ]}
            />
            <SheetActions label={VOID_QUESTION.button} variant="danger" />
          </OrderForm>
        </Sheet>
      ) : null}

      {correctable ? (
        <Sheet id="corregir" icon="pin" title="Cambiar la dirección o el contacto" wide>
          <CorrectionForm order={order} replacesLabel={label} />
        </Sheet>
      ) : null}

      {pausable ? (
        <Sheet id="pausar" icon="pause" title="Poner el pedido en pausa">
          <OrderForm action={holdAction} order={order} className={styles.form}>
            <Consequences
              items={[
                { icon: "box", text: "Nadie lo prepara mientras tanto." },
                ...QUIET,
                { icon: "undo", text: "Lo puedes reanudar cuando quieras." },
              ]}
            />
            <Reasons
              options={(["operator", "address_check", "stock_short"] as const).map(
                (r) => [r, OPS.holdReasons[r]] as const,
              )}
            />
            <SheetActions label="Poner en pausa" />
          </OrderForm>
        </Sheet>
      ) : null}

      {resumable ? (
        <Sheet id="reanudar" icon="play" title="Reanudar el pedido">
          <OrderForm action={resumeAction} order={order} className={styles.form}>
            <Consequences
              items={[
                {
                  icon: "box",
                  text: order.fulfilment.hold
                    ? `Vuelve a «${OPS.fulfilment[order.fulfilment.hold.from]}».`
                    : "Continúa donde se quedó.",
                },
                { icon: "mail", text: "El cliente no recibe ningún aviso." },
              ]}
            />
            <SheetActions label="Reanudar el pedido" />
          </OrderForm>
        </Sheet>
      ) : null}

      {active && moves.length > 0 ? (
        <Sheet
          id="paquete"
          icon="truck"
          title={only ? `¿${only.title}?` : "¿Qué pasó con el paquete?"}
        >
          <OrderForm
            action={shipmentStateAction}
            order={order}
            fields={{ shipmentId: active.id, ...(only ? { to: moves[0] } : {}) }}
            className={styles.form}
          >
            {only ? (
              <p className={styles.sheetLead}>{only.hint}</p>
            ) : (
              <div className={styles.pickOne} role="radiogroup" aria-label="Qué pasó">
                {moves.map((to) => {
                  const option =
                    active.state === "exception" && to === "in_transit"
                      ? BACK_ON_ITS_WAY
                      : PARCEL[to];
                  return (
                    <label key={to} className={styles.option}>
                      <input type="radio" name="to" value={to} required />
                      <OptionFace {...option} />
                    </label>
                  );
                })}
              </div>
            )}
            <SheetActions label={only ? "Sí, confirmar" : "Guardar lo que pasó"} />
          </OrderForm>
        </Sheet>
      ) : null}
    </section>
  );
}
