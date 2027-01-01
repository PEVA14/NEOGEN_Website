/**
 * What both directions share: an invented bag, its arithmetic and the steps.
 * Each direction brings only its views (`vistas`) and its stylesheet.
 * Nothing here is connected to anything: no order, no payment, no message.
 */
const PRODUCTOS = {
  reta: { nombre: "Retatrutide Research", dosis: "10 mg", precio: 1749, img: "reta/front-v3-reta-10mg.webp", mundo: "reta" },
  glow: { nombre: "GLOW Peptide Series", dosis: "70 mg", precio: 3049, img: "glow/front-v3-glow-70mg.webp", mundo: "glow" },
  ghk: { nombre: "Copper Peptide GHK-Cu", dosis: "50 mg", precio: 749, img: "ghk-cu/front-v3-ghk-cu-50mg.webp", mundo: "ghk" },
  bpc: { nombre: "BPC157", dosis: "10 mg", precio: 1349, img: "bpc157/front-v3-bpc157-10mg.webp" },
  sema: { nombre: "Semaglutide", dosis: "5 mg", precio: 799, img: "semaglutide/front-v3-semaglutide-5mg.webp" },
};
const AGUA = "/public/images/products/bac-water/front-v1-bac-water-3ml.webp";
const foto = (id) => `/public/images/products/${PRODUCTOS[id].img}`;
const pesos = (n) => `$${n.toLocaleString("en-US")}`;
const params = new URLSearchParams(location.search);

const estado = {
  lineas: (params.get("bolsa") ?? "reta:1,bpc:2,glow:1")
    .split(",")
    .filter(Boolean)
    .map((t) => ({ id: t.split(":")[0], n: Number(t.split(":")[1] || 1) })),
  datos: params.has("lleno")
    ? { correo: "ana.prueba@example.com", nombre: "Ana Prueba López", telefono: "33 0000 0000", recibe: "Ana Prueba López", calle: "Calle de Ejemplo", ext: "123", int: "4B", cp: "44100", colonia: "Colonia de Prueba", ciudad: "Guadalajara", estadoMx: "Jalisco" }
    : {},
  errores: {},
  envio: "estandar",
  acepta: false,
  pagando: false,
};
const PASOS = ["contacto", "direccion", "entrega", "revision", "pago"];
const REQUERIDOS = {
  contacto: ["correo", "nombre", "telefono"],
  direccion: ["recibe", "calle", "ext", "cp", "colonia", "ciudad", "estadoMx"],
};
const MENSAJES = {
  correo: "Escribe un correo completo, por ejemplo nombre@correo.com.",
  telefono: "Escribe los 10 dígitos de tu teléfono.",
  cp: "El código postal tiene 5 dígitos.",
};
const valido = (campo, v = "") =>
  campo === "correo"
    ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)
    : campo === "telefono"
      ? v.replace(/\D/g, "").length === 10
      : campo === "cp"
        ? /^\d{5}$/.test(v)
        : v.trim() !== "";

const cuentas = () => {
  const viales = estado.lineas.reduce((s, l) => s + l.n, 0);
  const sub = estado.lineas.reduce((s, l) => s + l.n * PRODUCTOS[l.id].precio, 0);
  const envio = estado.envio === "prioritario" ? 89 : 0;
  return { viales, sub, envio, total: sub + envio };
};
const ir = (donde) => (location.hash = donde);
const paso = () => location.hash.slice(1) || "bag";

let vistas;
function pintar({ nuevo = false } = {}) {
  const activo = document.activeElement?.dataset?.k;
  const raiz = document.getElementById("app");
  raiz.dataset.paso = paso();
  raiz.innerHTML = (vistas[paso()] ?? vistas.bag)();
  if (nuevo) {
    scrollTo({ top: 0, behavior: "instant" });
    raiz.querySelector("h1")?.focus({ preventScroll: true });
  } else if (activo) raiz.querySelector(`[data-k="${activo}"]`)?.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-hacer]");
  if (!b) return;
  const { hacer, id } = b.dataset;
  const linea = estado.lineas.find((l) => l.id === id);
  if (hacer === "mas") linea.n = Math.min(99, linea.n + 1);
  if (hacer === "menos") linea.n = Math.max(1, linea.n - 1);
  if (hacer === "quitar") estado.lineas = estado.lineas.filter((l) => l.id !== id);
  if (hacer === "rellenar") estado.lineas = [{ id: "bpc", n: 1 }];
  if (hacer === "pagar") {
    estado.pagando = true;
    pintar();
    return void setTimeout(() => {
      estado.pagando = false;
      ir("listo");
    }, 1800);
  }
  pintar();
});
document.addEventListener("input", (e) => {
  const { name, value, type, checked } = e.target;
  if (name === "envio") {
    estado.envio = value;
    return pintar();
  }
  if (name === "acepta") {
    estado.acepta = checked;
    delete estado.errores.acepta;
    return pintar();
  }
  if (type === "checkbox" || !name) return;
  estado.datos[name] = value;
  /* An error is taken back the moment it is corrected, never raised while typing. */
  if (estado.errores[name] && valido(name, value)) {
    delete estado.errores[name];
    const caja = e.target.closest("[data-campo]");
    caja.removeAttribute("data-mal");
    caja.querySelector("[data-error]").textContent = "";
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const p = paso();
  estado.errores = {};
  for (const c of REQUERIDOS[p] ?? [])
    if (!valido(c, estado.datos[c])) estado.errores[c] = MENSAJES[c] ?? "Falta este dato.";
  if (p === "revision" && !estado.acepta)
    estado.errores.acepta = "Marca la declaración para continuar.";
  if (Object.keys(estado.errores).length) {
    pintar();
    return document.querySelector("[data-mal] input, [data-mal] select")?.focus();
  }
  ir(PASOS[PASOS.indexOf(p) + 1] ?? "listo");
});
addEventListener("hashchange", () => pintar({ nuevo: true }));

export { AGUA, PASOS, PRODUCTOS, cuentas, estado, foto, pesos };
export function empezar(v) {
  vistas = v;
  pintar();
}
