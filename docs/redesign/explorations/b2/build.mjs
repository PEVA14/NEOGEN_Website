/* Writes home.html, catalogue.html and product.html from data.json (a snapshot of the repo's catalogue and prices). */
import fs from "node:fs";
process.chdir(new URL(".", import.meta.url).pathname);
const D = JSON.parse(fs.readFileSync("data.json"));
const LOGO = "../../../../public/branding/neogen-logo.png";
const SHORT = { reta: "Retatrutide", glow: "GLOW", "ghk-cu": "GHK-Cu", "bpc-5mg-tb-5mg": "BPC + TB" };
const by = Object.fromEntries(D.products.map((p) => [p.slug, { ...p, name: SHORT[p.slug] ?? p.name, full: p.name }]));
const AREA = {
  metabolic: ["Metabolismo", "Compuestos estudiados en el contexto de la regulación metabólica."],
  recovery: ["Recuperación", "Compuestos estudiados en el contexto de la reparación tisular."],
  longevity: ["Longevidad", "Compuestos estudiados en el contexto del envejecimiento celular."],
  growth: ["Desarrollo", "Compuestos estudiados en el contexto de las vías de crecimiento."],
  skin: ["Piel", "Compuestos estudiados en el contexto de la matriz dérmica y el pigmento."],
  neuro: ["Neuro", "Compuestos estudiados en el contexto de la función cognitiva y el sueño."],
  hormonal: ["Hormonal", "Compuestos estudiados en el contexto de la regulación hormonal."],
  materials: ["Materiales", "Disolventes y consumibles para preparación y manejo en laboratorio."],
};
const $ = (n) => "$" + n.toLocaleString("en-US");
const str = (s) => s.kind === "solid" ? `${s.mg} mg` : s.kind === "solution" ? `${s.mg} mg / ${s.ml} ml` : s.kind === "volume" ? `${s.ml} ml` : s.kind === "iu" ? `${s.iu} IU` : s.componentsMg.join(" + ") + " mg";
const V = (id) => { for (const p of Object.values(by)) for (const v of p.variants) if (v.id === id) return { p, v }; throw id; };
/* variant id -> [picture, the owner's effect tags for the card] */
const PIC = {
  "reta-60mg": ["reta-60", "Apetito, peso, glucosa"], "tirzepatide-40mg": ["tirzepatide-40", "Apetito, peso, glucosa"], "tirzepatide-10mg": ["tirzepatide-10", "Apetito, peso, glucosa"],
  "semaglutide-10mg": ["semaglutide-10", "Apetito, peso, glucosa"], "glow-70mg": ["glow-70", "Piel, recuperación"], "ghk-cu-50mg": ["ghk-cu-50", "Piel, cabello"],
  "bpc-5mg-tb-5mg-5-5mg": ["bpc-tb-5", "Recuperación, tejidos"], "bpc157-5mg": ["bpc157", "Recuperación, tejidos"], "tb500-5mg": ["tb500", "Recuperación, tejidos"],
  "selank-5mg": ["selank", "Estrés, cognición"], "epithalon-10mg": ["epithalon", "Longevidad"],
};
const range = (p) => p.variants.length === 1 ? "1 presentación" : `${p.variants.length} presentaciones, ${`${str(p.variants[0].s).replace(" mg", "")} a ${str(p.variants.at(-1).s)}`.replaceAll(" ", "&nbsp;")}`;
const card = (id) => { const { p, v } = V(id), [img, fx] = PIC[id]; const href = p.slug === "reta" ? "product.html" : "#";
  return `<a class="card" href="${href}"><span class="pic"><img src="img/vial-${img}.webp" alt="Vial de ${p.name}, ${str(v.s)}. Render 3D."></span><span class="txt"><span class="n">${p.name}</span><span class="fx">${fx}</span><span class="pr num"><span>${str(v.s)}, 1 vial</span><b>${$(v.price)}</b></span><span class="more">${range(p)}</span></span></a>`; };
const line = (slug) => { const p = by[slug], v = p.variants[0]; return `<li><a href="#"><b>${p.name}</b><span class="p num">${v.price ? $(v.price) : "Sin precio"}</span><span class="q num">${str(v.s)}, 1 vial${p.variants.length > 1 ? `, y ${p.variants.length - 1} más` : ""}</span></a></li>`; };

const head = (t) => `<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hedvig+Letters+Serif:opsz@12..24&family=Instrument+Sans:wght@400;500;600&display=swap"><link rel="stylesheet" href="b2.css"></head><body>`;
const NAV = ["Productos", "Investigación", "Calidad y documentos", "Ayuda"];
const cur = (b) => (b ? ' aria-current="page"' : "");
const areas = (on, all) => (all ? `<a href="catalogue.html"${cur(on === "all")}>Todos <span>85</span></a>` : "") + D.areas.map((a) => `<a href="catalogue.html#${a.id}"${cur(on === a.id)}>${AREA[a.id][0]} <span>${a.slugs.length}</span></a>`).join("");
const top = `<header class="topbar"><a href="home.html" style="padding-left:0"><img src="${LOGO}" alt="NEOGEN Peptides"></a><nav aria-label="Principal"><a href="#">Buscar</a><a href="#">Bolsa (0)</a><a href="#">Menú</a></nav></header>`;
const rail = (page, on) => `<header class="rail"><a href="home.html"><img class="logo" src="${LOGO}" alt="NEOGEN Peptides"></a>
<nav class="nav" aria-label="Principal">${NAV.map((n, i) => `<a href="${i ? "#" : "catalogue.html"}"${cur(!i && page === "cat")}>${n}</a>`).join("")}</nav>
<nav class="cols" aria-label="Colecciones"><h2>Colecciones</h2>${areas(on, page === "cat")}</nav>
<div class="tools"><a href="#">Buscar</a><a href="#">Bolsa <span>0</span></a><a href="#">English</a></div></header>`;
const index = `<section class="index"><div class="h"><h2>Índice de compuestos<span>85, de la A a la Z</span></h2><p>${Object.values(by).sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true })).map((p, i, all) => `<span><a href="#">${p.name}</a>${i < all.length - 1 ? "<i>/</i>" : ""}</span>`).join(" ")}</p></div></section>`;
const foot = `<footer class="foot"><img src="${LOGO}" alt="NEOGEN Peptides">
<div><h3>Tienda</h3><ul><li><a href="catalogue.html">Productos</a></li><li><a href="#">Envíos y entregas</a></li><li><a href="#">Preguntas frecuentes</a></li></ul></div>
<div><h3>Investigación</h3><ul><li><a href="#">Biblioteca</a></li><li><a href="#">Calidad y documentos</a></li><li><a href="#">Glosario</a></li></ul></div>
<div><h3>Contacto</h3><ul><li><a href="#" class="num">+52 33 2065 5447</a></li></ul></div>
<p class="ruo">Todos los productos se venden únicamente para investigación en laboratorio. No son medicamentos, suplementos ni cosméticos, y no se ofrecen para uso humano o veterinario.</p>
<p class="pend">[Por confirmar: razón social, domicilio, correo de atención y políticas publicadas]</p></footer>`;
const wrap = (t, page, on, body, after = index) => head(t) + top + `<div class="page">${rail(page, on)}<main>${body}</main></div>${after}${foot}</body></html>`;

/* ---------------------------------------------------------------- home */
const pr = (id) => $(V(id).v.price);
const mini = (id) => { const { p, v } = V(id); return `<a href="${p.slug === "reta" ? "product.html" : "#"}"><span class="d">${p.name}</span><span class="num"><i style="font-style:normal">${str(v.s)}, 1 vial</i><b>${$(v.price)}</b></span></a>`; };
const ln = (id) => { const { p, v } = V(id); return `<a href="#"><span class="d">${p.name}</span><span class="p num">${$(v.price)}</span><span class="s num">${str(v.s)}, 1 vial. ${range(p)}</span></a>`; };
const home = `
<section class="open"><img src="img/scene-box.jpg" alt="Tres viales de Retatrutide de 10, 30 y 60 mg junto a su caja NEOGEN. Render 3D.">
<div class="say"><h1>Compuestos <br>de investigación <br>construidos <br>sobre evidencia.</h1><p class="sub">85 compuestos en 147 presentaciones, vendidos por vial y enviados a todo México.</p><div class="go"><a class="btn" href="catalogue.html">Ver los productos</a><a class="link" href="#">Calidad y documentos</a></div></div>
<div class="tag num"><span class="lead">Retatrutide,<br>precio por vial</span><a href="product.html"><b>10 mg</b><br>${pr("reta-10mg")}</a><a href="product.html"><b>30 mg</b><br>${pr("reta-30mg")}</a><a href="product.html"><b>60 mg</b><br>${pr("reta-60mg")}</a></div></section>
<section class="prose"><p>El precio que ves es el de un vial, con IVA y envío incluidos a todo México. Con cada vial va uno de agua bacteriostática de 3 ml, de regalo.</p><ul><li><a href="#">Envíos y entregas</a></li><li><a href="#">Preguntas frecuentes</a></li></ul></section>
<section><div class="shelfhead"><h2>Del catálogo</h2><a class="link" href="catalogue.html">Ver los 85 compuestos</a></div><div class="shelf">${["tirzepatide-10mg", "ghk-cu-50mg", "bpc157-5mg", "semaglutide-10mg"].map(card).join("")}</div></section>
<section class="plate meta"><h2 class="word">Metabolismo</h2><div class="stagev"><img class="v v1" src="img/vial-tirzepatide-40.webp" alt="Vial de Tirzepatide, 40 mg"><img class="v v2" src="img/vial-semaglutide-10.webp" alt="Vial de Semaglutide, 10 mg"><img class="v v3" src="img/vial-reta-60.webp" alt="Vial de Retatrutide, 60 mg"></div>
<div class="side"><p>${AREA.metabolic[1]}</p><a class="link" href="catalogue.html#metabolic">Ver los 16 compuestos</a></div><div class="price3">${["reta-60mg", "tirzepatide-40mg", "semaglutide-10mg"].map(mini).join("")}</div></section>
<section class="piel"><div class="t"><h2>Piel</h2><p>${AREA.skin[1]}</p><div class="lines">${["ghk-cu-50mg", "glow-70mg"].map(ln).join("")}<a href="catalogue.html#skin" style="padding-bottom:0"><span>Ver los 8 compuestos</span></a></div></div><figure><img src="img/macro-ghk.jpg" alt="Base de un vial de GHK-Cu de 50 mg, con líquido azul. Render 3D."></figure></section>
<section class="mat"><figure><img src="img/macro-seal.jpg" alt="Tapa azul, sello de aluminio y tapón de un vial NEOGEN. Render 3D."></figure><div class="t"><h2>El vial, de cerca</h2><p>Cada producto se muestra en la presentación que se vende: el nombre y la cantidad de la etiqueta coinciden con los de la ficha y con el precio.</p><dl><div><dt>Envase</dt><dd>Vial de vidrio transparente</dd></div><div><dt>Cierre</dt><dd>Tapón, sello de aluminio y tapa azul</dd></div><div><dt>Etiqueta</dt><dd>Nombre, cantidad y uso en investigación</dd></div><div><dt>Imagen</dt><dd>Render 3D</dd></div></dl></div></section>
<section class="read"><div class="l"><h2>Biblioteca</h2><p>101 referencias publicadas y 62 compuestos con un resumen de lo que se ha estudiado.</p><a class="link" href="#">Abrir la biblioteca</a></div><ul>${[["¿Qué es un péptido?", "Vocabulario"], ["Cómo leer un certificado de análisis", "Documentación"], ["Qué significa «uso exclusivo en investigación»", "Condiciones de uso"], ["Manejo y almacenamiento de materiales liofilizados", "Manejo"]].map(([a, b]) => `<li><a href="#"><span class="d">${a}</span><span class="s">${b}</span></a></li>`).join("")}</ul></section>`;

/* ----------------------------------------------------------- catalogue */
const SHELF = { metabolic: ["reta-60mg", "tirzepatide-40mg", "semaglutide-10mg"], recovery: ["bpc157-5mg", "tb500-5mg", "bpc-5mg-tb-5mg-5-5mg"], skin: ["ghk-cu-50mg", "glow-70mg"], longevity: ["epithalon-10mg"], neuro: ["selank-5mg"], growth: [], hormonal: [], materials: [] };
const CAP = "Precio de 1 vial en la presentación indicada";
const chapter = (id, { name = AREA[id][0], body = AREA[id][1], slugs = D.areas.find((a) => a.id === id).slugs } = {}) => {
  const pics = SHELF[id] ?? [], shown = pics.map((v) => V(v).p.slug), rest = slugs.filter((s) => !shown.includes(s));
  const kind = pics.length >= 2 ? "" : pics.length ? "few" : "none";
  const hd = `<div class="hd"><h2>${name}</h2><p>${body}</p><a class="link" href="#${id}">${slugs.length} ${slugs.length === 1 ? "compuesto" : "compuestos"}</a></div>`;
  const macro = id === "skin" ? `<figure class="pic mac"><img src="img/macro-ghk.jpg" alt="Base del vial de GHK-Cu, 50 mg. Render 3D."></figure>` : "";
  const list = `<ul>${rest.map(line).join("")}</ul>`;
  if (kind) return `<section class="ch ${kind}" id="${id}"><div class="shelf ${pics.length === 1 ? "solo" : ""}">${hd}${pics.map(card).join("")}<div class="inl"><p class="cap">${CAP}</p>${list}</div></div></section>`;
  return `<section class="ch" id="${id}"><div class="shelf">${hd}${pics.map(card).join("")}${macro}</div><div class="rest"><p class="cap">También en ${name}.<br>${CAP}.</p>${list}</div></section>`;
};
const none = Object.values(by).filter((p) => !p.areas.length).map((p) => p.slug);
const cat = `<div class="cathead"><h1>Productos</h1><div><label class="field"><input type="search" placeholder="Nombre o concentración" aria-label="Buscar entre 85 compuestos"><span>Buscar</span></label><p class="sort"><span>85 compuestos, 147 presentaciones</span><a href="#">Ordenar: por colección</a></p></div></div>
<nav class="chips" aria-label="Colecciones">${areas("all", true)}</nav>
${["metabolic", "recovery", "skin", "longevity", "neuro", "growth", "hormonal", "materials"].map((id) => chapter(id)).join("")}${chapter("otros", { name: "Otros", body: "Compuestos sin colección asignada.", slugs: none })}`;

/* ------------------------------------------------------------- product */
const R = by.reta;
const product = `
<section class="pop"><div class="stage"><div class="in"><img src="img/scene-reta.jpg" alt="Vial de Retatrutide, 60 mg, sobre una superficie clara. Render 3D."></div><h1>Retatrutide</h1><div class="in"><img src="img/scene-reta-cap.webp" alt=""></div></div>
<p class="cap">En la imagen, 60 mg. Render 3D.</p>
<form class="buy"><p class="crumb"><a href="catalogue.html">Productos</a> / <a href="catalogue.html#metabolic">Metabolismo</a></p><p class="desc">Se investiga para bajar el apetito, perder peso y controlar el azúcar en sangre. Es un compuesto experimental que actúa sobre tres vías.</p>
<fieldset class="str num"><legend><span>Presentación, 1 vial</span></legend>${R.variants.map((v) => { const on = v.id === "reta-60mg"; return `<label class="${on ? "on" : ""}"><input type="radio" name="s"${on ? " checked" : " disabled"}><span>${str(v.s)}</span><span class="mg">${$(Math.round(v.price / v.s.mg))} por mg</span><span class="p">${$(v.price)}</span></label>`; }).join("")}</fieldset>
<div class="tot num"><span>60 mg, 1 vial<br><span class="s">IVA y envío incluidos</span></span><span class="d">${pr("reta-60mg")}</span></div>
<button class="off" type="button" aria-disabled="true">Compra no disponible todavía</button><p class="why">Se activará al concluir la revisión regulatoria.</p></form></section>
<dl class="facts"><div><dt>Incluye</dt><dd>1 vial de 60 mg y 1 de agua bacteriostática de 3 ml</dd></div><div><dt>Entrega estimada</dt><dd>1 día hábil en Guadalajara y Durango, hasta 7 en el resto del país</dd></div><div><dt>Certificado de análisis</dt><dd>Ninguno publicado aún para este compuesto</dd></div></dl>
<section class="duo"><figure class="a"><img src="img/macro-seal.jpg" alt="Tapa, sello de aluminio y tapón del vial. Render 3D."></figure><figure class="b"><img src="img/vial-reta-60.webp" alt="Vial de Retatrutide de 60 mg, de frente. Render 3D."></figure></section><p class="duocap"><span>Tapa azul, sello de aluminio y tapón</span><span>De frente, 60 mg</span></p>
<section class="sci"><div><h2>Qué se ha publicado</h2><p class="big">Retatrutide (LY3437943) es un péptido agonista de tres receptores: el de glucagón, el de GIP y el de GLP-1. In vitro, su actividad es equilibrada en los receptores de glucagón y GLP-1, y mayor en el de GIP.<sup>1</sup></p></div>
<ol>${[["Coskun T, et al. Cell Metabolism, 2022.", "10.1016/j.cmet.2022.07.013"], ["Jastreboff AM, et al. The New England Journal of Medicine, 2023.", "10.1056/NEJMoa2301972"], ["Rosenstock J, et al. The Lancet, 2023.", "10.1016/S0140-6736(23)01053-X"]].map(([a, d], i) => `<li><span>${i + 1}</span><span>${a}<br><a href="https://doi.org/${d}">${d}</a></span></li>`).join("")}</ol></section>
<section class="spec"><h2>Ficha</h2><dl><div><dt>Nombre</dt><dd>Retatrutide</dd></div><div><dt>Presentaciones</dt><dd>${R.variants.map((v) => v.s.mg).join(", ").replace(/, (\d+)$/, " y $1")} mg</dd></div><div><dt>Contenido</dt><dd>1 vial</dd></div><div><dt>Envase</dt><dd>Vial de vidrio transparente, sello de aluminio, tapa azul</dd></div><div><dt>Uso</dt><dd>Exclusivo en investigación. No para uso humano ni veterinario.</dd></div></dl></section>
<section class="ch" style="margin-bottom:96px"><div class="shelf"><div class="hd"><h2>También en Metabolismo</h2><a class="link" href="catalogue.html#metabolic">Ver los 16</a></div>${["tirzepatide-40mg", "semaglutide-10mg", "tirzepatide-10mg"].slice(0, 2).map(card).join("")}<div class="inl two"><ul>${["cagrilintide", "survodutide", "mazdutide", "tesamorelin", "aod9604"].map(line).join("")}</ul></div></div></section>`;

fs.writeFileSync("home.html", wrap("NEOGEN, B2: inicio", "home", "", home));
fs.writeFileSync("catalogue.html", wrap("NEOGEN, B2: productos", "cat", "all", cat, ""));
fs.writeFileSync("product.html", wrap("NEOGEN, B2: Retatrutide", "pdp", "metabolic", product, ""));
