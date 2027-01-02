import {
  activeShipment,
  attentionReasons,
  cancelRefused,
  labelUnknown,
  needsBooking,
  openRefund,
  shipmentSummary,
  waitsForProduct,
} from "@/domain/order";

import { siteConfig } from "@/config/site";

import { dateOnly, money, OPS, refundError } from "./copy";

import type { AttentionReason, Order } from "@/domain/order";

/**
 * HOW THE CONSOLE READS AN ORDER — presentation only.
 *
 * Every answer here is DERIVED from the order's existing state and the
 * domain's own helpers. Nothing in this file decides what is legal: the
 * domain (`domain/order/operations.ts`) and the server actions refuse
 * anything that is not, whatever a button says. This only turns three axes,
 * a refund list and an attention list into "where is it, and what now?".
 */

export type Tone = "good" | "warn" | "bad" | "quiet" | "active";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days past the estimate before a parcel is called late. Estimates are not promises. */
export const LATE_GRACE_DAYS = 2;

/**
 * When a parcel on its way was due, if it is late: its estimate has passed by
 * more than `LATE_GRACE_DAYS`. Null while it is on time, without an estimate,
 * or already flagged by the carrier.
 */
export function lateSince(order: Order, now: string): string | null {
  const shipment = activeShipment(order);
  const days = order.delivery.estimateDays;
  if (shipment?.state !== "in_transit" || !shipment.shippedAt || days === null) return null;
  const due = Date.parse(shipment.shippedAt) + days * DAY_MS;
  return Date.parse(now) > due + LATE_GRACE_DAYS * DAY_MS ? new Date(due).toISOString() : null;
}

/* ------------------------------------------------------------- next step */

/** What is asked, in a window, before something that cannot be taken back. */
export interface Question {
  title: string;
  button: string;
  effects: readonly string[];
}

/** An action the next-step block may offer — each one an EXISTING server action. */
export type NextAction =
  | { type: "advance"; to: "preparing" | "ready_to_ship"; label: string }
  | { type: "resume"; label: string }
  | {
      type: "shipment";
      shipmentId: string;
      to: "in_transit" | "delivered";
      label: string;
      /** Asked before it happens: both tell the customer. */
      confirm: Question;
    }
  | { type: "reconcile"; label: string }
  /** More than one button, or a form: the order page draws what this names, right there. */
  | {
      type: "here";
      what: "refund" | "cancel_label" | "void_shipment" | "outcome" | "ship" | "label";
    };

export interface NextStep {
  /** act = there is work for NEOGEN; wait = nothing to do yet; problem = a person must look; done = finished. */
  kind: "act" | "wait" | "problem" | "done";
  /** The step, short — what a list row shows. */
  short: string;
  /** The step as a sentence. */
  title: string;
  /** Why, and what happens next. */
  detail: string;
  action: NextAction | null;
  /**
   * The step taken apart, when it is more than one button: what to do with the
   * hands, in order. `paper` and `action` say which line holds which button.
   */
  todo?: readonly Todo[];
  /**
   * The attention reasons this step already explains, so the page says each
   * thing once instead of repeating it as a separate warning.
   */
  covers?: readonly AttentionReason[];
}

export interface Todo {
  text: string;
  /**
   * `paper`: the slip, label or tracking page this line needs. `action`: the
   * step's own button. `items`: what goes in the box, with its picture.
   */
  button?: "paper" | "action" | "items";
  /** Already behind: shown ticked, so the rest is read as what is left. */
  done?: boolean;
}

const PRINT_SLIP: Todo = {
  text: "Imprime la hoja de empaque: dice qué lleva y a dónde va.",
  button: "paper",
};

export const DISPATCH_CONFIRM = {
  title: "¿La paquetería ya tiene el paquete?",
  button: "Sí, ya lo tiene",
  effects: [
    "El cliente recibe un correo: su pedido va en camino.",
    "Los productos se descuentan del inventario.",
    "No se puede deshacer.",
  ],
} as const;

export const DELIVERED_CONFIRM = {
  title: "¿El cliente ya recibió el paquete?",
  button: "Sí, ya se entregó",
  effects: [
    "El cliente recibe un correo: su pedido se entregó.",
    "El envío se cierra. No se puede deshacer.",
  ],
} as const;

/**
 * The one thing this order most likely needs. The branches and their order
 * are the console's original "next step" rules; the words now say what each
 * action does and what follows it.
 *
 * `arrived`: for an order that waits for product, whether the inventory says
 * it is all here (`missingFor`). Unknown counts as not yet.
 */
export function nextStep(order: Order, now: string, arrived = false): NextStep {
  const f = order.fulfilment.state;
  const paid = order.state === "paid";
  const active = activeShipment(order);
  const refund = openRefund(order);
  const reasons = attentionReasons(order, now);

  if (refund && (refund.status === "requested" || refund.status === "failed")) {
    return {
      kind: "problem",
      short: "Enviar el reembolso",
      title: `Falta devolver ${money(refund.amount.amount)} al cliente`,
      detail:
        refund.status === "failed"
          ? refund.error === null || refund.error === "provider_error"
            ? "Mercado Pago falló o no respondió al intento anterior. Puedes enviarlo otra vez."
            : `No se devolvió nada: ${refundError(refund.error)}. Si se repite, devuélvelo desde la cuenta de Mercado Pago y el pedido se actualizará solo.`
          : "",
      action: { type: "here", what: "refund" },
      todo: [
        { text: "El reembolso ya quedó registrado.", done: true },
        { text: "Devuelve el dinero. Hasta que lo hagas, no se mueve nada.", button: "action" },
      ],
      covers: ["refund_open"],
    };
  }
  /* The order stopped, and its label did not. First, because it costs money
     and a courier may still come for the parcel. */
  if (order.cancellation && active && reasons.includes("carrier_cancel_pending")) {
    const unknown = labelUnknown(order, active);
    return {
      kind: "problem",
      short: unknown ? "Revisar la guía" : "Cancelar la guía",
      title: unknown
        ? "No envíes este pedido y revisa si su guía existe"
        : "No envíes este pedido y cancela su guía",
      detail: unknown
        ? "Se pidió una guía y la paquetería nunca respondió."
        : "El pedido ya no va a salir, pero la guía sigue activa en la paquetería.",
      action: { type: "here", what: unknown ? "void_shipment" : "cancel_label" },
      todo: unknown
        ? [
            { text: "Busca la guía en Skydropx. Si existe, cancélala ahí." },
            {
              text: "Cuando estés seguro de que no hay una guía activa, anula este envío.",
              button: "action",
            },
          ]
        : [
            { text: "No entregues el paquete ni uses su etiqueta." },
            { text: "Cancela la guía en la paquetería.", button: "action" },
          ],
      covers: ["carrier_cancel_pending"],
    };
  }
  if (refund && refund.status === "submitted") {
    return {
      kind: "wait",
      short: "Reembolso por confirmarse",
      title: "No tienes que hacer nada: el reembolso va en camino",
      detail: "Ya se envió a Mercado Pago. Se marcará como reembolsado cuando lo confirme.",
      action: null,
      covers: ["refund_unconfirmed"],
    };
  }
  if (order.state === "disputed") {
    return {
      kind: "problem",
      short: "En disputa: no enviar",
      title: "No prepares ni envíes este pedido",
      detail:
        "El banco del cliente reclamó el cargo (contracargo), así que todo se detuvo. La disputa se resuelve en Mercado Pago, no aquí.",
      action: null,
      covers: ["payment_disputed"],
    };
  }
  if (!paid && f !== "cancelled") {
    if (order.state === "payment_processing" || order.state === "pending_payment") {
      const stalled = reasons.includes("payment_stalled");
      return {
        kind: stalled ? "problem" : "wait",
        short: stalled ? "Revisar el pago" : "Esperando pago",
        title: stalled
          ? "El pago lleva demasiado tiempo sin resolverse"
          : "Espera: el pago se está procesando",
        detail: cancelRefused(order)
          ? "No prepares nada todavía. Mercado Pago sigue procesando el pago y no permitió cancelarlo, así que el pedido tampoco se puede cancelar aquí. Consúltalo más tarde: preguntar no cancela ni cobra nada."
          : "No prepares nada todavía. Puedes preguntarle a Mercado Pago cómo va. Preguntar no cancela ni cobra nada.",
        action: { type: "reconcile", label: "Consultar a Mercado Pago" },
        covers: ["payment_stalled"],
      };
    }
    if (order.state === "payment_failed") {
      return {
        kind: "wait",
        short: "Pago fallido",
        title: "No prepares nada: el pago falló",
        detail: "El cliente puede volver a intentarlo desde su pedido.",
        action: null,
      };
    }
    return {
      kind: "wait",
      short: "Sin pagar",
      title: "No prepares nada: el cliente aún no paga",
      detail: "Si paga, el pedido pasará solo a «Por preparar».",
      action: null,
    };
  }
  if (f === "on_hold") {
    const hold = order.fulfilment.hold;
    return {
      kind: "problem",
      short: "En pausa",
      title: `El pedido está en pausa${hold ? `: ${OPS.holdReasons[hold.reason].toLowerCase()}` : ""}`,
      detail: hold
        ? `Cuando esté resuelto, reanúdalo. Vuelve a «${OPS.fulfilment[hold.from]}».`
        : "Cuando esté resuelto, reanúdalo.",
      action: { type: "resume", label: "Reanudar el pedido" },
      covers: ["fulfilment_on_hold"],
    };
  }
  if (waitsForProduct(order)) {
    const label = order.delivery.quote ? " Entonces se compra su guía." : "";
    return arrived
      ? {
          kind: "act",
          short: "Ya llegó: empezar a preparar",
          title: "Ya llegó el producto. Empieza a prepararlo",
          detail: `${label.trimStart()} El cliente no recibe ningún aviso.`.trimStart(),
          action: { type: "advance", to: "preparing", label: "Empezar a preparar" },
          todo: [
            PRINT_SLIP,
            { text: "Avisa al equipo que ya lo estás preparando.", button: "action" },
          ],
        }
      : {
          kind: "wait",
          short: "Esperando producto",
          title: "Espera: a este pedido le falta producto",
          detail: `El cliente compró sabiendo que tarda unas ${siteConfig.fulfilment.madeToOrderWeeks} semanas.`,
          action: { type: "advance", to: "preparing", label: "Ya tengo el producto: empezar" },
          todo: [
            { text: "Cuando llegue el producto, súmalo en Inventario." },
            PRINT_SLIP,
            { text: `Empieza a prepararlo.${label}`, button: "action" },
          ],
        };
  }
  if (f === "queued") {
    return {
      kind: "act",
      short: "Empezar a preparar",
      title: "Ya está pagado. Empieza a prepararlo",
      detail: "El cliente no recibe ningún aviso. Si te equivocas, lo puedes regresar.",
      action: { type: "advance", to: "preparing", label: "Empezar a preparar" },
      todo: [PRINT_SLIP, { text: "Avisa al equipo que ya lo estás preparando.", button: "action" }],
    };
  }
  if (f === "preparing") {
    return {
      kind: "act",
      short: "Terminar de empacar",
      title: "Empácalo y avisa cuando termines",
      detail: "El cliente no recibe ningún aviso. Si te equivocas, lo puedes regresar.",
      action: { type: "advance", to: "ready_to_ship", label: "Ya está empacado" },
      todo: [
        {
          text: order.gifts?.length ? "Junta esto, con el regalo:" : "Junta esto:",
          button: "items",
        },
        { text: "Mételos en el paquete y ciérralo." },
        { text: "Avisa que ya terminaste.", button: "action" },
      ],
    };
  }
  if (f === "ready_to_ship" && (!active || active.state === "returned")) {
    /* A quoted order whose label was never bought has two ways forward; the
       order page offers both right there. The words follow which one applies. */
    const label = needsBooking(order);
    return {
      kind: "act",
      short: label ? "Comprar la guía" : "Registrar el envío",
      title: label ? "Ya está empacado. Falta su guía" : "Ya está empacado. Registra el envío",
      detail: label ? "Elige cómo lo vas a enviar." : "Anota la paquetería y el número de rastreo.",
      action: { type: "here", what: "ship" },
      covers: label ? ["shipping_unbooked"] : [],
    };
  }
  if (f === "ready_to_ship" && active?.booking && !active.providerRef) {
    const waiting = active.booking.status === "requested" && active.booking.lastError === null;
    return {
      kind: waiting ? "wait" : "problem",
      short: waiting ? "Guía en proceso" : "Falta la guía",
      title: waiting
        ? "Ya está empacado. La paquetería está haciendo su guía"
        : "Ya está empacado, pero no se pudo comprar su guía",
      detail: waiting
        ? "No lo entregues todavía: sin guía no puede viajar."
        : "No lo entregues sin guía.",
      action: { type: "here", what: "label" },
      covers: waiting ? [] : ["shipping_failed", "shipping_unbooked"],
    };
  }
  if (f === "ready_to_ship" && active?.state === "pending") {
    return {
      kind: "act",
      short: "Entregar a la paquetería",
      title: "Pega la guía y entrega el paquete",
      detail: "Al confirmarlo, el cliente recibe un correo: su pedido va en camino.",
      todo: [
        ...(active.booking && active.providerRef && active.labelRef
          ? [
              { text: "Descarga la guía e imprímela.", button: "paper" } as const,
              { text: "Pégala en el paquete." },
            ]
          : [{ text: "Pega la guía en el paquete." }]),
        {
          text: "Entrégalo. Cuando la paquetería ya lo tenga, confírmalo.",
          button: "action",
        },
      ],
      action: {
        type: "shipment",
        shipmentId: active.id,
        to: "in_transit",
        label: "La paquetería ya lo tiene",
        confirm: DISPATCH_CONFIRM,
      },
    };
  }
  if (active?.state === "exception") {
    return {
      kind: "problem",
      short: "Resolver la entrega",
      title: "Hay un problema con la entrega",
      detail: "",
      action: { type: "here", what: "outcome" },
      todo: [
        {
          text: `Llama a ${active.carrier ?? "la paquetería"}${active.trackingNumber ? ` y diles este número de rastreo: ${active.trackingNumber}` : ""}.`,
        },
        { text: "Cuando sepas qué pasó, elige cómo quedó:", button: "action" },
      ],
      covers: ["shipment_exception"],
    };
  }
  if (active?.state === "in_transit") {
    const late = lateSince(order, now);
    return {
      kind: "act",
      short: late ? "Revisar el retraso" : "Confirmar la entrega",
      title: late ? "El paquete va con retraso" : "Va en camino. Confirma cuando llegue",
      detail: late
        ? `Se esperaba alrededor del ${dateOnly.format(new Date(late))}.`
        : "El rastreo suele confirmarlo solo.",
      todo: [
        ...(active.trackingUrl ? [{ text: "Mira dónde va.", button: "paper" } as const] : []),
        ...(late ? [{ text: "Si no avanza, llama a la paquetería." }] : []),
        { text: "Si sabes que ya llegó, confírmalo.", button: "action" },
      ],
      action: {
        type: "shipment",
        shipmentId: active.id,
        to: "delivered",
        label: "Ya se entregó",
        confirm: DELIVERED_CONFIRM,
      },
    };
  }
  return {
    kind: "done",
    short: "Nada pendiente",
    title:
      active?.state === "delivered"
        ? "Listo: el cliente ya lo recibió"
        : f === "cancelled"
          ? order.state === "refunded"
            ? "Cancelado y reembolsado. No hay nada pendiente"
            : "Cancelado. No hay nada pendiente"
          : active?.state === "returned"
            ? "El paquete regresó a NEOGEN"
            : "No hay nada pendiente",
    detail:
      active?.state === "returned"
        ? "Si el producto se puede vender otra vez, súmalo en Inventario como «Regresó de un cliente»."
        : "",
    action: null,
  };
}

/* ------------------------------------------------------------- lifecycle */

export type StepStatus = "done" | "current" | "upcoming" | "problem" | "stopped";

export interface LifecycleStep {
  key: "payment" | "preparation" | "shipping" | "delivery";
  label: string;
  status: StepStatus;
  caption: string;
  at: string | null;
}

/**
 * Payment → Preparation → Shipping → Delivery, with exceptions marked where
 * they happened. Read from the three axes and the milestones; nothing new.
 */
export function lifecycle(order: Order, now: string, arrived = false): LifecycleStep[] {
  const parcel = shippingState(order);
  const m = order.milestones;
  const f = order.fulfilment.state;
  const ship = shipmentSummary(order);
  const reasons = attentionReasons(order, now);
  const cancelled = f === "cancelled" || order.state === "cancelled";

  const paymentStatus: StepStatus =
    order.state === "paid" || order.state === "refunded"
      ? m.paid
        ? "done"
        : "stopped"
      : order.state === "disputed" || order.state === "payment_failed"
        ? "problem"
        : order.state === "cancelled"
          ? "stopped"
          : reasons.includes("payment_stalled")
            ? "problem"
            : "current";
  const payment: LifecycleStep = {
    key: "payment",
    label: "Pago",
    status: paymentStatus,
    caption:
      order.state === "refunded" && m.paid ? "Pagado, luego reembolsado" : OPS.payment[order.state],
    at: m.paid ?? null,
  };

  const paidOnce = Boolean(m.paid);
  let preparation: LifecycleStep;
  if (f === "on_hold") {
    preparation = {
      key: "preparation",
      label: "Preparación",
      status: "problem",
      caption: "En pausa",
      at: null,
    };
  } else if (f === "preparing" || f === "queued") {
    preparation = {
      key: "preparation",
      label: "Preparación",
      status: "current",
      caption: waitsForProduct(order) && !arrived ? "Espera producto" : OPS.fulfilment[f],
      at: f === "preparing" ? (m.preparing ?? null) : (m.queued ?? null),
    };
  } else if (f === "ready_to_ship" || f === "fulfilled") {
    preparation = {
      key: "preparation",
      label: "Preparación",
      status: "done",
      caption: "Empacado",
      at: m.ready ?? null,
    };
  } else if (cancelled) {
    preparation = {
      key: "preparation",
      label: "Preparación",
      status: "stopped",
      caption: m.ready ? "Empacado, luego cancelado" : "No se preparó",
      at: null,
    };
  } else {
    preparation = {
      key: "preparation",
      label: "Preparación",
      status: "upcoming",
      caption: paidOnce ? "Por preparar" : "Espera el pago",
      at: null,
    };
  }

  let shipping: LifecycleStep;
  let delivery: LifecycleStep;
  if (ship === "delivered") {
    shipping = {
      key: "shipping",
      label: "Envío",
      status: "done",
      caption: "Enviado",
      at: m.shipped ?? null,
    };
    delivery = {
      key: "delivery",
      label: "Entrega",
      status: "done",
      caption: "Entregado",
      at: m.delivered ?? null,
    };
  } else if (ship === "in_transit" || ship === "exception") {
    shipping = {
      key: "shipping",
      label: "Envío",
      status: "done",
      caption: "Enviado",
      at: m.shipped ?? null,
    };
    delivery = {
      key: "delivery",
      label: "Entrega",
      status: ship === "exception" || lateSince(order, now) ? "problem" : "current",
      caption:
        ship === "exception"
          ? "Con un problema"
          : lateSince(order, now)
            ? "Va con retraso"
            : "En camino",
      at: null,
    };
  } else if (ship === "returned") {
    shipping = {
      key: "shipping",
      label: "Envío",
      status: "done",
      caption: "Enviado",
      at: m.shipped ?? null,
    };
    delivery = {
      key: "delivery",
      label: "Entrega",
      status: "stopped",
      caption: "Devuelto",
      at: null,
    };
  } else if (ship === "pending") {
    /* A label bought early does not make the order further along than its
       packing: until it is packed, shipping is still the step to come. */
    shipping = {
      key: "shipping",
      label: "Envío",
      status: cancelled
        ? "stopped"
        : parcel.tone === "bad"
          ? "problem"
          : f === "ready_to_ship"
            ? "current"
            : "upcoming",
      caption:
        cancelled && !reasons.includes("carrier_cancel_pending") ? "No se envió" : parcel.label,
      at: null,
    };
    delivery = { key: "delivery", label: "Entrega", status: "upcoming", caption: "—", at: null };
  } else if (cancelled) {
    shipping = {
      key: "shipping",
      label: "Envío",
      status: "stopped",
      caption: "No se envió",
      at: null,
    };
    delivery = { key: "delivery", label: "Entrega", status: "stopped", caption: "—", at: null };
  } else {
    shipping = {
      key: "shipping",
      label: "Envío",
      status: f === "ready_to_ship" ? "current" : "upcoming",
      caption: f === "ready_to_ship" ? "Por enviar" : "—",
      at: null,
    };
    delivery = { key: "delivery", label: "Entrega", status: "upcoming", caption: "—", at: null };
  }

  return [payment, preparation, shipping, delivery];
}

/**
 * The shipping state in words. A recorded shipment is "ready to collect" only
 * once its label exists: while the carrier is still answering, or after it
 * refused, saying so would send someone to a counter with no label.
 */
export function shippingState(order: Order): { label: string; tone: Tone } {
  const summary = shipmentSummary(order);
  const booking = activeShipment(order)?.booking;
  if (order.cancellation && summary === "pending") return { label: "Guía activa", tone: "bad" };
  if (summary === "pending" && order.fulfilment.state !== "ready_to_ship") {
    if (booking?.status === "created") return { label: "Guía lista", tone: "quiet" };
  }
  if (summary === "pending" && booking && booking.status !== "created") {
    /* The same test as the attention list: a refused try is a problem even
       while the next one is already requested. */
    return booking.status === "failed" || booking.lastError !== null
      ? { label: "Sin guía", tone: "bad" }
      : { label: "Guía en proceso", tone: "warn" };
  }
  return { label: OPS.shipment[summary], tone: SHIPMENT_TONE[summary] };
}

/** The exception that frames the whole order, if any — said once, above the lifecycle. */
export function exceptionLabel(order: Order): { label: string; tone: Tone } | null {
  if (order.cancellation || order.fulfilment.state === "cancelled") {
    return {
      label: order.state === "refunded" ? "Cancelado y reembolsado" : "Cancelado",
      tone: "quiet",
    };
  }
  if (order.state === "refunded") return { label: "Reembolsado", tone: "quiet" };
  if (order.state === "disputed") return { label: "En disputa", tone: "bad" };
  return null;
}

/* ----------------------------------------------------------- state tones */

export const PAYMENT_TONE: Record<Order["state"], Tone> = {
  created: "quiet",
  pending_payment: "warn",
  payment_processing: "warn",
  paid: "good",
  payment_failed: "bad",
  cancelled: "quiet",
  refunded: "quiet",
  disputed: "bad",
};

export const FULFILMENT_TONE: Record<Order["fulfilment"]["state"], Tone> = {
  unfulfilled: "quiet",
  queued: "active",
  preparing: "active",
  ready_to_ship: "active",
  fulfilled: "good",
  on_hold: "warn",
  cancelled: "quiet",
};

export const SHIPMENT_TONE: Record<ReturnType<typeof shipmentSummary>, Tone> = {
  not_shipped: "quiet",
  pending: "active",
  in_transit: "active",
  exception: "bad",
  delivered: "good",
  returned: "quiet",
  cancelled: "quiet",
};

export const NEXT_TONE: Record<NextStep["kind"], Tone> = {
  act: "active",
  wait: "quiet",
  problem: "bad",
  done: "good",
};

/** The first reason that needs a person, short, for a list row. */
export function firstAttention(order: Order, now: string): AttentionReason | null {
  return attentionReasons(order, now)[0] ?? null;
}

/**
 * WHERE AN ORDER IS, IN ONE PHRASE — what a list row shows in place of three
 * separate states. An exception that frames the whole order wins; otherwise it
 * is the step in progress, or the last one finished.
 */
export function stageOf(order: Order, now: string): { label: string; tone: Tone } {
  const exception = exceptionLabel(order);
  if (exception) return exception;
  const steps = lifecycle(order, now);
  const at =
    steps.find((s) => s.status === "problem") ??
    steps.find((s) => s.status === "current") ??
    steps.findLast((s) => s.status !== "upcoming") ??
    steps[0];
  return {
    /* On its own, "Con un problema" does not say with what. */
    label:
      at.key === "delivery" && shipmentSummary(order) === "exception"
        ? "Problema con la entrega"
        : at.caption,
    tone: at.status === "problem" ? "bad" : at.status === "done" ? "good" : "active",
  };
}

/** "Semaglutide 30 mg ×1, GLOW 70 mg ×1" — products in words, for scanning. */
export function itemsSummary(order: Order, max = 2): string {
  const parts = order.lines
    .slice(0, max)
    .map((l) => `${l.name} ${l.presentation}${l.quantity > 1 ? ` ×${l.quantity}` : ""}`);
  const more = order.lines.length - max;
  return more > 0 ? `${parts.join(", ")} y ${more} más` : parts.join(", ");
}

/** A history note code, in words; an unknown code stays as written. */
export function noteText(note: string | null): string | null {
  if (!note) return null;
  const attempt = note.match(/^attempt_(\d+)$/);
  if (attempt) return `intento ${attempt[1]}`;
  const holds = OPS.holdReasons as Record<string, string>;
  const cancels = OPS.cancelReasons as Record<string, string>;
  const refunds = OPS.refundReasons as Record<string, string>;
  return (
    OPS.eventNotes[note] ??
    holds[note]?.toLowerCase() ??
    cancels[note]?.toLowerCase() ??
    refunds[note]?.toLowerCase() ??
    OPS.declines[note]?.toLowerCase() ??
    null
  );
}
