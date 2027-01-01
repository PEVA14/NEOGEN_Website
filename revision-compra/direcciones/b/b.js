import { AGUA, PASOS, PRODUCTOS, cuentas, empezar, estado, foto, pesos } from "../motor.js";

const d = estado.datos;
const IMG = "/public/images/products";
/* Flagships keep their own night; every other product gets one shared dark set. */
const MUNDO = {
  reta: { fondo: `${IMG}/reta/scene-tall-ground.webp`, vial: `${IMG}/reta/scene-reta-10mg.webp` },
  glow: { fondo: `${IMG}/glow/scene-tall-ground.webp`, vial: `${IMG}/glow/scene-glow-70mg.webp` },
  ghk: { fondo: `${IMG}/ghk-cu/scene-tall-ground.webp`, vial: `${IMG}/ghk-cu/scene-ghk-cu-50mg.webp` },
};
const plano = (id) => {
  const m = MUNDO[PRODUCTOS[id].mundo];
  return m
    ? `<div class="plano mundo" style="background-image:url(${m.fondo})"><img src="${m.vial}" alt=""></div>`
    : `<div class="plano"><img src="${foto(id)}" alt=""></div>`;
};
const cabeza = (compra) => `<header class="barra"><a href="#bag" class="marca">NEOGEN</a>${compra ? `<a href="#bag">Cerrar</a>` : `<span>Bag ${cuentas().viales}</span>`}</header>`;

function bag() {
  const { viales, total } = cuentas();
  if (!estado.lineas.length)
    return `${cabeza()}<main class="vacia"><div><h1 tabindex="-1">Tu bag está vacía</h1><button class="accion" data-hacer="rellenar">Ver productos</button></div></main>`;
  return `${cabeza()}<main class="bag">
    <section class="muro"><h1 tabindex="-1">Tu bag</h1>
      ${estado.lineas
        .map(({ id, n }, i) => {
          const p = PRODUCTOS[id];
          return `<article class="pieza ${i === 0 ? "grande" : ""}">${plano(id)}<div class="pie"><div><h2>${p.nombre}</h2><p>${p.dosis} · 1 vial</p></div><p class="precio">${pesos(p.precio * n)}</p>
          <div class="control"><button data-hacer="menos" data-id="${id}" data-k="menos-${id}" ${n === 1 ? "disabled" : ""} aria-label="Quitar uno">−</button><output>${n}</output><button data-hacer="mas" data-id="${id}" data-k="mas-${id}" aria-label="Añadir uno">+</button></div><button class="quitar" data-hacer="quitar" data-id="${id}">Quitar</button></div></article>`;
        })
        .join("")}
      <article class="pieza regalo"><div class="plano"><img src="${AGUA}" alt=""></div><div class="pie"><div><h2>Agua bacteriostática</h2><p>3 ml · ${viales} de regalo</p></div><p class="precio">Gratis</p></div></article>
    </section>
    <aside class="talon"><p>${viales} viales</p><p class="suma">${pesos(total)}</p><p>Envío incluido a todo México. IVA incluido.</p><a class="accion" href="#contacto">Pagar</a></aside></main>`;
}

const campo = (n, etiqueta, { opcional, ...a } = {}) => {
  const mal = estado.errores[n];
  const attrs = Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(" ");
  return `<label class="campo" data-campo ${mal ? "data-mal" : ""}><input name="${n}" placeholder=" " value="${d[n] ?? ""}" ${attrs}><span>${etiqueta}${opcional ? " (opcional)" : ""}</span><small data-error>${mal ?? ""}</small></label>`;
};
const PREGUNTA = {
  contacto: ["¿A quién le enviamos el comprobante?", () => campo("correo", "Correo electrónico", { type: "email", autocomplete: "email" }) + campo("nombre", "Nombre completo", { autocomplete: "name" }) + campo("telefono", "Teléfono, 10 dígitos", { type: "tel", inputmode: "tel", autocomplete: "tel-national" })],
  direccion: ["¿A dónde lo llevamos?", () => `${campo("recibe", "Quién recibe")}<div class="fila">${campo("calle", "Calle")}${campo("ext", "Núm. ext.")}</div><div class="fila">${campo("colonia", "Colonia")}${campo("cp", "Código postal", { inputmode: "numeric", maxlength: 5 })}</div>${campo("int", "Núm. interior", { opcional: 1 })}${campo("ciudad", "Ciudad o municipio")}${campo("estadoMx", "Estado")}`],
  entrega: ["¿Qué tan pronto lo quieres?", () => [["estandar", "4 días", "Envío estándar", "Incluido"], ["prioritario", "1 día", "Envío prioritario", "+ $89"]].map(([v, t, e, p]) => `<label class="opcion"><input type="radio" name="envio" value="${v}" data-k="${v}" ${estado.envio === v ? "checked" : ""}><b>${t}</b><span>${e}</span><strong>${p}</strong></label>`).join("")],
  revision: ["¿Está todo bien?", () => `<dl><div><dt>Para</dt><dd>${d.nombre ?? ""}<br>${d.correo ?? ""}</dd><a href="#contacto">Cambiar</a></div><div><dt>A</dt><dd>${d.calle ?? ""} ${d.ext ?? ""}, ${d.cp ?? ""} ${d.ciudad ?? ""}</dd><a href="#direccion">Cambiar</a></div><div><dt>Llega</dt><dd>${estado.envio === "prioritario" ? "Prioritario, 1 día" : "Estándar, 4 días"}</dd><a href="#entrega">Cambiar</a></div></dl><label class="declara" data-campo ${estado.errores.acepta ? "data-mal" : ""}><input type="checkbox" name="acepta" data-k="acepta" ${estado.acepta ? "checked" : ""}><span>Confirmo que adquiero estos materiales para uso exclusivo en investigación y que no los destinaré a consumo ni a uso humano o veterinario.</span></label><small data-error>${estado.errores.acepta ?? ""}</small>`],
  pago: ["Último paso: tu tarjeta", () => `<div class="tarjeta">Aquí van los campos de Mercado Pago</div>`],
};
function compra() {
  const p = location.hash.slice(1);
  const i = PASOS.indexOf(p);
  const { viales, envio, total } = cuentas();
  return `<main class="partida"><aside class="noche">${cabeza(true)}<div class="elenco">${estado.lineas.map((l) => plano(l.id)).join("")}</div>
      <div class="talon-b"><p>${viales} viales y su agua de regalo</p><p class="suma">${pesos(total)}</p><p>${envio ? "Envío prioritario, $89" : "Envío incluido"}</p></div></aside>
    <section class="pregunta"><div class="avance" role="img" aria-label="Paso ${i + 1} de 5">${PASOS.map((_, j) => `<i ${j <= i ? "class=on" : ""}></i>`).join("")}</div>
      <form novalidate><h1 tabindex="-1">${PREGUNTA[p][0]}</h1>${PREGUNTA[p][1]()}
      <div class="mover">${i ? `<a href="#${PASOS[i - 1]}">Atrás</a>` : `<a href="#bag">Atrás</a>`}${p === "pago" ? `<button class="accion" type="button" data-hacer="pagar" ${estado.pagando ? "disabled" : ""}>${estado.pagando ? "Procesando" : `Pagar ${pesos(total)}`}</button>` : `<button class="accion">Siguiente</button>`}</div></form></section></main>`;
}
const listo = () => `<main class="fin">${cabeza(true)}<div><h1 tabindex="-1">Es tuyo.</h1><p>Tu pago está confirmado. Pedido NG-PRUEBA00-SIM.</p><a class="accion" href="#bag">Seguir mi pedido</a></div><div class="elenco">${estado.lineas.map((l) => plano(l.id)).join("")}</div></main>`;

empezar({ bag, listo, ...Object.fromEntries(PASOS.map((p) => [p, compra])) });
