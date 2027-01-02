import type { SystemPart, SystemStatus } from "@/server/ops/status";
import type { AdjustmentReason } from "@/domain/inventory";
import type { NotificationKind, OutboxStatus } from "@/domain/notifications";
import type {
  AttentionReason,
  CancellationReason,
  EventSource,
  FulfilmentState,
  HoldReason,
  OpRefusal,
  OrderEventKind,
  OrderView,
  PaymentState,
  RefundReason,
  RefundStatus,
  ShipmentState,
  ShipmentSummary,
} from "@/domain/order";

/**
 * THE CONSOLE'S VOCABULARY — Spanish, one place.
 *
 * Operations reads Spanish, whatever language the customer bought in (the
 * same decision the internal notification already made). Every state, reason
 * and refusal has exactly one label here, so the list, the detail and the
 * history cannot describe one thing three ways. An English console is a
 * second object of this shape, not a rewrite.
 */
export const OPS = {
  brand: "NEOGEN · Panel",
  nav: {
    home: "Inicio",
    orders: "Pedidos",
    inventory: "Inventario",
    messages: "Correos",
    announcements: "Anuncios",
    content: "Textos",
    help: "Ayuda",
  },
  /* What each section is for, under its name. */
  navHint: {
    home: "Qué hacer hoy",
    orders: "Preparar y enviar",
    inventory: "Cuánto producto hay",
    messages: "Avisos a los clientes",
    announcements: "Mensaje en la tienda",
    content: "Qué dice cada producto",
  },
  signOut: "Cerrar sesión",
  signedInAs: "Sesión de",

  views: {
    attention: "Necesitan tu ayuda",
    to_fulfil: "Por preparar",
    preparing: "En preparación",
    ready_to_ship: "Listos para enviar",
    in_transit: "En camino",
    delivered: "Entregados",
    awaiting_payment: "Sin pagar",
    disputed: "En disputa",
    refunded: "Reembolsados",
    cancelled: "Cancelados",
    all: "Todos",
  } satisfies Record<OrderView, string>,

  /* What each view holds, in one line under its title. */
  viewHelp: {
    attention: "Algo los detuvo. Abre cada uno: te dice qué pasó y qué hacer.",
    to_fulfil: "Ya están pagados. Empieza por el primero: es el que más ha esperado.",
    preparing: "Alguien los está empacando. Márcalos como listos al terminar.",
    ready_to_ship: "Ya están empacados. Falta entregarlos a la paquetería.",
    in_transit: "La paquetería ya los tiene. El que salió primero va arriba.",
    delivered: "El cliente ya recibió su paquete.",
    awaiting_payment: "El cliente aún no paga o su pago falló. No los prepares.",
    disputed: "El banco del cliente reclamó el cargo (contracargo). No los envíes.",
    refunded: "El dinero ya se devolvió al cliente.",
    cancelled: "Pedidos que no se enviarán.",
    all: "Todos los pedidos, del más reciente al más antiguo.",
  } satisfies Record<OrderView, string>,

  payment: {
    created: "Sin pagar",
    pending_payment: "Pago pendiente",
    payment_processing: "Pago en proceso",
    paid: "Pagado",
    payment_failed: "Pago fallido",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
    disputed: "En disputa",
  } satisfies Record<PaymentState, string>,

  fulfilment: {
    unfulfilled: "Esperando el pago",
    queued: "Por preparar",
    preparing: "En preparación",
    ready_to_ship: "Listo para enviar",
    fulfilled: "Enviado",
    on_hold: "En pausa",
    cancelled: "Cancelado",
  } satisfies Record<FulfilmentState, string>,

  shipment: {
    not_shipped: "Sin enviar",
    pending: "Por entregar a la paquetería",
    in_transit: "En camino",
    exception: "Con un problema",
    delivered: "Entregado",
    returned: "Devuelto",
    cancelled: "Cancelado",
  } satisfies Record<ShipmentSummary | ShipmentState, string>,

  refund: {
    requested: "Falta enviarlo",
    submitted: "Enviado a Mercado Pago",
    failed: "No se completó",
    confirmed: "Dinero devuelto",
  } satisfies Record<RefundStatus, string>,

  /*
   * Why Mercado Pago did not take a refund, by its own code. The four from
   * `payment_not_refundable` on are documented for its Point and QR products;
   * a code not listed here is shown as it came (`refundError`).
   */
  refundErrors: {
    declined: "no lo aceptó",
    provider_error: "falló o no respondió",
    cannot_refund_order: "este pago no se puede reembolsar",
    payment_not_refundable: "este pago no se puede reembolsar",
    order_payment_not_yet_enabled_for_refund:
      "este pago todavía no se puede reembolsar; inténtalo más tarde",
    amount_not_refundable: "ese monto no se puede reembolsar",
    max_refunds_exceeded: "este pago ya llegó a su límite de reembolsos",
  } as Record<string, string>,

  refundReasons: {
    order_cancelled: "Pedido cancelado",
    customer_request: "Lo pidió el cliente",
    not_delivered: "No se entregó",
    returned: "El cliente lo devolvió",
    duplicate_charge: "Se cobró dos veces",
    operator_other: "Otro",
  } satisfies Record<RefundReason, string>,

  cancelReasons: {
    customer_request: "Lo pidió el cliente",
    payment_not_completed: "No completó el pago",
    stock_unavailable: "No hay producto",
    fraud_suspected: "Sospecha de fraude",
    address_undeliverable: "No se puede entregar en esa dirección",
    payment_refunded: "Se devolvió el dinero",
    operator_other: "Otro",
  } satisfies Record<CancellationReason, string>,

  holdReasons: {
    payment_disputed: "Pago en disputa",
    operator: "Decisión del equipo",
    stock_short: "Falta producto",
    address_check: "Verificar dirección",
  } satisfies Record<HoldReason, string>,

  attention: {
    payment_disputed: "El banco del cliente reclamó el cargo (contracargo). No envíes el pedido.",
    payment_stalled: "El pago lleva más de 30 minutos sin resolverse.",
    paid_on_earlier_attempt:
      "Llegó un pago de un intento anterior. Puede ser un cobro doble: revísalo en Mercado Pago.",
    amount_mismatch:
      "Mercado Pago informó un monto distinto al del pedido, así que no se marcó como pagado. Revísalo en Mercado Pago.",
    refund_open: "Hay un reembolso registrado, pero el dinero aún no se devuelve.",
    refund_unconfirmed: "El reembolso se envió y Mercado Pago aún no lo confirma.",
    fulfilment_on_hold: "La preparación está en pausa.",
    shipment_exception: "La paquetería reportó un problema con la entrega.",
    refunded_after_dispatch:
      "Se devolvió el dinero de un pedido que ya había salido. Revisa si el paquete debe regresar.",
    stock_short: "No había suficiente producto para apartar este pedido. Revisa el inventario.",
    shipping_failed:
      "No se pudo comprar la guía. El pedido sigue pagado y su producto apartado. Intenta de nuevo, o envíalo por tu cuenta y regístralo.",
    shipping_unbooked: "Se pagó hace más de 30 minutos y aún no tiene guía.",
    carrier_cancel_pending: "El pedido ya no se envía, pero su guía puede seguir activa.",
  } satisfies Record<AttentionReason, string>,

  refusals: {
    not_paid: "El pedido no está pagado.",
    illegal_transition: "Ese cambio ya no aplica: el pedido avanzó. Revisa su estado actual.",
    dispatch_required: "El pedido se marca como enviado cuando la paquetería recoge el paquete.",
    not_on_hold: "El pedido no está en pausa.",
    payment_too_recent:
      "No se canceló: el pago lleva menos de una hora y todavía puede aprobarse. Consulta cómo va.",
    payment_in_flight: "Hay un pago en proceso. Espera la respuesta de Mercado Pago.",
    already_dispatched:
      "El pedido ya salió y no se puede cancelar. Si regresa, regístralo como devuelto.",
    already_cancelled: "El pedido ya está cancelado.",
    shipment_active: "Ya hay un envío activo para este pedido.",
    shipment_not_found: "No existe ese envío.",
    not_ready_to_ship: "Primero marca el pedido como «Listo para enviar».",
    line_not_found: "No existe esa línea.",
    lot_not_found: "No existe ese lote en el registro.",
    lot_wrong_variant: "Ese lote es de otro producto o presentación.",
    lot_unavailable: "El lote no está disponible (cuarentena, reservado, agotado o retirado).",
    lot_expired: "El lote está caducado.",
    lot_quantity: "La cantidad asignada supera la de la línea.",
    lot_not_assigned: "Ese lote no está asignado a la línea.",
    fulfilment_closed: "La preparación ya está cerrada.",
    refund_open: "Ya hay un reembolso abierto.",
    refund_not_found: "No existe ese reembolso.",
    refund_state: "Ese reembolso no admite esta acción.",
    payment_disputed: "El cargo está en disputa; el banco resuelve el dinero.",
    nothing_to_refund: "No hay un pago que reembolsar.",
    invalid_tracking_url:
      "La URL de rastreo debe empezar con https:// e incluir un dominio completo, por ejemplo https://www.ejemplo.com/rastreo/123.",
    invalid_input: "Revisa los datos.",
    stale: "Alguien guardó este texto mientras lo editabas. Recarga para ver la versión actual.",
    approval_blocked: "No se puede aprobar todavía. Revisa los requisitos de aprobación.",
    read_only:
      "Aquí los textos son de solo lectura. Se editan en la copia local del sitio y se publican con git.",
    malformed: "El archivo de textos no es válido. Corrígelo antes de editar.",
    unreadable: "No se pudo leer el archivo de textos.",
    unknown_product: "Ese producto no existe en el catálogo publicado.",
    tag_exists: "Ya existe una etiqueta con ese identificador.",
    tag_invalid: "Una etiqueta necesita texto en español y en inglés.",
    tag_in_use: "Esa etiqueta está en uso. Quítala de los textos antes de eliminarla.",
    bulk_empty: "No seleccionaste ningún producto.",
    duplicate: "Ya estaba registrado.",
    no_quote: "Este pedido no tiene una tarifa de paquetería cotizada.",
    not_bookable: "El pedido no está en un estado en el que se pueda comprar una guía.",
    booking_settled: "La guía ya está comprada o la solicitud cambió. Recarga la página.",
    carrier_cancel_not_requested: "No hay una cancelación de guía pendiente para este envío.",
    label_active:
      "Este envío tiene una guía activa. Cancélala en la paquetería con «Cancelar la guía».",
    label_unknown:
      "No se guardó. Se pidió una guía y la paquetería aún no dice si la hizo. Pulsa «Volver a pedir la guía» hasta tener respuesta y después corrige la dirección.",
    manual_active:
      "No se guardó. Ya registraste un envío con la dirección anterior. Usa «Anular el envío» y vuelve a corregirla.",
    correction_closed:
      "El paquete ya salió, así que aquí ya no se puede corregir. Pide el cambio a la paquetería.",
    no_changes: "No cambiaste ningún dato.",
    email_invalid: "No se guardó: revisa el correo.",
    phone_invalid: "No se guardó: el teléfono debe tener 10 dígitos.",
    postal_invalid: "No se guardó: el código postal debe tener 5 dígitos.",
    address_invalid: "No se guardó: falta un dato de la dirección o es demasiado largo.",
    replace_label_required:
      "No se guardó. Para cambiar la dirección o el teléfono hay que cancelar la guía actual: marca la casilla.",
    label_cancel_refused:
      "No se guardó. La paquetería no permitió cancelar la guía, y el paquete iría a la dirección anterior. Pídele el cambio a la paquetería.",
    label_cancel_unreachable:
      "No se guardó. No se pudo contactar a la paquetería para cancelar la guía. Inténtalo más tarde.",
    correction_after_cancel:
      "La guía se canceló, pero la corrección no se guardó. Vuelve a corregir los datos antes de comprar otra guía.",
    correction_emails:
      "Los datos se corrigieron, pero los correos que aún no salen conservan los anteriores. Avisa a quien administra el sitio.",
    not_found: "No existe ese pedido.",
    conflict: "El pedido cambió mientras tanto. Vuelve a intentarlo.",
    no_provider: "Este pedido no tiene un pago de Mercado Pago que se pueda reembolsar aquí.",
    live_refunds_disabled:
      "No se devolvió nada: los reembolsos reales están apagados en este sitio. Hazlo desde Mercado Pago y el pedido se actualizará solo.",
    provider_refused:
      "Mercado Pago no aceptó el reembolso y no se devolvió nada. Abajo está el motivo.",
    provider_unavailable:
      "Mercado Pago falló o no respondió. Puedes enviar el reembolso otra vez: repetirlo no lo duplica.",
    confirm_required: "No se hizo nada: faltó confirmarlo. Vuelve a pulsar el botón y confirma.",
    untracked: "Ese producto aún no se ha contado. Registra primero cuántas unidades hay.",
    below_zero: "No se guardó: no hay tantas unidades para restar.",
    invalid: "Escribe una cantidad válida, en unidades enteras.",
    announcement_gone: "Ese anuncio ya no existe. Puede que alguien lo haya eliminado.",
    announcement_conflict:
      "No se hizo nada: el anuncio cambió mientras tanto. Revisa cómo está ahora.",
  } satisfies Record<OpRefusal | string, string>,

  done: {
    advance_preparing: "Listo. El pedido está en preparación.",
    advance_ready_to_ship: "Listo. El pedido está empacado. Falta entregarlo a la paquetería.",
    advance_queued: "El pedido regresó a «Por preparar».",
    hold: "El pedido quedó en pausa.",
    resume: "El pedido se reanudó.",
    cancel: "Pedido cancelado.",
    refund_requested:
      "Reembolso registrado. Falta el paso 2: enviarlo a Mercado Pago para devolver el dinero.",
    refund_submitted: "Reembolso enviado. Se confirmará cuando Mercado Pago lo informe.",
    refund_confirmed: "Mercado Pago confirmó el reembolso.",
    refund_confirmed_label:
      "Mercado Pago confirmó el reembolso. Ahora cancela la guía: sigue activa en la paquetería.",
    reconcile_settled: "Mercado Pago respondió y el pago se actualizó.",
    reconcile_unchanged: "Mercado Pago todavía no decide. No cambió nada.",
    reconcile_released:
      "El intento nunca llegó a Mercado Pago: se cerró como fallido y el producto volvió a estar disponible.",
    reconcile_unreachable: "No se pudo consultar a Mercado Pago. Inténtalo más tarde.",
    reconcile_failed: "Mercado Pago respondió, pero no se pudo guardar. Inténtalo de nuevo.",
    reconcile_skipped: "Este pago ya no está en curso.",
    payment_cancel_expired:
      "El pago se canceló sin cobrar y el producto volvió a estar disponible. El cliente puede volver a pagar.",
    payment_cancel_settled:
      "No hizo falta cancelarlo: Mercado Pago ya tenía respuesta y el pago se actualizó.",
    payment_cancel_unchanged:
      "No se canceló. Mercado Pago no lo permitió o todavía lo está procesando. Revísalo en tu cuenta de Mercado Pago.",
    payment_cancel_refused:
      "No se canceló: Mercado Pago sigue procesando el pago y no permite cancelarlo todavía. No cambió nada.",
    payment_cancel_released:
      "El intento nunca llegó a Mercado Pago: se cerró como fallido y el producto volvió a estar disponible.",
    payment_cancel_unreachable: "No se canceló: Mercado Pago no respondió. Inténtalo más tarde.",
    payment_cancel_failed: "Mercado Pago respondió, pero no se pudo guardar. Inténtalo de nuevo.",
    payment_cancel_skipped: "Este pago ya no está en curso.",
    label_booked: "La guía está comprada.",
    label_creating: "La paquetería está generando la guía. Actualiza el estado en un momento.",
    label_retry_later:
      "La paquetería no respondió o sigue procesando. No se compró otra guía; se reintentará.",
    label_disabled:
      "No se compró la guía: la compra de guías reales está apagada en este sitio. Nadie contactó a la paquetería.",
    label_failed: "La paquetería rechazó la guía. El motivo está en Envío y en el historial.",
    label_skipped: "Este pedido no necesita una guía ahora.",
    label_unconfigured: "No se compró la guía: falta configurar la paquetería en este sitio.",
    shipment_refreshed: "Estado del envío actualizado desde la paquetería.",
    shipment_unchanged: "La paquetería informa lo mismo. No se cambió nada.",
    shipment_unreachable: "No se pudo consultar a la paquetería. Inténtalo más tarde.",
    shipment_skipped: "Este envío no tiene guía de paquetería.",
    label_cancel_cancelled: "La paquetería canceló la guía.",
    label_cancel_refused:
      "La paquetería no permitió cancelar la guía (puede que ya la hayan recolectado). Quedó en el historial.",
    label_cancel_unreachable: "No se pudo contactar a la paquetería. Inténtalo más tarde.",
    label_cancel_skipped: "Este envío no tiene una guía que cancelar.",
    corrected: "Datos corregidos.",
    corrected_label:
      "Datos corregidos y guía anterior cancelada. Ahora compra la guía nueva y vuelve a imprimir la hoja de empaque.",
    lot: "Lote actualizado.",
    shipment: "Envío registrado.",
    shipment_state: "Estado del envío actualizado.",
    shipment_state_in_transit: "Listo. El pedido quedó como enviado.",
    shipment_state_delivered: "Listo. El pedido quedó como entregado.",
    tracking: "Rastreo actualizado.",
    note: "Nota añadida.",
    ack: "Marcado como revisado.",
    external: "Referencia externa añadida.",
    stock: "Inventario actualizado.",
    effects_saved: "Texto guardado.",
    tag_added: "Etiqueta añadida.",
    tag_updated: "Etiqueta actualizada.",
    tag_deleted: "Etiqueta eliminada.",
    announcement_draft: "Guardado. Solo ustedes pueden verlo.",
    announcement_published: "Publicado. Ya se ve en la tienda.",
    announcement_scheduled: "Programado. Aparecerá solo en la fecha que elegiste.",
    announcement_saved: "Cambios guardados. La tienda ya los muestra.",
    announcement_disabled: "Desactivado. Ya no se ve en la tienda.",
    announcement_copied: "Esta es la copia. Cambia lo que necesites y publícala cuando quieras.",
    announcement_deleted: "Anuncio eliminado.",
    notices_on: "Encendidas. La tienda ya muestra las notificaciones.",
    notices_saved: "Cambios guardados. La tienda ya los usa.",
    notices_off: "Guardado. La tienda no muestra notificaciones.",
  },

  /** A payment NEOGEN itself refused for lack of stock: the processor was never asked. */
  paymentRefusedForStock: "Sin producto disponible: no se intentó cobrar",
  events: {
    created: "Pedido creado",
    payment_intent: "Inicio de pago",
    payment_event_applied: "El pago cambió",
    payment_event_duplicate: "Aviso de pago repetido",
    payment_event_rejected: "Aviso de pago no aplicado",
    payment_submitted: "Intento de pago",
    payment_answered: "Respuesta de Mercado Pago",
    payment_cancel_refused: "Mercado Pago no permitió cancelar el pago",
    status_changed: "El pago cambió",
    fulfilment_changed: "Preparación",
    lot_assigned: "Lote asignado",
    lot_unassigned: "Lote retirado",
    shipment_recorded: "Envío registrado",
    shipment_changed: "Envío",
    tracking_updated: "Rastreo",
    shipment_booking: "Guía de envío",
    carrier_cancel: "Cancelación de guía",
    order_cancelled: "Pedido cancelado",
    delivery_corrected: "Datos de entrega corregidos",
    refund_requested: "Reembolso solicitado",
    refund_submitted: "Reembolso enviado",
    refund_failed: "Reembolso no completado",
    refund_confirmed: "Reembolso confirmado",
    inventory_short: "Faltó producto",
    note_added: "Nota interna",
    attention_acknowledged: "Aviso marcado como revisado",
    external_reference_added: "Referencia externa",
  } satisfies Record<OrderEventKind, string>,

  sources: {
    system: "Automático",
    customer: "Cliente",
    provider: "Proveedor externo",
    operator: "Equipo",
  } satisfies Record<EventSource, string>,

  messages: {
    "order.placed.customer": "Pedido confirmado",
    "order.placed.internal": "Aviso al equipo: nuevo pedido",
    "order.shipped.customer": "Pedido enviado",
    "order.tracking.customer": "Número de rastreo",
    "order.delivered.customer": "Pedido entregado",
    "order.delivery_issue.customer": "Problema con la entrega",
    "order.cancelled.customer": "Pedido cancelado",
    "order.refunded.customer": "Reembolso confirmado",
    "order.disputed.internal": "Aviso al equipo: disputa",
  } satisfies Record<NotificationKind, string>,

  /*
   * A message's state on its own. WHY a pending message has not gone (no
   * provider) is the environment's fact, said once by `outboxReason`, not
   * repeated as if every message had its own problem.
   */
  outbox: {
    pending: "Pendiente: todavía no se envía",
    sent: "Enviado",
    failed: "No se pudo enviar",
  } satisfies Record<OutboxStatus, string>,

  outboxShort: {
    pending: "Pendiente",
    sent: "Enviado",
    failed: "No se envió",
  } satisfies Record<OutboxStatus, string>,

  /* Why the last send failed, in the outbox's three codes. */
  outboxError: {
    unconfigured: "El servicio de correo no está bien configurado. Se intentará otra vez.",
    rejected:
      "La dirección no recibió el correo y no se intentará otra vez. Revisa en el pedido que el correo esté bien escrito.",
    provider_error: "El servicio de correo no respondió. Se intentará otra vez.",
  } as Record<string, string>,

  outboxReason: {
    noProvider: "Los pendientes no saldrán hasta que se active el correo.",
  },

  /* ---- orientation: what each screen is for ------------------------------ */
  pages: {
    orders: "Abre uno: adentro te dice qué hacer, paso a paso.",
    inventory: "Cuánto producto hay y cuánto puedes vender.",
    messages: "Los avisos que salen solos a los clientes y al equipo.",
    announcements:
      "Un mensaje que aparece al entrar a la tienda. Cada visitante lo ve hasta que lo cierra.",
    notices: "Avisos pequeños que salen en una esquina de la portada y de los productos.",
  },

  /* What each view holds, said when it is empty — and whether that is normal. */
  viewEmpty: {
    attention:
      "Todo en orden. Aquí aparecen los pedidos con un problema de pago, de envío o de reembolso.",
    to_fulfil: "No hay pedidos por preparar. Llegan aquí solos en cuanto se confirma su pago.",
    preparing: "Ningún pedido se está preparando ahora.",
    ready_to_ship: "No hay pedidos empacados esperando a la paquetería.",
    in_transit: "No hay paquetes en camino.",
    delivered: "Todavía no hay pedidos entregados.",
    awaiting_payment: "No hay pedidos sin pagar.",
    disputed: "No hay disputas. Una disputa aparece si el banco del cliente abre un contracargo.",
    refunded: "No hay pedidos reembolsados.",
    cancelled: "No hay pedidos cancelados.",
    all: "Todavía no hay pedidos. Aparecen aquí en cuanto un cliente confirma su compra.",
  } satisfies Record<OrderView, string>,

  /* Why a label could not be bought. An unknown code stays as written. */
  bookingErrors: {
    not_allowed: "la compra de guías reales está apagada en este sitio",
    unconfigured: "falta configurar la paquetería",
    configuration: "la paquetería no aceptó los datos de NEOGEN (origen o paquete)",
    insufficient_credits: "no hay saldo en Skydropx",
    destination: "la paquetería no aceptó la dirección del cliente",
    invalid_address: "la paquetería no aceptó la dirección del cliente",
    carta_porte: "falta un dato fiscal del paquete (Carta Porte)",
    rate_not_found: "la tarifa venció",
    no_coverage: "ninguna paquetería llega a esa dirección",
    refused: "la paquetería rechazó la solicitud",
    timeout: "la paquetería no respondió",
    in_progress: "la paquetería sigue procesando la solicitud",
    provider_error: "la paquetería tuvo una falla",
    provider_failed: "la paquetería no pudo generar la guía",
    requote_service_unavailable: "ese servicio ya no se ofrece para esta dirección",
    requote_unanswered:
      "el precio venció y un intento anterior se quedó sin respuesta, así que puede existir una guía",
    requote_invalid_address: "la paquetería no aceptó la dirección del cliente",
    requote_no_coverage: "ninguna paquetería llega a esa dirección",
    requote_timeout: "la paquetería no respondió al cotizar de nuevo",
    requote_configuration: "la paquetería no aceptó los datos de NEOGEN (origen o paquete)",
    requote_provider_error: "la paquetería tuvo una falla al cotizar de nuevo",
  } as Record<string, string>,

  /* The fields a correction may name in the history. Names, never values. */
  correctedFields: {
    recipient: "quién recibe",
    street: "calle",
    numeroExterior: "número exterior",
    numeroInterior: "número interior",
    colonia: "colonia",
    postalCode: "código postal",
    city: "ciudad",
    state: "estado",
    notes: "indicaciones",
    phone: "teléfono",
    name: "nombre",
    email: "correo",
  } as Record<string, string>,

  /* What the site can really do right now (`server/ops/status.ts`), by code. */
  system: {
    title: "Estado del sistema",
    offTitle: "Lo que está apagado",
    off: "Lo activa quien administra el sitio. Mientras tanto, así se trabaja:",
    restTitle: "Lo que sí funciona",
    restOn: "Funciona con normalidad.",
    allOn: "Todo funciona con normalidad.",
    testing: "Funciona, con partes en modo de prueba.",
    parts: {
      payments: "Pagos",
      labels: "Guías",
      refunds: "Reembolsos",
      emails: "Correos",
      database: "Base de datos",
    } satisfies Record<SystemPart, string>,
    levels: { on: "Activo", test: "De prueba", off: "Apagado" } satisfies Record<
      SystemStatus["level"],
      string
    >,
    detail: {
      payments: {
        live: "Los clientes pagan con dinero real.",
        test: "Los pagos no son dinero real.",
        closed: "La tienda está cerrada: nadie puede comprar.",
        missing: "Falta conectar Mercado Pago. Nadie puede pagar.",
        incomplete: "Falta una clave del sitio. Nadie puede pagar.",
        no_database: "Falta la base de datos. No se cobra dinero real sin ella.",
      },
      labels: {
        live: "Cada pedido pagado compra su guía real.",
        test: "Las guías son de prueba: no sirven para enviar.",
        switched_off:
          "Las guías reales no se compran. Un pedido pagado se queda sin guía hasta activarlas.",
        incomplete: "Faltan datos del paquete (Carta Porte). No se puede comprar ninguna guía.",
        missing: "Falta conectar Skydropx. Registra los envíos a mano.",
      },
      refunds: {
        live: "Devuelven dinero real desde el panel.",
        test: "No mueven dinero real.",
        switched_off: "No se pueden enviar desde el panel. Hazlos desde Mercado Pago.",
        missing: "Falta conectar Mercado Pago.",
      },
      emails: {
        live: "Los clientes y el equipo reciben sus avisos.",
        test: "Todos los correos llegan a un buzón de prueba, no al cliente.",
        no_team_inbox: "Los clientes reciben sus avisos, pero el equipo no: falta su correo.",
        missing: "No sale ningún correo. Se guardan hasta que se active.",
      },
      database: {
        live: "Los pedidos se guardan.",
        memory: "Los datos son temporales: se borran al reiniciar.",
        unreachable: "No responde. Los pedidos no se pueden leer ni guardar.",
      },
    } as Record<SystemPart, Record<string, string>>,
  },

  /* Why a parcel is in exception (D1), as the provider reported it. */
  shipmentException: {
    delivery_attempt: "intento de entrega fallido",
    at_branch: "esperando en sucursal",
    returning: "en devolución",
    carrier: "incidencia de la paquetería",
  } as Record<string, string>,

  /* What each attention reason asks for: an act, short enough for a list row. */
  attentionShort: {
    payment_disputed: "No enviar: hay una disputa",
    payment_stalled: "Preguntar por el pago",
    paid_on_earlier_attempt: "Revisar si se cobró dos veces",
    amount_mismatch: "Revisar el monto cobrado",
    refund_open: "Enviar el reembolso",
    refund_unconfirmed: "Revisar el reembolso",
    fulfilment_on_hold: "Reanudar el pedido",
    shipment_exception: "Llamar a la paquetería",
    refunded_after_dispatch: "Ver si debe regresar",
    stock_short: "Revisar el inventario",
    shipping_failed: "Comprar la guía otra vez",
    shipping_unbooked: "Comprar la guía",
    carrier_cancel_pending: "Cancelar la guía",
  } satisfies Record<AttentionReason, string>,

  /* Why a payment attempt was declined, in words a person can repeat. */
  declines: {
    insufficient_funds: "Fondos insuficientes",
    card_data: "Datos de la tarjeta incorrectos",
    call_for_authorize: "El banco pide que el cliente autorice el cargo",
    card_disabled: "Tarjeta desactivada",
    high_risk: "Rechazado por riesgo",
    issuer_rejected: "Rechazado por el banco emisor",
    amount_limit: "El importe supera el límite de la tarjeta",
    installments: "Meses no permitidos",
    attempts_exceeded: "Demasiados intentos",
    expired: "El pago expiró",
    cancelled: "El pago se canceló",
    unconfirmed: "Mercado Pago no confirmó el intento",
    out_of_stock: "Sin producto disponible: no se intentó cobrar",
    generic: "Rechazado",
  } as Record<string, string>,

  attemptOutcomes: {
    submitted: "Enviado, sin respuesta todavía",
    answered: "Con respuesta de Mercado Pago",
    refused: "Rechazado",
    unanswered: "Sin respuesta",
  } as Record<string, string>,

  /* History notes the system writes as codes, in words. Unknown codes stay as written. */
  eventNotes: {
    payment_confirmed: "al confirmarse el pago",
    dispatched: "al recogerlo la paquetería",
    resumed: "se reanudó",
    same_state: "sin cambios",
    already_applied: "ya aplicado",
    provider_ref_mismatch: "referencia de pago distinta",
    illegal_transition: "no aplicado: no corresponde al estado actual",
    unconfirmed: "sin confirmar",
    provider_side: "iniciado en Mercado Pago",
    answered: "respuesta recibida",
    unanswered: "sin respuesta",
    accredited: "acreditado",
    in_process: "en proceso",
  } as Record<string, string>,

  movementKinds: {
    count: "Conteo",
    adjustment: "Ajuste",
    hold: "Se apartó para un pedido",
    release: "Se liberó de un pedido",
    consume: "Salió con un pedido",
  } as Record<string, string>,

  holdStatus: {
    held: "Apartado",
    released: "Liberado",
    consumed: "Ya salió",
  } as Record<string, string>,

  acknowledgements: {
    terms: "Términos y condiciones, 18 años o más",
    marketing: "Recibir promociones por correo y teléfono",
    "research-use": "Uso exclusivo en investigación",
  } as Record<string, string>,

  /* What an action does, said beside it. Short, factual, the same everywhere. */
  effects: {
    reversible: "Se puede deshacer",
    irreversible: "No se puede deshacer",
    noMoney: "No mueve dinero",
    moneyMoves: "Devuelve dinero al cliente",
    noNotice: "No avisa al cliente",
    notifies: "Avisa al cliente",
    noStock: "No cambia el inventario",
    stockOut: "Descuenta el producto del inventario",
    stockReleased: "El producto vuelve a estar disponible",
  },

  adjustments: {
    initial_count: "Conteo inicial",
    cycle_count: "Conteo de rutina",
    receipt: "Llegó mercancía",
    damaged: "Dañado",
    expired: "Caducado",
    return_restock: "Devolución de un cliente",
    correction: "Corrección",
  } satisfies Record<AdjustmentReason, string>,
};

/** Results that came back as `ok` but did NOT do what was asked: shown as a problem. */
export const NOT_DONE: ReadonlySet<string> = new Set([
  "label_retry_later",
  "label_disabled",
  "label_failed",
  "label_unconfigured",
  "shipment_unreachable",
  "label_cancel_refused",
  "label_cancel_unreachable",
  "label_cancel_skipped",
  "reconcile_unreachable",
  "reconcile_failed",
  "payment_cancel_unchanged",
  "payment_cancel_refused",
  "payment_cancel_unreachable",
  "payment_cancel_failed",
]);

/** Why a refund failed, in words, with Mercado Pago's code for whoever has to ask them. */
export function refundError(code: string): string {
  const known = OPS.refundErrors[code];
  if (code === "provider_error" || code === "declined") return `Mercado Pago ${known}`;
  return known ? `${known} (código: ${code})` : `Mercado Pago no lo aceptó (código: ${code})`;
}

/** "hace 3 h", "hace 2 días" — order age at a glance. */
export function age(iso: string, now: number): string {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.round(hours / 24);
  return days === 1 ? "hace 1 día" : `hace ${days} días`;
}

export const dateTime = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Mexico_City",
});

export const dateOnly = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  timeZone: "America/Mexico_City",
});

export const money = (amount: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(amount);

/* A calendar day is not an instant: it is written as it is, in no time zone. */
const calendar = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-MX", { ...options, timeZone: "UTC" });
const WEEKDAY = calendar({ dateStyle: "full" });
const DAY_NUMBER = calendar({ day: "numeric" });
const LONG = {
  full: calendar({ dateStyle: "long" }),
  noYear: calendar({ day: "numeric", month: "long" }),
};
const SHORT = {
  full: calendar({ dateStyle: "medium" }),
  noYear: calendar({ day: "numeric", month: "short" }),
};

/**
 * The exact days of a period, saying once what both ends share: "Del 2 al 8 de
 * noviembre de 2026", "Del 28 de diciembre de 2026 al 3 de enero de 2027".
 */
export function periodDates(
  { first, last }: { first: string; last: string },
  size: "long" | "short" = "long",
): string {
  const [a, b] = [first, last].map((day) => new Date(`${day}T00:00:00Z`));
  const { full, noYear } = size === "short" ? SHORT : LONG;
  if (first === last) {
    const day = (size === "short" ? full : WEEKDAY).format(a);
    return day.charAt(0).toUpperCase() + day.slice(1);
  }
  const start =
    first.slice(0, 7) === last.slice(0, 7)
      ? DAY_NUMBER
      : first.slice(0, 4) === last.slice(0, 4)
        ? noYear
        : full;
  const text = `${start.format(a)} al ${full.format(b)}`;
  return size === "short" ? text : `Del ${text}`;
}

/** VENTAS — what was charged and given back. Never called income or profit. */
export const SALES = {
  title: "Ventas",
  description: "Cuántos pedidos se pagaron y cuánto se cobró.",
  includes: "Lo cobrado incluye IVA y envío. No es la ganancia: faltan costos y comisiones.",
  kindsLabel: "Periodo",
  moveLabel: "Cambiar de fecha",
  kinds: { day: "Día", week: "Semana", month: "Mes", year: "Año" },
  /* In the address: `/ops/ventas?periodo=semana`. */
  slug: { day: "dia", week: "semana", month: "mes", year: "anio" },
  current: { day: "Hoy", week: "Esta semana", month: "Este mes", year: "Este año" },
  running: {
    day: "Hoy, hasta este momento.",
    week: "Esta semana, hasta este momento. Va de lunes a domingo.",
    month: "Este mes, hasta este momento.",
    year: "Este año, hasta este momento.",
  },
  previous: "Anterior",
  next: "Siguiente",
  back: {
    day: "Volver a hoy",
    week: "Volver a esta semana",
    month: "Volver a este mes",
    year: "Volver a este año",
  },
  ordersLabel: "Pedidos pagados",
  grossLabel: "Cobrado",
  refundedLabel: "Devuelto a clientes",
  orders: (n: number) => (n === 1 ? "1 pedido pagado" : `${n} pedidos pagados`),
  refundedLine: (n: number, amount: string) =>
    `Devuelto: ${amount} en ${n === 1 ? "1 reembolso" : `${n} reembolsos`}`,
  refundsHint: (n: number) =>
    n === 0
      ? "Ningún reembolso confirmado en estas fechas."
      : `${n === 1 ? "1 reembolso confirmado" : `${n} reembolsos confirmados`} en estas fechas. No se resta de lo cobrado.`,
  empty: "No hubo pagos ni reembolsos en estas fechas.",
  loading: "Leyendo las ventas…",
  error:
    "No se pudieron leer las ventas. Esto no quiere decir que no haya: los pedidos y los pagos siguen guardados.",
  retry: "Intentar de nuevo",
  tests: (n: number) =>
    n === 1
      ? "Hay 1 pago de prueba en estas fechas. No se suma."
      : `Hay ${n} pagos de prueba en estas fechas. No se suman.`,
  undated: (n: number) =>
    n === 1
      ? "Hay 1 pedido sin la fecha de su pago o reembolso en el historial. Lo que falta no se suma en ninguna fecha:"
      : `Hay ${n} pedidos sin la fecha de su pago o reembolso en el historial. Lo que falta no se suma en ninguna fecha:`,
  rulesTitle: "Qué se cuenta y qué no",
  rules: [
    "Un pedido cuenta una sola vez, el día en que Mercado Pago confirmó su pago, aunque se haya hecho antes.",
    "Lo cobrado es el total del pedido: productos con IVA y el envío, si el cliente pagó uno más rápido.",
    "Un reembolso aparece el día en que se confirmó. No cambia lo cobrado el día del pago.",
    "Un pedido en disputa sigue contando como cobrado. Si el banco le da la razón al cliente, aparece como devuelto.",
    "Una devolución parcial hecha directamente en Mercado Pago no aparece aquí.",
    "Los pagos de prueba no se suman.",
    "Las fechas son de la Ciudad de México. La semana va de lunes a domingo.",
  ],
} as const;

/**
 * SIMPLE EFFECTS — the console's words for the owner-authored layer
 * (`content/effects`). Kept apart from the order vocabulary above.
 */
export const EFFECTS = {
  title: "Textos de producto",
  intro: "La frase sencilla y las etiquetas de cada producto. Los clientes solo ven los aprobados.",
  status: { draft: "Borrador", review: "En revisión", approved: "Aprobado" },
  statusHelp: {
    draft: "Solo lo ve el equipo.",
    review: "Falta que alguien lo revise.",
    approved: "Se verá en la tienda al publicar el sitio.",
  },
  filters: {
    all: "Todos",
    empty: "Sin texto",
    draft: "Borradores",
    review: "En revisión",
    approved: "Aprobados",
    flagged: "Con avisos",
  },
  source: { manual: "Escrito en el editor", import: "Importado (p. ej., borrador de IA)" },
  findings: {
    forbidden_term: "Lenguaje de instrucción de uso",
    personal_recommendation: "Recomendación personal",
    unknown_tag: "Etiqueta desconocida",
    strong_effect: "Afirmación de efecto fuerte",
    therapeutic_claim: "Lenguaje de tratamiento",
    missing_translation: "Falta la traducción",
    no_tags: "Sin etiquetas",
    too_many_tags: "Muchas etiquetas",
    too_long: "Descripción larga",
  },
  /** Wording warnings are advisory; only an unknown tag stops approval. */
  advisory: "Avisos editoriales: no impiden guardar ni aprobar. La decisión de publicar es tuya.",
  findingHelp: {
    unknown_tag: "Impide aprobar: la etiqueta no existe en el vocabulario.",
  } as Record<string, string>,
  blockers: {
    description_es: "Falta la descripción en español",
    description_en: "Falta la descripción en inglés",
    unknown_tags: "Hay etiquetas que no existen en el vocabulario",
  } as Record<string, string>,
  plan: {
    new: "Nueva",
    changed: "Cambia",
    unchanged: "Sin cambios",
    empty: "Vacía (se ignora)",
    error: "Error",
  },
  planNotes: {
    name_differs: "El nombre no coincide con el catálogo (se usa el slug)",
    notes_ignored_on_unchanged: "Notas ignoradas: el texto no cambió",
  } as Record<string, string>,
  problems: {
    empty: "No hay nada que importar.",
    json_invalid: "El JSON no es válido.",
    json_shape: "El JSON debe ser una lista de filas (como la exportación).",
    csv_no_slug: "El CSV necesita una columna «slug».",
  } as Record<string, string>,
};

/** "Anuncios": the words the list, the editor and its answers use. */
export const ANNOUNCEMENTS = {
  status: {
    draft: "Borrador",
    scheduled: "Programado",
    active: "Activo",
    finished: "Finalizado",
    disabled: "Desactivado",
  },
  effects: {
    confetti: "Confeti",
    streamers: "Serpentinas",
    fireworks: "Fuegos artificiales",
    balloons: "Globos",
    snow: "Nieve",
    sparkles: "Destellos",
    hearts: "Corazones",
    petals: "Pétalos de cempasúchil",
  },
  places: { window: "Anuncio", home: "Portada", both: "Los dos" },
  problems: {
    invalid_input: "No se guardó. Recarga la página e inténtalo de nuevo.",
    conflict:
      "No se guardó: alguien cambió este anuncio mientras lo editabas. Copia lo que escribiste y vuelve a abrirlo.",
    confirm_required: "No se publicó: faltó confirmarlo.",
    calendar:
      "No se guardó: alguien cambió las fechas de otro anuncio. Recarga la página para verlas.",
    unavailable: "No se guardó: la base de datos no respondió. Inténtalo en un momento.",
    session: "Tu sesión terminó. Vuelve a entrar; lo que no guardaste se pierde.",
    title_missing: "Escribe un título.",
    message_missing: "Escribe un mensaje.",
    alt_missing: "Describe la fotografía en una frase.",
    link_missing: "Di a dónde lleva el botón, o borra su texto.",
    label_missing: "Escribe el texto del botón, o borra su destino.",
    link_unsafe:
      "Ese enlace no es seguro. Usa una página de la tienda o una que empiece con https://",
    link_invalid: "Eso no parece un enlace. Ejemplo: /productos",
    link_unknown_page: "No hay una página pública de la tienda con esa dirección.",
    en_incomplete:
      "Falta traducir una parte. Complétala, o borra todo el inglés para usar el español en ambos sitios.",
    start_missing: "Elige el día y la hora en que empieza.",
    start_past: "Esa fecha ya pasó. Elige otra, o publícalo ahora.",
    end_missing: "Elige el día y la hora en que termina.",
    end_past: "Esa fecha ya pasó.",
    end_before_start: "Tiene que terminar después de empezar.",
    image_missing: "Elige una fotografía, o cambia a «Solo texto».",
    image_gone: "La fotografía ya no está guardada. Vuelve a subirla.",
    image_type: "Ese archivo no es una fotografía. Usa JPG, PNG o WebP.",
    image_broken: "No se pudo leer esa fotografía. Guárdala como JPG e inténtalo de nuevo.",
    image_small:
      "Esa fotografía es muy pequeña y se vería borrosa. Usa una de 600 píxeles de ancho o más.",
    image_large: "Esa fotografía pesa demasiado. Usa una de menos de 4 MB.",
    image_many: "Subiste muchas fotografías seguidas. Espera unos minutos.",
    image_failed: "La fotografía no se pudo subir. Inténtalo de nuevo.",
  } as Record<string, string>,
} as const;
