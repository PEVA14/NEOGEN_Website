// Writes home.html, catalogue.html and product.html from the real catalogue
// (catalogue.json is an export of src/data, 30 December 2026).  node build.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const all = JSON.parse(readFileSync(at("catalogue.json"), "utf8"));
const NAME = { reta: "Retatrutide", glow: "GLOW", "ghk-cu": "GHK-Cu", "bpc-5mg-tb-5mg": "BPC157 + TB500", "bpc-10mg-tb-10mg": "BPC157 + TB500", "ahk-cu": "AHK-Cu" };
const AREAS = [["Metabolismo", 16], ["Recuperación", 15], ["Longevidad", 13], ["Desarrollo", 16], ["Piel", 8], ["Neuro", 13], ["Hormonal", 7], ["Materiales", 3]];
const $ = (n) => "$" + n.toLocaleString("en-US");
const get = (slug) => all.find((p) => p.slug === slug);
const name = (p) => NAME[p.slug] ?? p.name;
const file = (p, v) => `${p.slug}--${v.s.replace(/ mg \+ /g, "-").replace(/ /g, "-").replace("-mg-+-", "-")}`.toLowerCase();
const pic = (p, v) => { const f = file(p, v); if (!existsSync(at(`../assets/vial/${f}.webp`))) throw new Error("no picture: " + f); return `assets/vial/${f}.webp`; };

const page = (title, here, body, script = "") => `<!doctype html>
<html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title><link rel="stylesheet" href="logo.css"><link rel="stylesheet" href="b1.css"></head><body>
<header class="nav"><div class="six">
<a class="brand" href="home.html"><i class="logo"></i><span class="sr">NEOGEN Peptides, inicio</span></a>
${[["catalogue.html", "Catálogo", "85 compuestos"], ["#", "Investigación", "101 referencias"], ["#", "Documentos", "Certificados y lotes"], ["#", "Ayuda", "Envíos y pedidos"]].map(([h, a, b]) => `<a href="${h}"${a === here ? ' aria-current="page"' : ""}>${a}<span>${b}</span></a>`).join("\n")}
<div class="tools"><a href="#">Buscar</a><a href="#">EN</a><a href="#">Bolsa 0</a></div>
<div class="menu"><button>Buscar</button><button>Menú</button></div>
</div></header>
<main>${body}</main>
<footer class="foot"><div class="six">
<div><strong>Productos</strong><a href="catalogue.html">Catálogo</a><a href="#">Áreas</a><a href="#">Materiales</a></div>
<div><strong>Investigación</strong><a href="#">Referencias</a><a href="#">Glosario</a><a href="#">Metodología</a></div>
<div><strong>Documentos</strong><a href="#">Certificados</a><a href="#">Cómo leer un certificado</a></div>
<div><strong>Ayuda</strong><a href="#">Envíos</a><a href="#">Preguntas frecuentes</a><a href="tel:+523320655447">+52 33 2065 5447</a></div>
<i class="logo"></i>
<p class="legal small">Uso exclusivo en investigación. No para uso humano ni veterinario. Las imágenes son representaciones 3D del producto.</p>
</div></footer>${script}</body></html>
`;

const card = (slug, want) => {
  const p = get(slug), v = p.v.find((x) => x.s === want) ?? p.v[0];
  const unit = v.s.split(" ").pop(), single = p.v.every((x) => /^\S+ \S+$/.test(x.s));
  const dose = single ? p.v.map((x) => (x === v ? `<b>${x.s.split(" ")[0]}</b>` : `<span>${x.s.split(" ")[0]}</span>`)).join("") + `<span>${unit}</span>` : `<b>${v.s}</b>`;
  return `<li class="card"><a href="${slug === "reta" ? "product.html" : "#"}"><span class="pic"><img src="${pic(p, v)}" alt="Vial de ${name(p)}, ${v.s}" loading="eager"></span><h3>${name(p)}</h3><p class="dose">${dose}</p><p class="price"><b>${$(v.p)}</b><span class="small">${v.s.length < 8 ? v.s + ", " : ""}1 vial</span></p></a></li>`;
};

const reta = get("reta"), mg = (v) => +v.s.split(" ")[0];
const REFS = [["2022", "Cell Metabolism", "LY3437943, a novel triple glucagon, GIP, and GLP-1 receptor agonist for glycemic control and weight loss: From discovery to clinical proof of concept", "10.1016/j.cmet.2022.07.013"], ["2023", "The New England Journal of Medicine", "Triple-Hormone-Receptor Agonist Retatrutide for Obesity: A Phase 2 Trial", "10.1056/NEJMoa2301972"], ["2023", "The Lancet", "Retatrutide, a GIP, GLP-1 and glucagon receptor agonist, for people with type 2 diabetes", "10.1016/S0140-6736(23)01053-X"]];
const papers = (n = 3) => `<ol>${REFS.slice(0, n).map(([y, j, t, d]) => `<li><b>${y}</b><span class="where small">${j}</span><p lang="en">${t}</p><a class="doi small" href="https://doi.org/${d}">DOI ${d}</a></li>`).join("")}</ol>`;

/* ---- home ---- */
writeFileSync(at("../home.html"), page("NEOGEN, B1 Swiss Scientific", "", `
<section class="poster cobalt"><div class="six"><div class="say">
<h1>Compuestos de investigación</h1>
<div class="low"><p>85 compuestos en 147 presentaciones, con su precio y sus fuentes. Envío incluido a todo México.</p><div><a class="btn white" href="catalogue.html">Ver el catálogo</a><a class="btn line" href="#">Documentos</a></div></div>
</div><figure class="pic"><img class="hero" src="${pic(reta, reta.v[6])}" alt="Vial de Retatrutide, 60 mg"></figure></div></section>
<ul class="six facts">${[["Precio por vial", "IVA incluido"], ["Envío incluido", "Sin mínimo de compra"], ["1 a 7 días hábiles", "Entrega estimada, según zona"], ["Agua de 3 ml", "Bacteriostática, con cada vial"], ["Certificados", "Bajo solicitud, tras la compra"], ["Solo investigación", "No para uso humano"]].map(([a, b]) => `<li><strong>${a}</strong><span class="small">${b}</span></li>`).join("")}</ul>
<section class="series"><div class="six"><h2>Retatrutide</h2><p class="note">Siete presentaciones. La cifra es el contenido de un vial, y es la misma en la etiqueta, en la foto y en el precio.</p></div>
<ul class="run">${reta.v.map((v) => `<li><a href="product.html"><span class="pic"><img src="${pic(reta, v)}" alt="Vial de Retatrutide, ${v.s}"></span><span class="n"><b>${mg(v)}<small>mg</small></b><span class="p">${$(v.p)}</span></span></a></li>`).join("")}</ul></section>
<section class="areas"><div class="six"><div class="list"><h2>Áreas de investigación</h2><ul>${AREAS.map(([a, n]) => `<li><a href="catalogue.html">${a}<span>${n}</span></a></li>`).join("")}</ul></div><div class="pic"><img src="assets/photo/closure.webp" alt="Cierre del vial: tapa azul, casquillo de aluminio y tapón"></div></div></section>
<section class="shelf"><div class="six"><h2 class="h2">Productos destacados</h2><a class="more" href="catalogue.html">Los 85 compuestos</a></div>
<ul class="six cards">${card("tirzepatide", "10 mg")}${card("semaglutide", "10 mg")}${card("bpc157", "10 mg")}${card("ghk-cu", "50 mg")}${card("glow", "70 mg")}${card("mots-c", "10 mg")}</ul></section>
<section class="six label"><div class="pic"><img src="assets/photo/physical.webp" alt="Vial de Retatrutide, 60 mg, sobre piedra clara"></div><div class="txt"><h2 class="h2">Lo que dice la etiqueta</h2><ul>
<li style="top:var(--l1);--reach:-296px"><div><strong>Compuesto</strong><p>El mismo nombre que en el catálogo y en la bolsa.</p></div></li>
<li style="top:var(--l2);--reach:-370px"><div><strong>Contenido</strong><p>Los miligramos de este vial, nunca un rango.</p></div></li>
<li style="top:var(--l3);--reach:-288px"><div><strong>Uso</strong><p>Solo para investigación y análisis de laboratorio.</p></div></li></ul></div></section>
<section class="six papers"><h2 class="h2">Cada afirmación lleva su fuente</h2>${papers()}</section>`));

/* ---- catalogue ---- */
const shown = [["semaglutide", "10 mg"], ["tirzepatide", "10 mg"], ["reta", "10 mg"], ["cagrilintide", "10 mg"], ["survodutide"], ["mazdutide", "10 mg"], ["bpc157", "10 mg"], ["tb500", "10 mg"], ["bpc-5mg-tb-5mg"], ["bpc-10mg-tb-10mg"], ["glow"], ["klow"], ["ghk-cu", "50 mg"], ["ahk-cu", "50 mg"], ["ipamorelin", "10 mg"], ["sermorelin", "10 mg"], ["tesamorelin", "10 mg"], ["epithalon", "10 mg"], ["nad", "500 mg"], ["mots-c", "10 mg"]];
const byName = [...all].sort((a, b) => name(a).localeCompare(name(b), "es", { numeric: true }));
writeFileSync(at("../catalogue.html"), page("Catálogo, B1 Swiss Scientific", "Catálogo", `
<div class="six cat"><aside class="rail"><label for="q">Buscar compuesto</label><input id="q" placeholder="Nombre"><h2>Área</h2><ul><li><button aria-pressed="true">Todas <span>85</span></button></li>${AREAS.map(([a, n]) => `<li><button aria-pressed="false">${a} <span>${n}</span></button></li>`).join("")}</ul></aside>
<div class="head"><h1>Catálogo</h1><p class="small">85 compuestos, 147 presentaciones. Precio por vial, IVA y envío incluidos.</p><div class="view" role="group" aria-label="Vista"><button data-v="cards" aria-pressed="true">Fotografías</button><button data-v="index" aria-pressed="false">Índice</button></div></div>
<ul class="cards">${shown.map((a) => card(...a)).join("")}</ul>
<ul class="index" hidden>${byName.map((p) => `<li><a href="#">${name(p)}</a><div>${p.v.map((v) => `<span>${v.s}</span><span>${v.p ? $(v.p) : "Sin precio"}</span>`).join("")}</div></li>`).join("")}</ul>
<div class="end"><span>20 de 85 compuestos</span><a class="more" href="#">Mostrar más</a></div></div>`, `
<script>
const $=(s)=>document.querySelector(s);
const view=(v)=>{for(const b of document.querySelectorAll("[data-v]"))b.setAttribute("aria-pressed",b.dataset.v===v);$(".cards").hidden=v!=="cards";$(".index").hidden=v!=="index";$(".end").hidden=v!=="cards"};
document.querySelectorAll("[data-v]").forEach((b)=>b.onclick=()=>view(b.dataset.v));if(location.hash==="#indice")view("index");
$("#q").oninput=(e)=>{const q=e.target.value.toLowerCase();document.querySelectorAll(".card,.index li").forEach((c)=>c.hidden=!c.textContent.toLowerCase().includes(q))};
</script>`));

/* ---- product ---- */
const pick = 6, sel = reta.v[pick];
writeFileSync(at("../product.html"), page("Retatrutide, B1 Swiss Scientific", "Catálogo", `
<section class="cobalt"><div class="six title"><nav aria-label="Ruta"><a href="catalogue.html">Catálogo</a> / <a href="#">Metabolismo</a></nav><h1>Retatrutide</h1></div></section>
<section class="six pdp"><div class="shot"><div class="pic"><img id="im" src="${pic(reta, sel)}" alt="Vial de Retatrutide, ${sel.s}"></div><p class="small">Representación 3D. 1 vial, <span id="cap">${sel.s}</span>.</p></div>
<div class="buy"><fieldset class="pick"><legend>Contenido del vial, en miligramos</legend><div>${reta.v.map((v, i) => `<label><input class="sr" type="radio" name="mg" value="${i}"${i === pick ? " checked" : ""}><b>${mg(v)}</b><span>$${Math.round(v.p / mg(v))}/mg</span></label>`).join("")}</div></fieldset>
<div class="pay" aria-live="polite"><p class="sum" id="sum">${$(sel.p)}</p><p class="small"><span id="now">${sel.s}</span>, 1 vial<br>IVA y envío incluidos</p></div>
<button class="off" disabled>Compra no disponible todavía</button><p class="small" style="margin-top:8px">La compra se activará al concluir la revisión regulatoria.</p>
<div class="know"><div><strong>Incluye</strong><p>1 vial y agua bacteriostática de 3 ml, sin costo.</p></div><div><strong>Entrega estimada</strong><p>1 día hábil en Guadalajara y Durango. Hasta 7 en el resto de México.</p></div><div><strong>Certificado</strong><p>Ninguno publicado aún. Bajo solicitud, tras la compra.</p></div></div></div></section>
<section class="six plates"><figure><div class="pic"><img src="assets/photo/physical.webp" alt="Vial de Retatrutide, 60 mg, tres cuartos"></div><figcaption class="small">Retatrutide, 60 mg.</figcaption></figure><figure><div class="pic"><img src="assets/photo/box.webp" style="object-position:50% 44%" alt="Viales de Retatrutide de 10, 30 y 60 mg junto a la caja NEOGEN"></div><figcaption class="small">Presentaciones de 10, 30 y 60 mg, y la caja NEOGEN.</figcaption></figure></section>
<section class="six study"><h2 class="h2">Qué describe la literatura</h2><div class="lead"><p>Retatrutide (LY3437943) es un péptido agonista de tres receptores: el de glucagón, el del polipéptido insulinotrópico dependiente de glucosa (GIP) y el del péptido similar al glucagón tipo 1 (GLP-1).<sup>1</sup></p><p>Eventos adversos reportados: principalmente gastrointestinales (náusea, diarrea, vómito, estreñimiento) y en su mayoría leves a moderados. El ensayo de obesidad también registró un aumento del ritmo cardiaco que alcanzó su máximo a las 24 semanas y después disminuyó.<sup>2, 3</sup></p></div></section>
<section class="six papers" style="padding-top:56px"><h2 class="sr">Referencias</h2>${papers()}</section>
<section class="shelf"><div class="six"><h2 class="h2">También en Metabolismo</h2><a class="more" href="catalogue.html">Los 16 compuestos</a></div><ul class="six cards">${card("tirzepatide", "10 mg")}${card("semaglutide", "10 mg")}${card("cagrilintide", "10 mg")}${card("survodutide")}${card("mazdutide", "10 mg")}${card("aod9604", "10 mg")}</ul></section>`, `
<script>
const V=${JSON.stringify(reta.v.map((v) => [v.s, $(v.p), pic(reta, v)]))};V.forEach((v)=>{new Image().src=v[2]});
document.querySelectorAll("[name=mg]").forEach((r)=>r.onchange=()=>{const [s,p,f]=V[r.value];im.src=f;im.alt="Vial de Retatrutide, "+s;cap.textContent=now.textContent=s;sum.textContent=p});
</script>`));

// A mask cannot load from file://, so the logo travels inside the stylesheet.
writeFileSync(at("../logo.css"), `.logo{--logo:url(data:image/png;base64,${readFileSync(at("../assets/logo.png")).toString("base64")})}`);
