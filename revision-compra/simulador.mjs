/**
 * THE SIMULATOR: a stand-in for everything outside NEOGEN, for review only.
 *
 * Preloaded into `next start` by `abrir.sh` (`NODE_OPTIONS=--import`). It is not
 * imported by the site and is not part of its build. With it running:
 *
 *   - no request leaves this machine for Mercado Pago or Skydropx. Both are
 *     answered here, and any other outside address is refused;
 *   - the outcome of a payment is chosen by the FAKE token the simulated card
 *     form sends. The real adapter, the real order rules and the real pages run
 *     on those answers;
 *   - `/__sim/...` puts a bag, a draft or an order in a given state, in memory.
 *
 * Every name, address and number in it is invented. Nothing is saved to disk.
 */
import { createHmac, randomUUID } from "node:crypto";
import http from "node:http";

const MP = "https://api.mercadopago.com";
const SKY = "https://skydropx.simulador.invalid";
const AHORA = () => new Date().toISOString();
const hace = (minutos) => new Date(Date.now() - minutos * 60_000).toISOString();
const mxn = (amount) => ({ amount, currency: "MXN" });
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------ the provider */

/** Simulated Mercado Pago orders, by id. */
const pagos = (globalThis.__neogen_sim_pagos__ ??= new Map());

const RESULTADOS = {
  aprobado: { status: "processed", detail: "accredited" },
  procesando: { status: "processing", detail: "in_process" },
  revision: { status: "in_review", detail: "pending_review_manual" },
  pendiente: { status: "action_required", detail: "waiting_transfer" },
  fondos: { status: "failed", detail: "failed", pago: "insufficient_amount" },
  datos: { status: "failed", detail: "failed", pago: "bad_filled_card_data" },
  llamar: { status: "failed", detail: "failed", pago: "required_call_for_authorize" },
  emisor: { status: "failed", detail: "failed", pago: "rejected_by_issuer" },
};

function cuerpo(p) {
  /* "Processing, then approved": settles by itself after a few seconds. */
  const r =
    p.resultado === "luego" ? RESULTADOS[Date.now() > p.hasta ? "aprobado" : "procesando"] : RESULTADOS[p.resultado];
  return {
    id: p.id,
    status: r.status,
    status_detail: r.detail,
    external_reference: p.order,
    total_amount: p.total,
    live_mode: false,
    transactions: { payments: [{ id: `${p.id}-1`, status_detail: r.pago ?? r.detail }] },
  };
}

async function mercadoPago(url, init) {
  const ruta = url.slice(MP.length);
  if (init?.method === "POST" && ruta === "/v1/orders") {
    const pedido = JSON.parse(init.body);
    const token = pedido.transactions.payments[0].payment_method.token;
    const resultado = token.split("-")[1];
    await espera(resultado === "lento" ? 9000 : 1600);
    if (resultado === "caido") return json({ errors: [{ code: "internal" }] }, 401);
    const id = `SIMORD${randomUUID().replace(/-/g, "").slice(0, 20).toUpperCase()}`;
    pagos.set(id, {
      id,
      order: pedido.external_reference,
      total: pedido.total_amount,
      resultado: resultado === "lento" ? "aprobado" : resultado,
      hasta: Date.now() + 14_000,
    });
    const body = cuerpo(pagos.get(id));
    return json(body, body.status === "failed" ? 402 : 201);
  }
  const id = ruta.match(/^\/v1\/orders\/([^/?]+)/)?.[1];
  const p = id && pagos.get(id);
  return p ? json(cuerpo(p)) : json({ errors: [{ code: "order_not_found" }] }, 404);
}

/* ------------------------------------------------------------- the carrier */

/*
 * The postal code chooses the answer: 00001 is refused as an address, 00002
 * has no coverage, 00003 is a provider failure, 00004 offers only the included
 * service. Any other answers with two invented rates.
 */
async function skydropx(url, init) {
  const ruta = url.slice(SKY.length);
  if (ruta.startsWith("/api/v1/oauth/token"))
    return json({ access_token: "simulado", expires_in: 7200, token_type: "Bearer" });
  if (ruta.startsWith("/api/v1/quotations") && init?.method === "POST") {
    const cp = JSON.parse(init.body).quotation.address_to.postal_code;
    await espera(1400);
    if (cp === "00001") return json({ errors: { address_to: ["invalid"] } }, 422);
    if (cp === "00003") return json({}, 500);
    const tarifa = (nombre, servicio, total, days) => ({
      id: `sim-${nombre}-${servicio}`,
      success: true,
      total: String(total),
      status: "price_found_internal",
      currency_code: "MXN",
      provider_name: nombre,
      provider_display_name: "Paquetería simulada",
      provider_service_name: servicio,
      provider_service_code: servicio,
      days,
    });
    const rates =
      cp === "00002"
        ? []
        : cp === "00004"
          ? [tarifa("sim", "terrestre", 148, 4)]
          : [tarifa("sim", "terrestre", 148, 4), tarifa("sim", "expres", 237, 1)];
    return json({ id: `sim-q-${Date.now()}`, is_completed: true, rates }, 201);
  }
  return json({}, 404);
}

const real = globalThis.fetch;
globalThis.fetch = async function simulado(input, init) {
  const url = typeof input === "string" ? input : (input?.url ?? String(input));
  if (url.startsWith(MP)) return mercadoPago(url, init);
  if (url.startsWith(SKY)) return skydropx(url, init);
  const host = /^https?:/.test(url) ? new URL(url).hostname : "localhost";
  if (host === "localhost" || host === "127.0.0.1") return real(input, init);
  throw new Error(`Simulador: no sale ninguna petición a ${host}`);
};

/* ---------------------------------------------------------- invented people */

const CONTACTO = { email: "ana.prueba@example.com", name: "Ana Prueba López", phone: "523300000000" };
const DIRECCION = {
  recipient: "Ana Prueba López",
  street: "Calle de Ejemplo",
  numeroExterior: "123",
  numeroInterior: "4B",
  colonia: "Colonia de Prueba",
  postalCode: "44100",
  city: "Guadalajara",
  state: "JAL",
  country: "MX",
  notes: "Portón gris, tocar el timbre.",
};

const LINEAS = {
  reta: ["reta-10mg", "reta", "RETA", "10 mg", 1749],
  glow: ["glow-70mg", "glow", "GLOW", "70 mg", 3049],
  ghk: ["ghk-cu-50mg", "ghk-cu", "GHK-Cu", "50 mg", 749],
  bpc: ["bpc157-10mg", "bpc157", "BPC157", "10 mg", 1349],
  sema: ["semaglutide-5mg", "semaglutide", "Semaglutide", "5 mg", 799],
  agua: ["bac-water-3ml", "bac-water", "Bac. Water", "3 ml", 150],
  largo: [
    "cjc-1295-without-dac-ipamorelin-5-5mg",
    "cjc-1295-without-dac-ipamorelin",
    "CJC-1295 without DAC + Ipamorelin",
    "5 mg + 5 mg",
    2199,
  ],
};
/** `reta:1,glow:2` → bag lines. */
const lineas = (texto) =>
  (texto || "reta:1,glow:1,bpc:2").split(",").map((t) => {
    const [clave, n] = t.split(":");
    const [variantId, slug, name, presentation, precio] = LINEAS[clave];
    return { variantId, slug, name, presentation: `${presentation} · 1 vial`, unitPrice: mxn(precio), quantity: Number(n || 1) };
  });
const conTotal = (ls) =>
  ls.map((l) => ({
    ...l,
    lineTotal: mxn(l.unitPrice.amount * l.quantity),
  }));
const suma = (ls) => ls.reduce((n, l) => n + l.lineTotal.amount, 0);
const AGUAS = new Set(["bac-water", "sterile-water", "aa-water"]);
const regalos = (ls, locale) => {
  const n = ls.filter((l) => !AGUAS.has(l.slug)).reduce((s, l) => s + l.quantity, 0);
  return n
    ? [{ variantId: "bac-water-3ml", slug: "bac-water", name: locale === "en" ? "Bacteriostatic water" : "Agua bacteriostática", presentation: "3 ml", quantity: n }]
    : [];
};

/* ------------------------------------------------------------------ stores */

const pedidos = () =>
  (globalThis.__neogen_order_store__ ??= {
    orders: new Map(),
    byProviderRef: new Map(),
    providerEvents: new Set(),
  });
const borradores = () => (globalThis.__neogen_draft_store__ ??= new Map());

const firma = (para, id) =>
  createHmac("sha256", process.env.ORDER_ACCESS_SECRET)
    .update(`order-${para}:v1:${id}`)
    .digest("base64url")
    .slice(0, 32);

/** Each state of an order a customer can meet: payment, then delivery. */
const ESTADOS = {
  listo: {},
  procesando: { pago: "payment_processing", mp: "procesando" },
  luego: { pago: "payment_processing", mp: "luego" },
  pendiente: { pago: "pending_payment", mp: "pendiente" },
  rechazado: { pago: "payment_failed", motivo: "insufficient_funds" },
  datos: { pago: "payment_failed", motivo: "card_data" },
  pagado: { pago: "paid", f: "queued" },
  preparando: { pago: "paid", f: "preparing" },
  preparado: { pago: "paid", f: "ready_to_ship" },
  camino: { pago: "paid", f: "fulfilled", envio: "in_transit" },
  intento: { pago: "paid", f: "fulfilled", envio: "exception", por: "delivery_attempt" },
  sucursal: { pago: "paid", f: "fulfilled", envio: "exception", por: "at_branch" },
  entregado: { pago: "paid", f: "fulfilled", envio: "delivered" },
  devuelto: { pago: "paid", f: "fulfilled", envio: "returned" },
  revision: { pago: "paid", f: "on_hold" },
  cancelado: { pago: "cancelled", f: "cancelled" },
  reembolsado: { pago: "refunded", f: "cancelled", reembolso: "confirmed" },
  disputa: { pago: "disputed", f: "on_hold" },
};

function sembrarPedido(nombre, { bolsa, prioritario, locale = "es" }) {
  const e = ESTADOS[nombre];
  const id = `NG-PRUEBA${Object.keys(ESTADOS).indexOf(nombre) + 10}-${locale === "en" ? "ENG" : "SIM"}`;
  const ls = conTotal(lineas(bolsa));
  const envio = prioritario ? 89 : 0;
  const total = suma(ls) + envio;
  const creado = hace(e.envio ? 4 * 24 * 60 : 6);
  const ref = e.mp || e.pago === "paid" ? `SIMORD${nombre.toUpperCase()}${locale.toUpperCase()}` : null;
  if (ref)
    pagos.set(ref, {
      id: ref,
      order: id,
      total: total.toFixed(2),
      resultado: e.mp ?? "aprobado",
      hasta: Date.now() + 14_000,
    });
  const pagadoEn = hace(e.envio ? 4 * 24 * 60 - 1 : 5);
  const pagado = e.pago === "paid" || e.pago === "disputed" || e.pago === "refunded";
  const salida = hace(2 * 24 * 60);
  const evento = (kind, to, note = null) => ({
    seq: 0,
    at: pagadoEn,
    kind,
    providerEventId: null,
    from: "created",
    to,
    note,
    axis: "payment",
    source: "provider",
    actor: null,
  });
  const events = [
    { ...evento("created", "created"), at: creado, from: null, axis: "order", source: "customer" },
    ...(e.pago ? [evento("payment_event_applied", e.pago, e.motivo ?? null)] : []),
  ].map((v, i) => ({ ...v, seq: i + 1 }));
  const order = {
    id,
    createdAt: creado,
    updatedAt: pagadoEn,
    version: 1,
    state: e.pago ?? "created",
    schema: 2,
    fulfilment: {
      state: e.f ?? "unfulfilled",
      hold: e.f === "on_hold" ? { reason: "operator", from: "queued", at: pagadoEn } : null,
      lots: [],
    },
    shipments: e.envio
      ? [
          {
            id: `${id}-S1`,
            provider: "manual",
            providerRef: null,
            carrier: "Paquetería simulada",
            service: "Terrestre",
            trackingNumber: "SIM0000000001",
            trackingUrl: "https://example.com/rastreo-simulado",
            labelRef: null,
            state: e.envio,
            createdAt: salida,
            shippedAt: salida,
            deliveredAt: e.envio === "delivered" ? hace(90) : null,
            cancelledAt: null,
            trackingAddedAt: null,
            exception: e.por ?? null,
            exceptionAt: e.por ? hace(180) : null,
          },
        ]
      : [],
    cancellation: nombre === "cancelado" || nombre === "reembolsado"
      ? { at: hace(3), reason: "customer_request", source: "operator", by: null }
      : null,
    refunds: e.reembolso
      ? [
          {
            id: `${id}:refund:1`,
            amount: mxn(total),
            reason: "order_cancelled",
            status: e.reembolso,
            requestedAt: hace(3),
            requestedBy: null,
            submittedAt: hace(3),
            confirmedAt: hace(2),
            error: null,
          },
        ]
      : [],
    milestones: pagado
      ? {
          paid: pagadoEn,
          queued: pagadoEn,
          ...(["preparing", "ready_to_ship", "fulfilled"].includes(e.f)
            ? { preparing: hace(e.envio ? 3 * 24 * 60 : 3) }
            : {}),
          ...(e.envio ? { shipped: salida } : {}),
          ...(e.envio === "delivered" ? { delivered: hace(90) } : {}),
        }
      : {},
    access: { nonce: "simulado" },
    externalRefs: [],
    notes: [],
    acks: [],
    lines: ls,
    gifts: regalos(ls, locale),
    totals: { subtotal: mxn(suma(ls)), shipping: mxn(envio), total: mxn(total) },
    contact: CONTACTO,
    shipping: DIRECCION,
    delivery: {
      methodId: "quoted",
      route: "priority",
      estimateDays: prioritario ? 1 : 4,
      price: mxn(envio),
    },
    route: "priority",
    acknowledged: [{ id: "research-use", version: "1", acceptedAt: creado }],
    locale,
    providerRef: ref,
    provider: ref || e.pago ? "mercadopago" : null,
    attempts: [],
    events,
  };
  const s = pedidos();
  s.orders.set(id, structuredClone(order));
  if (ref) s.byProviderRef.set(ref, id);
  return id;
}

/** A draft already filled in up to a step. */
function sembrarBorrador(paso, { bolsa, cp, aviso }) {
  const orden = ["contact", "shipping", "delivery", "review"];
  const hasta = orden.indexOf(paso);
  const ls = conTotal(lineas(bolsa));
  const direccion = { ...DIRECCION, ...(cp ? { postalCode: cp } : {}) };
  const id = `sim${randomUUID().replace(/-/g, "")}`;
  const norm = (v) =>
    v.toLocaleLowerCase("es").normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();
  const destino = [direccion.postalCode, direccion.state, norm(direccion.city), norm(direccion.colonia)].join("|");
  const expira = new Date(Date.now() + 20 * 3600_000).toISOString();
  const opcion = (rateId, service, amount, estimateDays) => ({
    rateId,
    carrier: "Paquetería simulada",
    carrierCode: "sim",
    service,
    serviceCode: service,
    cost: mxn(amount),
    estimateDays,
  });
  const estandar = opcion("sim-sim-terrestre", "terrestre", 148, 4);
  const lineasHuella = ls.map((l) => `${l.variantId}:${l.quantity}:${l.unitPrice.amount}`).sort();
  borradores().set(id, {
    id,
    createdAt: AHORA(),
    updatedAt: AHORA(),
    contact: hasta > 0 ? CONTACTO : {},
    address: hasta > 1 ? direccion : { country: "MX" },
    delivery:
      hasta > 2
        ? {
            methodId: "quoted",
            route: "priority",
            estimateDays: 4,
            price: mxn(0),
            quote: {
              provider: "skydropx",
              quotationId: "sim-q",
              ...estandar,
              estimateDays: undefined,
              subsidyBase: mxn(148),
              subsidy: mxn(148),
              quotedAt: AHORA(),
              expiresAt: expira,
              destinationKey: destino,
            },
          }
        : null,
    /* With a postal code chosen, nothing is stored: the page asks the carrier. */
    shippingQuote:
      hasta > 1 && !cp
        ? {
            destinationKey: destino,
            quotedAt: AHORA(),
            quote: {
              provider: "skydropx",
              quotationId: "sim-q",
              expiresAt: expira,
              options: [estandar, opcion("sim-sim-expres", "expres", 237, 1)],
            },
            error: null,
          }
        : null,
    deliveryNotice: { tarifa: "repriced", retirada: "unavailable" }[aviso] ?? null,
    acknowledged: [],
    snapshot: {
      lines: ls,
      subtotal: mxn(suma(ls)),
      pricedAt: AHORA(),
      fingerprint: lineasHuella.join("|"),
    },
    adjustments:
      aviso === "ajustes"
        ? [
            { kind: "repriced", variantId: ls[0].variantId, name: ls[0].name, was: mxn(ls[0].unitPrice.amount - 100), now: ls[0].unitPrice },
            { kind: "removed_unavailable", variantId: "x", name: "Semaglutide" },
          ]
        : [],
    attempted: Object.fromEntries(orden.slice(0, hasta).map((p) => [p, true])),
    orderId: null,
  });
  return id;
}

/* ----------------------------------------------------------------- control */

function control(req, res) {
  const url = new URL(req.url, "http://localhost");
  const q = Object.fromEntries(url.searchParams);
  const ir = q.ir?.startsWith("/") ? q.ir : null;
  const galleta = (nombre, valor) => `${nombre}=${valor}; Path=/; HttpOnly; SameSite=Lax`;
  const guion = (codigo) => {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(`<!doctype html><meta charset="utf-8"><title>Simulador</title><script>${codigo}</script>`);
  };
  const guardar = (ls) =>
    `localStorage.setItem("neogen.bag.v2", ${JSON.stringify(JSON.stringify({ version: 2, lines: ls }))});`;

  globalThis.__neogen_rate_limits__?.clear();
  globalThis.__neogen_payment_refresh__?.clear?.();

  if (url.pathname === "/__sim/bolsa") {
    return guion(
      `${guardar(q.caso === "vacia" ? [] : lineas(q.bolsa))}location.replace(${JSON.stringify(ir ?? "/es/carrito")})`,
    );
  }
  if (url.pathname === "/__sim/borrador") {
    const paso = q.paso ?? "contact";
    const id = sembrarBorrador(paso, q);
    const ruta = { contact: "contacto", shipping: "envio", delivery: "entrega", review: "revision" }[paso];
    res.setHeader("set-cookie", [galleta("neogen.checkout", id)]);
    return guion(
      `${guardar(lineas(q.bolsa))}location.replace(${JSON.stringify(ir ?? `/${q.locale ?? "es"}/checkout/${ruta}`)})`,
    );
  }
  if (url.pathname === "/__sim/pedido") {
    const estado = q.estado in ESTADOS ? q.estado : "pagado";
    const locale = q.locale === "en" ? "en" : "es";
    const id = sembrarPedido(estado, { ...q, locale });
    const pagina = {
      pago: `/${locale}/checkout/pago/${id}`,
      confirmacion: `/${locale}/checkout/confirmacion/${id}`,
      pedido: `/${locale}/pedido/${id}`,
      rastrear: `/${locale}/rastrear`,
    }[q.ver ?? "confirmacion"];
    res.writeHead(302, {
      location: pagina,
      "cache-control": "no-store",
      "set-cookie": [
        galleta("neogen.orders", q.ajeno ? "" : `${id}.${firma("owner", id)}`),
        galleta("neogen.tracked", ""),
      ],
    });
    return res.end();
  }
  if (url.pathname === "/__sim/limpiar") {
    res.setHeader("set-cookie", ["neogen.checkout", "neogen.orders", "neogen.tracked"].map((n) => `${n}=; Path=/; Max-Age=0`));
    return guion(`localStorage.removeItem("neogen.bag.v2");location.replace(${JSON.stringify(ir ?? "/es")})`);
  }
  res.writeHead(404).end("Simulador: no existe");
}

const emitir = http.Server.prototype.emit;
http.Server.prototype.emit = function (tipo, req, res, ...resto) {
  if (tipo === "request" && req.url.startsWith("/__sim/")) {
    try {
      control(req, res);
    } catch (error) {
      res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }).end(String(error.stack));
    }
    return true;
  }
  return emitir.call(this, tipo, req, res, ...resto);
};
