/* Prototype chrome and cards. Names, strengths and prices copied from src/data on 2026-12-30. */
const P = {
  reta: { n: "Retatrutide", a: "Metabolismo", s: { 5: 1249, 10: 1749, 15: 2199, 20: 2549, 30: 3399, 40: 4299, 60: 5499 } },
  tirzepatide: { n: "Tirzepatide", a: "Metabolismo", s: { 5: 799, 10: 1149, 15: 1349, 20: 1549, 30: 1949, 40: 2399, 60: 3249 } },
  semaglutide: { n: "Semaglutide", a: "Metabolismo", s: { 5: 799, 10: 1149, 20: 1549, 30: 1949 } },
  cagrilintide: { n: "Cagrilintide", a: "Metabolismo", s: { 5: 1699, 10: 2649, 20: 3649 } },
  bpc157: { n: "BPC157", a: "Recuperación", s: { 5: 899, 10: 1349 } },
  tb500: { n: "TB500", a: "Recuperación", s: { 5: 1199, 10: 1399 } },
  "bpc-5mg-tb-5mg": { n: "BPC + TB", a: "Recuperación", s: { "5+5": 1949 }, f: "5-5" },
  "ghk-cu": { n: "GHK-Cu", a: "Piel", s: { 50: 749, 100: 1149 } },
  glow: { n: "GLOW", a: "Piel", s: { 70: 3049 } },
  nad: { n: "NAD+", a: "Longevidad", s: { 500: 1699, 1000: 2649 } },
  "mots-c": { n: "MOTS-c", a: "Longevidad", s: { 10: 1199, 20: 1999, 40: 3099 } },
  epithalon: { n: "Epithalon", a: "Longevidad", s: { 10: 899, 50: 3549 } },
  tesamorelin: { n: "Tesamorelin", a: "Metabolismo", s: { 5: 1399, 10: 2349, 20: 4349 } },
  ipamorelin: { n: "Ipamorelin", a: "Desarrollo", s: { 5: 899, 10: 1449 } },
  selank: { n: "Selank", a: "Neuro", s: { 5: 849, 10: 1249 } },
  semax: { n: "Semax", a: "Neuro", s: { 5: 799, 10: 1249 } },
};
const $$ = (n) => "$" + n.toLocaleString("en-US");
const pic = (id, mg, kind = "cut") => `assets/${kind}-${id}--${P[id].f ?? mg}-mg.webp`;
const lens = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5"/></svg>`;
const search = (t) => `<label class="search"><input type="search" aria-label="${t}" placeholder="${t}">${lens}</label>`;

function card([id, mg]) {
  const p = P[id], ks = Object.keys(p.s);
  return `<a class="card" href="product.html?p=${id}"><div class="plate"><span class="str w${String(mg).length > 2 ? " long" : ""}">${mg}<small>mg</small></span><img src="${pic(id, mg)}" alt="Vial de ${p.n}, ${mg} mg" loading="lazy"></div>
  <div class="txt"><div class="l1 w"><span>${p.n}</span><span class="p">${$$(p.s[mg])}</span></div><div class="l2"><span>${p.a}</span><span>${mg} mg, 1 vial</span></div>
  <div class="lad" aria-label="Presentaciones en mg">${ks.map((k) => (k == mg ? `<b>${k}</b>` : `<span>${k}</span>`)).join("")}<span>mg</span></div></div></a>`;
}
function chrome(current) {
  document.querySelector("[data-head]").innerHTML = `<div class="band"><span>Uso exclusivo en investigación y análisis de laboratorio</span><span>Envío incluido a todo México</span></div>
  <div class="head wrap"><a href="home.html" class="logo mask"><span class="sr">NEOGEN Peptides</span></a>
  <nav aria-label="Principal">${["Catálogo", "Áreas", "Investigación", "Documentación", "Ayuda"].map((t, i) => `<a href="${i ? "#" : "catalog.html"}"${t === current ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
  <form onsubmit="return false">${search("Buscar compuesto")}</form><div class="tools"><a class="lang" href="#">EN</a><a href="#">Bolsa 0</a><a class="menu" href="#">Menú</a></div></div>`;
  const col = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => `<li><a href="#">${x}</a></li>`).join("")}</ul></div>`;
  document.querySelector("[data-foot]").innerHTML = `<div class="foot dark"><div class="wrap cols"><div><p class="tag w">Compuestos de investigación. Construidos sobre evidencia.</p><a class="tel" href="tel:+523320655447">+52 33 2065 5447</a></div>
  ${col("Productos", ["Todos los compuestos", "Áreas", "Aguas y materiales"])}${col("Investigación", ["Compuestos", "Líneas de investigación", "Glosario", "Guías breves"])}${col("Ayuda", ["Preguntas frecuentes", "Envíos", "Cómo se documenta la calidad"])}</div>
  <div class="word mask"></div><div class="end wrap"><span>Uso exclusivo en investigación. No para uso humano ni veterinario.</span><span>NEOGEN Peptides, México</span></div></div>`;
}
const shelf = (el, list) => (el.innerHTML = list.map(card).join(""));
