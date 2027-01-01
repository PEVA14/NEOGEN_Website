import { AGUA, PASOS, PRODUCTOS, cuentas, empezar, estado, foto, pesos } from "../motor.js";

const d = estado.datos;
const vial = (src, clase = "") =>
  `<span class="vial ${clase}" style="--img:url('${src}')"><i class="sombra"></i><img src="${src}" alt=""></span>`;
/** As many vials as were bought, up to three standing side by side. */
const grupo = (src, n) => `<span class="grupo" data-n="${Math.min(n, 3)}">${Array.from({ length: Math.min(n, 3) }, () => vial(src)).join("")}</span>`;

const cabeza = (compra) => `
  <header class="barra"><a href="#bag" class="marca">NEOGEN</a>${
    compra ? `<a href="#bag" class="volver">Volver a la bag</a>` : `<nav><span>Productos</span><span>Investigación</span><span>Péptidos</span></nav><span class="indice">Bag <b>${cuentas().viales}</b></span>`
  }</header>`;

function bag() {
  const { viales, total } = cuentas();
  if (!estado.lineas.length)
    return `${cabeza()}<main class="bag"><div class="repisa vacia"><div class="sobre"><h1 tabindex="-1">Tu bag está vacía</h1><p>Aquí verás tus productos tal como salen.</p><button class="accion" data-hacer="rellenar">Ver productos</button></div></div></main>`;
  return `${cabeza()}
  <main class="bag">
    <div class="titulo"><h1 tabindex="-1">Tu bag</h1><p>${viales} ${viales === 1 ? "vial" : "viales"}</p></div>
    <div class="dos">
      <ul class="repisa bahias" style="--n:${estado.lineas.length + 1}">
        ${estado.lineas
          .map(({ id, n }) => {
            const p = PRODUCTOS[id];
            return `<li class="bahia"><div class="escena">${grupo(foto(id), n)}</div>
            <div class="ficha"><h2>${p.nombre}</h2><p>${p.dosis} · 1 vial</p>
              <p class="precio">${pesos(p.precio * n)}${n > 1 ? `<small>${pesos(p.precio)} cada uno</small>` : ""}</p>
              <div class="control"><button data-hacer="menos" data-id="${id}" data-k="menos-${id}" ${n === 1 ? "disabled" : ""} aria-label="Quitar uno">−</button><output>${n}</output><button data-hacer="mas" data-id="${id}" data-k="mas-${id}" aria-label="Añadir uno">+</button></div>
              <button class="quitar" data-hacer="quitar" data-id="${id}">Quitar</button></div></li>`;
          })
          .join("")}
        <li class="bahia regalo"><div class="escena">${grupo(AGUA, viales)}</div>
          <div class="ficha"><h2>Agua bacteriostática</h2><p>3 ml</p><p class="precio">Gratis<small>${viales} de regalo, una por vial</small></p></div></li>
      </ul>
      <aside class="cuenta"><h2>Resumen</h2>
        <dl><div><dt>Productos</dt><dd>${pesos(total)}</dd></div><div><dt>Agua de regalo</dt><dd>Gratis</dd></div><div><dt>Envío a todo México</dt><dd>Incluido</dd></div><div class="total"><dt>Total</dt><dd>${pesos(total)}</dd></div></dl>
        <a class="accion" href="#contacto">Continuar al pago</a>
        <p class="nota">Precios en MXN con IVA incluido.</p></aside>
    </div>
  </main>
  <div class="pie-fijo"><span>Total<b>${pesos(total)}</b></span><a class="accion" href="#contacto">Continuar al pago</a></div>`;
}

const campo = (n, etiqueta, { ayuda = "", opcional, ...a } = {}) => {
  const mal = estado.errores[n];
  const attrs = Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(" ");
  return `<label class="campo ${a.clase ?? ""}" data-campo ${mal ? "data-mal" : ""}><span>${etiqueta}${opcional ? " <em>opcional</em>" : ""}</span>
    <input name="${n}" value="${d[n] ?? ""}" ${attrs} ${mal ? "aria-invalid=true" : ""}><small data-error>${mal ?? ""}</small>${ayuda && !mal ? `<small>${ayuda}</small>` : ""}</label>`;
};
const TITULO = { contacto: "Contacto", direccion: "Dirección", entrega: "Entrega", revision: "Revisión", pago: "Pago" };
const HECHO = {
  contacto: () => `${d.nombre}<br>${d.correo}<br>${d.telefono}`,
  direccion: () => `${d.calle} ${d.ext}${d.int ? ` int. ${d.int}` : ""}, ${d.colonia}<br>${d.cp} ${d.ciudad}, ${d.estadoMx}`,
  entrega: () => (estado.envio === "prioritario" ? "Envío prioritario, 1 día. $89" : "Envío estándar, 4 días. Incluido"),
  revision: () => "Pedido confirmado",
};
const CUERPO = {
  contacto: () => `<p class="guia">Para enviarte el comprobante y coordinar la entrega. No necesitas crear una cuenta.</p>
    ${campo("correo", "Correo electrónico", { type: "email", autocomplete: "email", inputmode: "email" })}
    ${campo("nombre", "Nombre completo", { autocomplete: "name" })}
    ${campo("telefono", "Teléfono", { type: "tel", autocomplete: "tel-national", inputmode: "tel", ayuda: "10 dígitos. La paquetería puede necesitar llamarte." })}
    <button class="accion">Continuar a dirección</button>`,
  direccion: () => `${campo("recibe", "Quién recibe", { autocomplete: "shipping name" })}
    <div class="fila calle">${campo("calle", "Calle", { autocomplete: "shipping address-line1" })}${campo("ext", "Núm. exterior")}${campo("int", "Núm. interior", { opcional: 1 })}</div>
    <div class="fila cp">${campo("cp", "Código postal", { inputmode: "numeric", maxlength: 5, autocomplete: "shipping postal-code" })}${campo("colonia", "Colonia")}</div>
    <div class="fila">${campo("ciudad", "Ciudad o municipio", { autocomplete: "shipping address-level2" })}${campo("estadoMx", "Estado", { autocomplete: "shipping address-level1" })}</div>
    <button class="accion">Continuar a entrega</button>`,
  entrega: () => `<div class="opciones">${[
      ["estandar", "Envío estándar", "4 días", "Incluido"],
      ["prioritario", "Envío prioritario", "1 día", "+ $89"],
    ]
      .map(([v, t, e, p]) => `<label class="opcion"><input type="radio" name="envio" value="${v}" data-k="${v}" ${estado.envio === v ? "checked" : ""}><span><b>${t}</b>${e}, según la paquetería</span><strong>${p}</strong></label>`)
      .join("")}</div><button class="accion">Continuar a revisión</button>`,
  revision: () => `<p class="guia">Revisa tu pedido y tus datos. Después pasas al pago.</p>
    <label class="declara" data-campo ${estado.errores.acepta ? "data-mal" : ""}><input type="checkbox" name="acepta" data-k="acepta" ${estado.acepta ? "checked" : ""}><span>Confirmo que adquiero estos materiales para uso exclusivo en investigación y que no los destinaré a consumo ni a uso humano o veterinario.</span></label><small class="error">${estado.errores.acepta ?? ""}</small>
    <button class="accion">Continuar al pago de ${pesos(cuentas().total)}</button>`,
  pago: () => `<p class="guia">Los campos de la tarjeta son de Mercado Pago. NEOGEN no recibe ni guarda tu número.</p><div class="tarjeta"><p>Aquí van los campos de Mercado Pago</p></div>
    <button class="accion" type="button" data-hacer="pagar" ${estado.pagando ? "disabled" : ""}>${estado.pagando ? "Procesando tu pago" : `Pagar ${pesos(cuentas().total)}`}</button>`,
};
const resumen = () => {
  const { viales, sub, envio, total } = cuentas();
  return `<div class="repisa mini">${estado.lineas.map((l) => grupo(foto(l.id), l.n)).join("")}${grupo(AGUA, 1)}</div>
    <ul class="renglones">${estado.lineas.map(({ id, n }) => `<li><span><b>${PRODUCTOS[id].nombre}</b>${PRODUCTOS[id].dosis} · ${n} ${n === 1 ? "vial" : "viales"}</span><span>${pesos(PRODUCTOS[id].precio * n)}</span></li>`).join("")}<li><span><b>Agua bacteriostática</b>3 ml · ${viales} de regalo</span><span>Gratis</span></li></ul>
    <dl><div><dt>Productos</dt><dd>${pesos(sub)}</dd></div><div><dt>Envío</dt><dd>${envio ? pesos(envio) : "Incluido"}</dd></div><div class="total"><dt>Total</dt><dd>${pesos(total)}</dd></div></dl>`;
};
function compra() {
  const p = location.hash.slice(1);
  const i = PASOS.indexOf(p);
  return `${cabeza(true)}<main class="compra">
    <details class="resumen-movil"><summary><span>Tu pedido, ${cuentas().viales} viales</span><b>${pesos(cuentas().total)}</b></summary>${resumen()}</details>
    <ol class="pasos">${PASOS.map((q, j) =>
      j < i
        ? `<li class="hecho"><h2>${TITULO[q]}</h2><p>${HECHO[q]()}</p>${q === "revision" ? "" : `<a href="#${q}">Editar</a>`}</li>`
        : j === i
          ? `<li class="aqui" aria-current="step"><h1 tabindex="-1">${TITULO[q]}</h1><form novalidate>${CUERPO[q]()}</form></li>`
          : `<li class="falta"><h2>${TITULO[q]}</h2></li>`,
    ).join("")}</ol>
    <aside class="lado">${resumen()}</aside></main>`;
}
const listo = () => `${cabeza(true)}<main class="listo"><div class="repisa final">${estado.lineas.map((l) => grupo(foto(l.id), l.n)).join("")}${grupo(AGUA, 1)}</div>
  <div class="cierre"><h1 tabindex="-1">Gracias, ${(d.nombre ?? "Ana").split(" ")[0]}. Tu pago está confirmado.</h1><p>Preparamos tu pedido. Cuando salga, aquí verás la paquetería y el número de rastreo.</p>
  <p class="ref">Pedido <b>NG-PRUEBA00-SIM</b></p><a class="accion" href="#bag">Seguir mi pedido</a></div></main>`;

empezar({ bag, listo, ...Object.fromEntries(PASOS.map((p) => [p, compra])) });
