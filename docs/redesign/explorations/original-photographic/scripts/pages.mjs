/** The transforms. They run in the page, on the original's DOM; each changes one named thing. */
export function kit() {
  const own = (el, m, c) => [...el.classList].some((k) => k.startsWith(m + "-module__") && k.endsWith("__" + c));
  window.qa = (m, c, r = document) => [...r.querySelectorAll(`[class*="${m}-module__"]`)].filter((e) => own(e, m, c));
  window.q = (m, c, r = document) => qa(m, c, r)[0];
  window.k = (m, c) => { const e = q(m, c); return e ? [...e.classList].find((x) => x.startsWith(m + "-module__") && x.endsWith("__" + c)) : c; };
  window.P = "../photography/"; window.money = (n) => n == null ? "Precio por confirmar" : "$" + n.toLocaleString("en-US");
  window.html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content; };
  window.AREAS = { metabolic: "Metabolismo", recovery: "Recuperación", longevity: "Longevidad", growth: "Desarrollo", skin: "Piel", neuro: "Neuro", hormonal: "Hormonal", materials: "Materiales" };
  window.CATS = { metabolic: "Metabólicos", peptides: "Péptidos", blends: "Mezclas", solvents: "Disolventes" };
  window.FLAG = { reta: "Precisión", glow: "Luminoso", "ghk-cu": "Material" };
  // The one shown: the lowest price. Picture, strength and price always come from this variant.
  window.first = (p) => p.v.reduce((a, b) => (b.p ?? 1e9) < (a.p ?? 1e9) ? b : a);
  window.shot = (p, v) => v.img ? (FLAG[p.slug] ? `worlds/${v.img}.webp` : `products/${v.img}.webp`) : null;
  window.media = (p, v, cls = "ev-shot") => shot(p, v) ? `<img class="${cls}" src="${P}${shot(p, v)}" alt="Vial de ${p.name}, ${v.s}" width="960" height="1200" loading="lazy">` : `<span class="ev-pending"><b>Fotografía pendiente</b><span>Envase por confirmar</span></span>`;
  window.refs = (n) => n ? `${n} ${n === 1 ? "referencia" : "referencias"}` : "Sin referencias aún";
  window.presentations = (p) => p.v.length === 1 ? "1 presentación" : `${p.v.length} presentaciones`;
}

export function home({ data }) {
  window.swap = { "l-carnitine": "semaglutide" }; const by = Object.fromEntries(data.map((p) => [p.slug, p])), serif = (el, a, b) => { el.innerHTML = `${a} <em class="ev-serif">${b}</em>`; };
  // 1. Hero. The wordmark becomes an object on a wall, the 3D stand-in a photograph.
  const hero = q("Hero", "section"), view = q("Hero", "viewport"); hero.classList.add("ev-hero");
  for (const e of [q("Hero", "grid"), q("Hero", "wordmarkLayer"), q("Hero", "stage")]) e.remove();
  const pic = (n, ext, alt) => `<picture><source media="(max-width: 63.999rem)" srcset="${P}hero-mobile-${n}.${ext}" data-keep><img src="${P}hero-${n}.${ext}" alt="${alt}" fetchpriority="high"></picture>`;
  view.prepend(html(`<div class="ev-plate">${pic("wall", "jpg", "")}</div><div class="ev-vial">${pic("vial", "webp", "Vial de vidrio NEOGEN con etiqueta Retatrutide 60 mg, inclinado ante el nombre NEOGEN")}</div>`));
  const st = q("Hero", "statement"), cta = st.querySelector("a"); cta.className = "ev-button"; const acts = document.createElement("div"); acts.className = "ev-actions"; st.append(acts); acts.append(cta, html(`<a class="ev-link" href="/es/investigacion">Ver la investigación</a>`));
  // 2. Gateway: same doors, photographs behind two of them.
  const pm = q("HomeGateway", "productsImage"); pm.src = P + "macro-base.jpg"; pm.classList.add("ev-door-img");
  for (const a of qa("HomeGateway", "world")) { const p = by[a.dataset.world], i = a.querySelector("img"); i.src = P + shot(p, first(p)); i.classList.add("ev-world-img"); }
  // 3. Del catálogo. Replaces "85 compuestos. 8 áreas.", which repeated the area door above it.
  const six = [["bpc", 0], ["tirzepatide", "40 mg"], ["reta", "60 mg"], ["ghk-cu", "50 mg"], ["semaglutide", "10 mg"], ["glow", "70 mg"]].map(([s, m]) => { const p = by[s] ?? data.find((x) => /^BPC.*TB/i.test(x.name) && x.v.some((v) => v.s === "5 + 5 mg")); return [p, m ? p.v.find((v) => v.s === m) : p.v.find((v) => v.s === "5 + 5 mg")]; });
  const li = ([p, v]) => `<li><a href="/es/productos/${p.slug}"><strong>${p.name.replace("GHK-Cu", "GHK\u2011Cu")}</strong><span class="row"><span>${v.s} · 1 vial</span><b>${money(v.p)}</b></span></a></li>`;
  const img = `<img src="${P}six.jpg" alt="Seis viales NEOGEN en fila, uno ante cada letra del nombre NEOGEN" width="2800" height="1120" loading="lazy">`, half = (a, tag) => `<div class="ev-half"${tag}><figure>${img}</figure><ul>${a.map(li).join("")}</ul></div>`;
  const shelf = html(`<section class="ev-six" aria-labelledby="six-title" id="coleccion"><div class="ev-wrap"><header><h2 id="six-title">Del <em class="ev-serif">catálogo</em></h2><a class="ev-link" href="/es/productos">Ver los ${data.length}</a></header></div><div class="ev-shelf"><div class="ev-whole"><figure>${img}</figure><ul>${six.map(li).join("")}</ul></div>${half(six.slice(0, 3), "")}${half(six.slice(3), " data-b")}</div></section>`);
  q("WorldBand", "band").parentElement.replaceWith(shelf);
  // 4. The worlds: the same sections and copy, each with its own photograph.
  const scene = (sec, f, alt, at) => { const s = document.getElementById(sec); const st = s.querySelector("[data-home-stage]"); const n = html(`<figure class="ev-scene"><img src="${P}${f}" alt="${alt}" loading="lazy"></figure>`); at(s, n, st); st.remove(); };
  scene("reta", "world-reta.jpg", "Vial de Retatrutide 60 mg sobre acero negro, ante una ventana de luz fría", (s, n, st) => st.replaceWith(n));
  scene("glow", "world-glow.jpg", "Vial de GLOW 70 mg bajo una franja de sol, junto a un bloque de vidrio ámbar", (s, n) => q("GlowMoment", "viewport", s).prepend(n));
  scene("ghk-cu", "world-ghk.jpg", "Vial de GHK-Cu 50 mg sobre lingotes de cobre con pátina", (s, n) => q("MaterialMoment", "viewport", s).prepend(n));
  // 5. Panorama, after RETA.
  const seams = qa("SectionSeam", "seam");
  seams[0].after(html(`<figure class="ev-pano"><img src="${P}panorama.jpg" alt="Cinco viales NEOGEN sobre piedra, con sol de tarde" loading="lazy"><figcaption><div class="ev-wrap"><h2 class="ev-h">${data.reduce((n, p) => n + p.v.length, 0)} presentaciones<em class="ev-serif">cada una con su precio</em></h2></div></figcaption></figure>`));
  // 6. Area explorer: the new shelf picture, and the strength the price belongs to.
  for (const c of qa("ProductCard", "card")) { const a = c.querySelector("a"); let slug = a.getAttribute("href").split("/").pop(); if (swap[slug]) { slug = swap[slug]; a.setAttribute("href", "/es/productos/" + slug); q("ProductCard", "name", c).textContent = by[slug].name; } const p = by[slug]; if (!p) continue; const v = first(p), m = q("ProductCard", "media", c); m.innerHTML = media(p, v); m.classList.add("ev-media"); const r = q("ProductCard", "range", c), pr = q("ProductCard", "price", c); if (r) r.textContent = `${v.s} · 1 vial`; if (pr) pr.textContent = money(v.p); }
  // 7. Evidence: the original band, beside a photograph of print.
  const band = q("ScienceBand", "band"), inner = q("ScienceBand", "inner"); band.classList.add("ev-research"); const w = document.createElement("div"); inner.replaceWith(w); const f = html(`<figure><img src="${P}macro-label.jpg" alt="La etiqueta NEOGEN vista muy de cerca" loading="lazy"></figure>`); w.append(f, inner); inner.classList.add("ev-body");
  serif(q("ScienceBand", "title"), "Cada perfil, con su", "fuente");
  // 8. Quality: the closure, and what the site already says about documents.
  document.querySelector("main").append(html(`<section class="ev-made" aria-labelledby="made-title"><img src="${P}macro-seal.jpg" alt="El sello de aluminio y la tapa azul del vial, de cerca" loading="lazy"><div class="ev-wrap in"><div class="copy"><h2 class="ev-h" id="made-title">El envase y sus documentos</h2><dl><div><dt>Vidrio</dt><dd>Transparente.</dd></div><div><dt>Sello</dt><dd>Aluminio satinado con tapa azul.</dd></div><div><dt>Certificados</dt><dd>Los certificados y la documentación de validación están disponibles bajo solicitud después de la compra. En su lugar, el sitio no muestra sellos ni cifras de pureza.</dd></div><div><dt>Imágenes</dt><dd>Renders 3D del envase. El producto físico puede variar.</dd></div></dl></div></div></section>`));
  // Numbering went with the sections it numbered.
  for (const [m, c] of [["AreaExplorer", "index"], ["ClosingShelf", "index"], ["ScienceBand", "eyebrow"]]) q(m, c)?.remove();
}

/** Both catalogues share data attributes, so one small script drives them. */
function noop() {}
export function c1({ data }) {
  const mast = q("Storefront", "masthead"); mast.classList.add("c1-mast");
  q("Storefront", "signatures").remove(); q("MarkField", "field", mast).remove(); q("Storefront", "browseAll").remove();
  mast.prepend(html(`<img class="c1-photo" src="${P}row.jpg" alt="Fila de viales NEOGEN que se pierde en la sombra">`));
  const cond = q("Storefront", "conditions"); cond.classList.add("c1-cond"); mast.after(html(`<aside class="c1-strip"><div class="ev-wrap"></div></aside>`)); document.querySelector(".c1-strip .ev-wrap").append(cond);
  // Eight areas as one line of tabs: they are the same filter as the sidebar's.
  const areas = q("Storefront", "areas"); areas.parentElement.remove();
  const strip = html(`<nav class="ev-tabs" aria-label="Áreas"><button type="button" data-area-tab="" aria-pressed="true">Todas <span>${data.length}</span></button>${Object.entries(AREAS).map(([id, n]) => `<button type="button" data-area-tab="${id}" aria-pressed="false">${n} <span>${data.filter((p) => p.areas.includes(id)).length}</span></button>`).join("")}</nav>`);
  const col = q("Storefront", "collection"); const head = q("Storefront", "sectionHead", col); head.querySelector("p")?.remove(); const title = head.querySelector("h2"); if (title) title.innerHTML = `Todo el <em class="ev-serif">catálogo</em>`; head.classList.add("ev-sr"); head.after(strip); col.id = "productos"; q("Storefront", "collectionBody").id = "catalogo";
  // Sidebar options get their values.
  const inv = (o) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a])), groups = [["areas", inv(AREAS)], ["cat", inv(CATS)], ["type", { Compuesto: "compound", Mezcla: "blend", Disolvente: "solvent" }], ["fmt", { "Sólido (mg)": "solid", "Solución (mg/ml)": "solution", "Volumen (ml)": "volume", "Unidades (UI)": "iu", Mezcla: "blend" }]];
  const G = qa("CatalogBrowser", "group", q("CatalogBrowser", "panel")); groups.forEach(([key, map], n) => { for (const l of G[n].querySelectorAll("label")) { const i = l.querySelector("input"); i.dataset.facet = key; i.value = map[q("CatalogBrowser", "optionLabel", l).textContent.trim()] ?? "?"; } });
  const flag = [...document.querySelectorAll("label")].find((l) => /Solo compuestos insignia/.test(l.textContent))?.querySelector("input"); if (flag) { flag.dataset.facet = "flag"; flag.value = "1"; }
  const card = (p) => { const v = first(p), w = FLAG[p.slug], a = p.areas[0], C = (c) => k("ProductCard", c);
    const list = p.v.slice(0, 8).map((x) => `<li><span>${x.s}</span><span class="${C("revealLeader")}"></span><span class="${C("revealPrice")}">${money(x.p)}</span></li>`).join("");
    return `<div class="${k("CatalogBrowser", "cell")}" data-card="${p.slug}"><article class="${C("card")}" data-format="standard" ${w ? `data-world="${p.slug}"` : ""} data-reveal="closed" data-variant="store" ${w ? "" : `data-area="${a}"`}><a class="${C("link")}" href="/es/productos/${p.slug}"><span class="${C("media")} ev-media" data-media>${media(p, v)}</span><span class="${C("body")}"><span class="c1-eyebrow">${w ? `Insignia · ${w}` : p.areas.map((x) => AREAS[x]).join(" · ")}</span><h3 class="${C("name")}">${p.name}</h3>${p.fx ? `<span class="c1-fx">${p.fx.description}</span>` : ""}<span class="${C("spacer")}"></span><span class="${C("commerce")} c1-com"><span data-s>${v.s} · 1 vial</span><span class="${C("price")}" data-p>${money(v.p)}</span></span><span class="c1-meta"><span>${presentations(p)}</span><span>${refs(p.refs)}</span></span></span><span class="${C("cta")}">Ver producto</span></a>${p.v.length > 1 ? `<div class="${C("reveal")}" ${w ? `data-world="${p.slug}"` : `data-area="${a}"`}><div class="${C("revealPanel")}"><div class="${C("revealBody")}"><div class="${C("revealLadder")}"><span class="${C("revealHead")}"><span class="${C("revealLabel")}">Presentaciones</span><span class="${C("revealLabel")}">1 vial</span></span><ul>${list}</ul></div></div></div></div>` : ""}</article></div>`; };
  const grid = q("CatalogBrowser", "grid"), cards = data.map(card).join(""); grid.innerHTML = cards; grid.dataset.grid = ""; grid.classList.add("c1-grid");
  q("CatalogBrowser", "count").dataset.count = ""; q("CatalogBrowser", "more").dataset.more = ""; q("CatalogBrowser", "layout").classList.add("c1-layout"); q("CatalogBrowser", "sheet").removeAttribute("open");
  q("CatalogBrowser", "selectInput").dataset.sort = ""; q("Storefront", "searchInput").dataset.search = ""; q("CatalogBrowser", "panelToggle").dataset.toggle = "";
  document.querySelectorAll('input[type="range"]').forEach((r, n) => { r.dataset.range = n ? "max" : "min"; r.min = 99; r.max = 6699; r.step = 50; }); q("CatalogBrowser", "priceValues").dataset.prices = "";
}

export function c2({ data }) {
  const main = document.querySelector("main"), n = data.reduce((a, p) => a + p.v.length, 0), search = document.querySelector("main search");
  const strengths = [...new Set(data.flatMap((p) => p.v.filter((v) => v.mg && /^\d+ mg$/.test(v.s)).map((v) => v.mg)))].sort((a, b) => a - b);
  const card = (p) => { const v = first(p), w = FLAG[p.slug];
    const pick = p.v.length > 1 ? `<label class="c2-pick"><span class="ev-sr">Presentación de ${p.name}</span><select data-pick>${p.v.map((x) => `<option value="${p.v.indexOf(x)}"${x === v ? " selected" : ""}>${x.s}</option>`).join("")}</select></label>` : `<span class="c2-one">${v.s}</span>`;
    return `<li class="c2-card" data-card="${p.slug}" ${w ? `data-world="${p.slug}"` : ""}><a class="c2-photo" href="/es/productos/${p.slug}" tabindex="-1" aria-hidden="true" data-media>${media(p, v)}</a><div class="c2-body"><p class="c2-area">${w ? `Insignia · ${w}` : p.areas.map((x) => AREAS[x]).join(" · ")}</p><h3><a href="/es/productos/${p.slug}">${p.name}</a></h3><p class="c2-fx">${p.fx ? p.fx.tags.join(" · ").toLowerCase().replace(/^./, (c) => c.toUpperCase()) : ""}</p><div class="c2-buy">${pick}<p class="c2-price"><b data-p>${money(v.p)}</b><span>1 vial</span></p></div><p class="c2-foot"><span>${presentations(p)}</span><span>${refs(p.refs)}</span></p></div></li>`; };
  const opt = (a) => a.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  const ruo = q("ResearchUseNotice", "line").querySelector("[class*=lineText]").innerHTML;
  main.innerHTML = `<section class="c2-head"><img src="${P}grid.jpg" alt="Viales NEOGEN vistos desde arriba, en orden, con sombra larga"><div class="ev-wrap"><h1 class="ev-h" id="catalog-title">Compuestos</h1><p>${data.length} compuestos y ${n} presentaciones, cada una con su precio.</p><ul><li>Envío incluido a todo México</li><li>Agua bacteriostática de 3 ml, de regalo con cada vial</li></ul></div></section>
  <section class="c2-shop" aria-labelledby="catalog-title" id="catalogo"><div class="c2-bar"><div class="ev-wrap"><div class="c2-tools"><label class="c2-search"><span class="ev-sr">Buscar en el catálogo</span><input type="search" data-search placeholder="Nombre o concentración" autocomplete="off" spellcheck="false"></label><button type="button" class="c2-open" data-open-filters aria-expanded="false">Filtros <span data-active></span></button><div class="c2-filters" data-filters><p class="c2-sheet-title">Filtros</p><label>Presentación<select data-strength>${opt([["", "Todas"], ...strengths.map((s) => [s, s + " mg"])])}</select></label><label>Tipo<select data-type>${opt([["", "Todos"], ["compound", "Compuesto"], ["blend", "Mezcla"], ["solvent", "Disolvente"]])}</select></label><label>Documentación<select data-docs>${opt([["", "Todas"], ["1", "Con referencias"]])}</select></label><label>Orden<select data-sort>${opt([["index", "Índice"], ["name", "Nombre"], ["price-asc", "Precio, menor a mayor"], ["price-desc", "Precio, mayor a menor"], ["presentations", "Más presentaciones"]])}</select></label><button type="button" class="ev-button c2-done" data-dark data-close-filters>Ver <span data-n>${data.length}</span> productos</button></div></div><nav class="ev-tabs" aria-label="Áreas"><button type="button" data-area-tab="" aria-pressed="true">Todas <span>${data.length}</span></button>${Object.entries(AREAS).map(([id, t]) => `<button type="button" data-area-tab="${id}" aria-pressed="false">${t} <span>${data.filter((p) => p.areas.includes(id)).length}</span></button>`).join("")}</nav></div></div>
  <div class="ev-wrap"><div class="c2-status"><p data-count aria-live="polite"></p><button type="button" class="ev-link" data-clear hidden>Quitar filtros</button></div><ul class="c2-grid" data-grid>${data.map(card).join("")}</ul><p class="c2-empty" data-empty hidden>Ningún compuesto coincide con estos filtros.</p><div class="c2-more" data-more><span></span><button type="button" class="ev-button" data-dark>Ver 24 más</button></div><p class="c2-ruo"><b>Uso exclusivo en investigación.</b> ${ruo}</p><p class="c2-ruo">Renders 3D del envase. El producto físico puede variar.</p></div></section>`;
}

export function pdp({ data, name }) {
  const p = data.find((x) => x.slug === name), dark = name === "reta", start = p.v.find((v) => v.s === (dark ? "60 mg" : "40 mg"));
  const stage = dark ? q("ProductStage", "stage") : q("ProductBench", "stage"), frame = dark ? q("ProductStage", "media") : q("ProductBench", "frame"); stage.classList.add("ev-pdp"); frame.classList.add("ev-frame");
  if (dark) { q("ProductStage", "wordmarkLayer").remove(); q("ProductStage", "canvasLayer").remove(); q("SpecimenLayers", "stageSpecimen").remove(); document.querySelectorAll(`[class*="reta-module"][class*="__table"]`).forEach((e) => e.remove()); } else q("ProductBench", "fit").remove();
  frame.prepend(html(`<div class="ev-view"><img data-view alt="" src=""></div>`));
  // `only`: a picture that prints one strength is offered for that strength alone.
  const views = dark ? [["Escena", "reta/{id}.webp", "50% 50%"], ["Frente", "products/{id}.webp", "50% 50%"], ["Estudio", "hero-float.jpg", "50% 50%", "60 mg"], ["Etiqueta", "macro-label.jpg", "50% 50%", "60 mg"], ["Cierre", "macro-seal.jpg", "50% 50%"], ["Conjunto", "frost.jpg", "50% 50%", "60 mg"]] : [["Frente", "products/{id}.webp", "50% 50%"], ["Etiqueta", "products/{id}.webp", "50% 50%", null, 2.1], ["Cierre", "macro-seal.jpg", "50% 50%"], ["Conjunto", "panorama.jpg", "57% 50%", "40 mg"]];
  const thumbs = q("ProductGallery", "thumbs"), T = k("ProductGallery", "thumb"), TP = k("ProductGallery", "thumbPicture"), TL = k("ProductGallery", "thumbLabel"), PH = k("ProductGallery", "photo");
  thumbs.innerHTML = views.map(([l, f, pos, only, z], i) => `<button type="button" class="${T}" data-thumb data-src="${f}" data-pos="${pos}" ${only ? `data-only="${only}"` : ""} ${z ? `data-zoom="${z}"` : ""} aria-pressed="${!i}"><span class="${TP}"><img class="${PH}" alt="" src="${P}${f.replace("{id}", start.img)}" style="object-fit:cover;object-position:${pos}${z ? `;scale:${z};transform-origin:50% 62%` : ""}"></span><span class="${TL}">${l}</span></button>`).join("");
  q("ProductGallery", "caption").dataset.caption = p.name;
  document.querySelectorAll('input[type="radio"][name^="variant"]').forEach((r, i) => { r.dataset.presentation = i; r.name = "variant"; r.toggleAttribute("checked", p.v[i] === start); });
  q("AddToBag", "legend").querySelector("strong").dataset.s = ""; const pv = q("AddToBag", "priceValue"); pv.textContent = money(start.p); pv.dataset.p = "";
  document.body.dataset.product = p.slug; q("AddToBag", "mark")?.remove();
  qa("PackageContents", "picture")[0].innerHTML = `<img data-pack alt="" src="${P}products/${start.img}.webp">`; qa("PackageContents", "text")[0].querySelector("span").dataset.packS = "";
  qa("PresentationTable", "choose").forEach((b, i) => (b.dataset.choose = i));
  // Related and any other cards on the page.
  for (const c of qa("ProductCard", "card")) { const r = data.find((x) => x.slug === c.querySelector("a").getAttribute("href").split("/").pop()); if (!r) continue; const v = first(r), m = q("ProductCard", "media", c); m.innerHTML = media(r, v); m.classList.add("ev-media"); const g = q("ProductCard", "range", c), pr = q("ProductCard", "price", c); if (g) g.textContent = `${v.s} · 1 vial`; if (pr) pr.textContent = money(v.p); }
  const json = document.createElement("template"); json.id = "product-data"; json.innerHTML = ""; json.setAttribute("data-json", JSON.stringify(p.v)); document.body.append(json);
}
