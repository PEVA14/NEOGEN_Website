import { MARCO, PARTES, VISTAS } from "./datos.js";

const $ = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key in node && typeof value !== "string") node[key] = value;
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined));
  return node;
};
const main = document.querySelector("#principal");
const vista = (id) => VISTAS.find((v) => v.id === id);
const biblioteca = await fetch("library.json").then((r) => r.json());
const hay = new Set(biblioteca.hay);
const existe = (src) => hay.has(src);
/** El tamaño propio de una imagen: la página no se mueve mientras carga. */
const medida = (src) => {
  const [w, h] = src.includes("/masters/")
    ? [2000, 2500]
    : (biblioteca.medidas[decodeURIComponent(src.split("?")[0])] ?? []);
  return w ? { width: String(w), height: String(h) } : {};
};

/* ---- visor ---- */

const visor = document.querySelector("#visor");
let serie = [];
let en = 0;
function mostrar(i) {
  en = (i + serie.length) % serie.length;
  visor.querySelector("img").src = serie[en].src;
  visor.querySelector("img").alt = serie[en].texto;
  visor.querySelector("figcaption").textContent = serie[en].texto;
}
function abrir(lista, i) {
  serie = lista;
  mostrar(i);
  visor.showModal();
}
visor.addEventListener("click", (e) => {
  const paso = e.target.closest("[data-paso]");
  if (paso) mostrar(en + Number(paso.dataset.paso));
  else if (e.target === visor || e.target.closest("[data-cerrar]")) visor.close();
});
visor.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") mostrar(en + 1);
  if (e.key === "ArrowLeft") mostrar(en - 1);
});

/** Una imagen que se amplía. `lista` es la serie a la que pertenece. */
function foto({ src, texto, pie = texto }, lista, i) {
  return $(
    "figure",
    {},
    $(
      "button",
      {
        type: "button",
        class: "ampliar",
        "aria-label": `Ampliar: ${texto}`,
        onclick: () => abrir(lista, i),
      },
      $("img", { src, alt: texto, loading: "lazy", ...medida(src) }),
    ),
    pie ? $("figcaption", {}, pie) : null,
  );
}
const serieDe = (fotos) => {
  const lista = fotos.map((f) => ({ src: f.grande ?? f.src, texto: f.texto }));
  return fotos.map((f, i) => foto(f, lista, i));
};

/* ---- vista previa viva ---- */

const TAMANOS = { escritorio: [1440, 900], tableta: [768, 1024], movil: [390, 844] };
function previa(v) {
  const marco = $("div", { class: "previa", hidden: true });
  const url = `${MARCO[v.origen]}${v.ruta}${v.ancla ?? ""}`;
  const botones = Object.keys(TAMANOS).map((modo) =>
    $(
      "button",
      {
        type: "button",
        "aria-pressed": "false",
        onclick: (e) => {
          const igual = e.currentTarget.getAttribute("aria-pressed") === "true";
          for (const b of botones) b.setAttribute("aria-pressed", "false");
          marco.replaceChildren();
          marco.hidden = igual;
          if (igual) return;
          e.currentTarget.setAttribute("aria-pressed", "true");
          marco.dataset.modo = modo;
          const [w, h] = TAMANOS[modo];
          const cabe = marco.clientWidth - (modo === "escritorio" ? 0 : 32);
          const k = Math.min(1, cabe / w);
          const cuadro = $("iframe", {
            src: url,
            title: `${v.titulo}, ${modo}`,
            width: String(w),
            height: String(h),
          });
          cuadro.style.transform = `scale(${k})`;
          marco.append($("div", { style: `inline-size:${w * k}px;block-size:${h * k}px` }, cuadro));
        },
      },
      { escritorio: "Probar aquí, escritorio", tableta: "Tableta", movil: "Teléfono" }[modo],
    ),
  );
  return [
    $(
      "div",
      { class: "acciones" },
      $(
        "a",
        {
          class: "boton",
          "data-fuerte": true,
          href: `${v.origen}${v.ruta}${v.ancla ?? ""}`,
          target: "_blank",
          rel: "noopener",
        },
        "Abrir en grande",
      ),
      ...botones,
    ),
    marco,
  ];
}

function bloque(v, nivel = "h2") {
  const capturas = [
    {
      src: `capturas/${v.id}-1440.jpg`,
      texto: `${v.titulo}, escritorio a 1440 px`,
      pie: "Escritorio, 1440 px",
    },
    {
      src: `capturas/${v.id}-390.jpg`,
      texto: `${v.titulo}, teléfono a 390 px`,
      pie: "Teléfono, 390 px",
    },
  ];
  const otras = [];
  for (const [sufijo, pie] of [
    ["cursor", "Con el cursor encima"],
    ["768", "Tableta, 768 px"],
    ["extra-1", ""],
    ["extra-2", ""],
    ["extra-3", ""],
  ]) {
    const src = `capturas/${v.id}-${sufijo}.jpg`;
    if (existe(src))
      otras.push({ src, texto: `${v.titulo}${pie ? `, ${pie.toLowerCase()}` : ""}`, pie });
  }
  const video = existe(`videos/${v.id}.mp4`)
    ? $(
        "figure",
        { style: "margin-block-start:1.5rem" },
        $("video", {
          src: `videos/${v.id}.mp4`,
          controls: true,
          muted: true,
          loop: true,
          style: "aspect-ratio:1440/900",
          playsInline: true,
          preload: "metadata",
        }),
        $("figcaption", {}, "Grabación del navegador, tiempo real"),
      )
    : null;
  return $(
    "div",
    { style: nivel === "h3" ? "margin-block-start:3.5rem" : "" },
    $(
      "div",
      { class: "cabeza" },
      $(nivel, {}, v.titulo),
      v.elegida ? $("span", { class: "sello" }, "Elegida") : null,
      v.recomendada ? $("span", { class: "sello" }, "Recomendada") : null,
      v.sello ? $("span", { class: "sello", "data-base": true }, v.sello) : null,
    ),
    $("p", { class: "nota" }, v.nota),
    v.limite ? $("p", { class: "limite" }, `Límite: ${v.limite}`) : null,
    previa(v),
    $("div", { class: "pareja" }, serieDe(capturas)),
    otras.length ? $("div", { class: "tira" }, serieDe(otras)) : null,
    video,
  );
}

/* ---- fotografía ---- */

function hojas() {
  const m = biblioteca.manifest;
  const todas = Object.entries(m?.pictures ?? {}).filter(([, p]) => p.status);
  const listas = todas
    .filter(([, p]) => p.status === "done")
    .sort(([a], [b]) => a.localeCompare(b, "es", { numeric: true }));
  const contador = $("p", { class: "limite" });
  const hoja = $("div", { class: "hoja" });
  const pinta = (busca = "") => {
    const q = busca.trim().toLowerCase();
    const ver = listas.filter(
      ([id, p]) => !q || `${id} ${p.nameOnLabel ?? ""} ${p.strength}`.toLowerCase().includes(q),
    );
    contador.textContent = `${ver.length} de ${listas.length} fotografías terminadas`;
    hoja.replaceChildren(
      ...serieDe(
        ver.map(([id, p]) => {
          const src = `photo/candidate-v2/masters/${encodeURIComponent(id)}.png`;
          const nombre =
            { reta: "RETATRUTIDE", glow: "GLOW", "ghk-cu": "GHK-Cu" }[p.slug] ?? p.nameOnLabel;
          return {
            src: `${src}?w=360`,
            grande: `${src}?w=2000`,
            texto: `${nombre}, ${p.strength}`,
          };
        }),
      ),
    );
  };
  pinta();
  const faltan = m?.unsupported ?? [];
  return [
    $("h2", {}, "Hojas de contacto"),
    $(
      "p",
      { class: "nota" },
      "Cada presentación con etiqueta acordada, fotografiada por separado con la misma cámara, la misma luz y su propio vial. Son candidatas a producción: ninguna etiqueta se ha comparado todavía con una impresa.",
    ),
    $(
      "div",
      { class: "filtro" },
      $("input", {
        type: "search",
        placeholder: "Buscar compuesto o concentración",
        "aria-label": "Buscar",
        oninput: (e) => pinta(e.target.value),
      }),
      contador,
    ),
    hoja,
    $("h3", { style: "margin-block:3rem 0.75rem" }, `Sin fotografía nueva: ${faltan.length}`),
    $(
      "p",
      { class: "limite" },
      "No se inventó ningún envase ni ninguna etiqueta. Conservan su imagen anterior y la ficha lo aclara.",
    ),
    $(
      "div",
      { class: "tabla" },
      $(
        "table",
        {},
        $("thead", {}, $("tr", {}, $("th", {}, "Presentación"), $("th", {}, "Motivo"))),
        $(
          "tbody",
          {},
          faltan.map((f) =>
            $(
              "tr",
              {},
              $("td", {}, f.id),
              $(
                "td",
                {},
                f.reason.startsWith("Its container")
                  ? "Su envase no es el vial de 3 ml y no se ha fotografiado ni medido."
                  : "El texto de su etiqueta no está acordado.",
              ),
            ),
          ),
        ),
      ),
    ),
  ];
}

const banco = (carpeta, nombres, pies = {}) =>
  $(
    "div",
    { class: "banco" },
    serieDe(
      nombres.map((n) => {
        const src = `photo/${carpeta}/${encodeURIComponent(n)}`;
        const texto = pies[n.replace(".png", "")] ?? n.replace(".png", "");
        return { src: `${src}?w=900`, grande: `${src}?w=2600`, texto };
      }),
    ),
  );

const PIES = {
  familia: "Once compuestos, tres insignia y las áreas",
  gama: "Retatrutide, sus siete concentraciones",
  sombra: "Un vial y toda su sombra",
  piramide: "Diez viales, tapas al frente",
  repisa: "Veinticuatro compuestos en tres repisas",
  apoyado: "Apoyado en basalto",
  insignia: "RETA, GLOW y GHK-Cu, cada uno en su material",
  espejo: "Sobre acero pulido, al amanecer",
  cap: "Tapa",
  crimp: "Casquillo de aluminio",
  neck: "Cuello y tapón",
  paper: "Papel de la etiqueta",
  foot: "Base",
  seal: "Cierre",
};
const macro = (lista) =>
  Object.fromEntries(
    lista.map((n) => [n.replace(".png", ""), PIES[n.replace(/^macros-|\.png$/g, "")] ?? n]),
  );

function editorial() {
  return [
    $("h2", {}, "Biblioteca editorial"),
    $(
      "p",
      { class: "nota" },
      "Grupos, composiciones, materiales de cerca y las escenas de Explora. Las etiquetas son las del catálogo; el vial es el único envase medido.",
    ),
    biblioteca.editorial.length
      ? [
          $("h3", { style: "margin-block:2rem 1rem" }, "Grupos y composiciones"),
          banco("editorial-2026-12", biblioteca.editorial, PIES),
        ]
      : [],
    biblioteca.macros.length
      ? [
          $("h3", { style: "margin-block:2rem 1rem" }, "Materiales de cerca"),
          banco("candidate-v2/macros", biblioteca.macros, macro(biblioteca.macros)),
        ]
      : [],
    $("h3", { style: "margin-block:2rem 1rem" }, "Escenas de Explora"),
    banco("explora-2026-12", biblioteca.explora),
  ].flat();
}

/* ---- comparar ---- */

const PARES = [
  ["Fotografía del catálogo", "capturas/antes-tarjeta.jpg", "capturas/despues-tarjeta.jpg"],
  ["Tarjetas", "capturas/antes-catalogo.jpg", "capturas/despues-catalogo.jpg"],
  ["Del catálogo", "capturas/antes-linea.jpg", "capturas/despues-linea.jpg"],
  ["Etiqueta con nombre largo", "capturas/antes-etiqueta.jpg", "capturas/despues-etiqueta.jpg"],
];
function comparar() {
  const parte = [
    $("h2", {}, "Antes y después"),
    $(
      "p",
      { class: "nota" },
      "A la izquierda, el punto de partida; a la derecha, la propuesta. Abajo puedes poner dos alternativas lado a lado.",
    ),
  ];
  for (const [titulo, a, b] of PARES) {
    if (!existe(a) || !existe(b)) continue;
    parte.push(
      $("h3", { style: "margin-block:2.5rem 0.75rem" }, titulo),
      $(
        "div",
        { class: "comparar" },
        serieDe([
          { src: a, texto: `${titulo}, antes`, pie: "Antes" },
          { src: b, texto: `${titulo}, después`, pie: "Después" },
        ]),
      ),
    );
  }
  const lado = (inicial) => {
    const imagen = $("img", { alt: "", loading: "lazy" });
    const elige = $(
      "select",
      { "aria-label": "Alternativa", onchange: () => pon() },
      VISTAS.map((v) => $("option", { value: v.id, selected: v.id === inicial }, v.titulo)),
    );
    const pon = () => {
      imagen.src = `capturas/${elige.value}-1440.jpg`;
      imagen.alt = `${vista(elige.value).titulo}, escritorio`;
    };
    pon();
    return $("div", {}, elige, imagen);
  };
  parte.push(
    $("h3", { style: "margin-block:3rem 0.75rem" }, "Lado a lado"),
    $("div", { class: "comparar" }, lado("explora-b"), lado("base")),
  );
  return parte;
}

/* ---- página ---- */

const m = biblioteca.manifest;
const hechas = Object.values(m?.pictures ?? {}).filter((p) => p.status === "done").length;
main.append(
  $(
    "header",
    { id: "inicio" },
    $("h1", {}, "Lo que se hizo esta noche"),
    $(
      "p",
      { class: "entrada" },
      "Cada alternativa, viva y en capturas, con su intención y su límite. Explora ya está decidida: Cantera. Faltan la letra de NEOGEN y el movimiento del catálogo; la versión integrada lo reúne todo.",
    ),
    $(
      "p",
      { class: "limite" },
      `Lote principal: ${hechas} de 132 fotografías. ${m?.unsupported?.length ?? 0} presentaciones no se pueden fotografiar sin datos tuyos. Nada está publicado, fusionado ni aprobado.`,
    ),
  ),
);
const lista = document.querySelector("#lista");
for (const [n, titulo, que] of PARTES) {
  const id = `parte-${n}`;
  lista.append($("li", {}, $("a", { href: `#${id}` }, $("span", {}, n), titulo)));
  const seccion = $("section", { id });
  main.append(seccion);
  if (que === "@hojas") seccion.append(...hojas());
  else if (que === "@editorial") seccion.append(...editorial());
  else if (que === "@comparar") seccion.append(...comparar());
  else if (Array.isArray(que)) {
    seccion.append($("h2", {}, titulo));
    for (const v of que) seccion.append(bloque(vista(v), "h3"));
  } else seccion.append(bloque(vista(que)));
}

const enlaces = new Map([...lista.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
const mira = new IntersectionObserver(
  (vistos) => {
    for (const v of vistos) {
      if (!v.isIntersecting) continue;
      for (const a of enlaces.values()) a.removeAttribute("aria-current");
      enlaces.get(v.target.id)?.setAttribute("aria-current", "true");
    }
  },
  { rootMargin: "-20% 0px -70%" },
);
for (const s of main.querySelectorAll("section")) mira.observe(s);
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
