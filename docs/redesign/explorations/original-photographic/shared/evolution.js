/* The prototypes' only script: filters, strengths, gallery. No storage, no network, nothing is sold. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], P = "../photography/";
const money = (n) => n == null ? "Precio por confirmar" : "$" + n.toLocaleString("en-US"), WORLD = ["reta", "glow", "ghk-cu"];
document.addEventListener("click", (e) => { const a = e.target.closest("a[data-outside]"); if (a) e.preventDefault(); });

if ($("[data-grid]")) {
  const data = window.NEOGEN, grid = $("[data-grid]"), cards = new Map($$("[data-card]").map((c) => [c.dataset.card, c])), low = (p) => p.v.reduce((a, b) => (b.p ?? 1e9) < (a.p ?? 1e9) ? b : a);
  const st = { q: "", facet: {}, sort: "index", shown: 24, min: 99, max: 1e9, mg: "", type: "", docs: "" }, chosen = new Map(), plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const show = (p, v) => { const c = cards.get(p.slug); if (c.dataset.v === v.s) return; c.dataset.v = v.s;
    const i = $("[data-media] img", c); if (i && v.img) { i.src = `${P}${WORLD.includes(p.slug) ? "worlds" : "products"}/${v.img}.webp`; i.alt = `Vial de ${p.name}, ${v.s}`; }
    $("[data-p]", c).textContent = money(v.p); const s = $("[data-s]", c); if (s) s.textContent = `${v.s} · 1 vial`; const k = $("[data-pick]", c); if (k) k.value = p.v.indexOf(v); };
  function run() {
    const words = plain(st.q).trim(), m = words.match(/(\d+(?:\.\d+)?)\s*mg/), mg = st.mg ? +st.mg : m ? +m[1] : null, rest = m ? words.replace(m[0], "").trim() : words;
    const type = (p) => p.type ?? "compound";
    let list = data.filter((p) => { const hit = mg == null ? null : p.v.find((v) => v.s === `${mg} mg`); if (mg != null && !hit) return false;
      if (rest && !plain(p.name + " " + p.slug).replace(/[-\s]/g, "").includes(rest.replace(/[-\s]/g, ""))) return false;
      for (const [k, set] of Object.entries(st.facet)) { if (!set.size) continue; const own = k === "areas" ? p.areas : k === "fmt" ? p.fmt : k === "type" ? [type(p)] : k === "flag" ? [WORLD.includes(p.slug) ? "1" : "0"] : [p[k]]; if (!own.some((x) => set.has(x))) return false; }
      if (st.type && type(p) !== st.type) return false; if (st.docs && !p.refs) return false;
      show(p, hit ?? chosen.get(p.slug) ?? low(p)); p.now = (hit ?? chosen.get(p.slug) ?? low(p)).p; const f = low(p).p; return f == null ? st.min <= 99 : f >= st.min && f <= st.max; });
    const by = { name: (a, b) => a.name.localeCompare(b.name), "name-desc": (a, b) => b.name.localeCompare(a.name), "price-asc": (a, b) => (a.now ?? 1e9) - (b.now ?? 1e9), "price-desc": (a, b) => (b.now ?? -1) - (a.now ?? -1), presentations: (a, b) => b.v.length - a.v.length }[st.sort]; if (by) list = [...list].sort(by);
    const vis = list.slice(0, st.shown); for (const c of cards.values()) c.hidden = true; for (const p of vis) { const c = cards.get(p.slug); c.hidden = false; grid.append(c); }
    $("[data-count]").textContent = $(".c2-grid") ? `${list.length} ${list.length === 1 ? "producto" : "productos"}` : `Mostrando ${vis.length} / ${list.length}`; const n = $("[data-n]"); if (n) n.textContent = list.length;
    const more = $("[data-more]"); more.hidden = vis.length === list.length; $("span", more).textContent = `${vis.length} de ${list.length}`; $("button", more).textContent = `Ver ${Math.min(24, list.length - vis.length)} más`;
    const active = [st.mg, st.type, st.docs].filter(Boolean).length; const ac = $("[data-active]"); if (ac) ac.textContent = active || ""; const clear = $("[data-clear]"); if (clear) clear.hidden = !(active || st.q || st.facet.areas?.size); const em = $("[data-empty]"); if (em) em.hidden = list.length > 0;
    for (const b of $$("[data-area-tab]")) b.setAttribute("aria-pressed", b.dataset.areaTab ? !!st.facet.areas?.has(b.dataset.areaTab) : !st.facet.areas?.size);
  }
  const set = (f) => { f(); st.shown = 24; run(); };
  $("[data-search]").addEventListener("input", (e) => set(() => (st.q = e.target.value))); $("[data-search]").closest("form")?.addEventListener("submit", (e) => { e.preventDefault(); $("#catalogo").scrollIntoView(); });
  $("[data-sort]").addEventListener("change", (e) => set(() => (st.sort = e.target.value)));
  for (const [a, k] of [["[data-strength]", "mg"], ["[data-type]", "type"], ["[data-docs]", "docs"]]) $(a)?.addEventListener("change", (e) => set(() => (st[k] = e.target.value)));
  for (const i of $$("[data-facet]")) i.addEventListener("change", () => set(() => { const s = (st.facet[i.dataset.facet] ??= new Set()); i.checked ? s.add(i.value) : s.delete(i.value); }));
  for (const b of $$("[data-area-tab]")) b.addEventListener("click", () => set(() => { st.facet.areas = new Set(b.dataset.areaTab ? [b.dataset.areaTab] : []); for (const i of $$('[data-facet="areas"]')) i.checked = st.facet.areas.has(i.value); }));
  for (const r of $$("[data-range]")) r.addEventListener("input", () => set(() => { st[r.dataset.range] = +r.value; $("[data-prices]").textContent = `${money(st.min)} – ${money(Math.min(st.max, 6699))}`; }));
  for (const s of $$("[data-pick]")) s.addEventListener("change", () => { const p = data.find((x) => x.slug === s.closest("[data-card]").dataset.card); chosen.set(p.slug, p.v[+s.value]); show(p, p.v[+s.value]); });
  $("[data-more] button").addEventListener("click", () => { st.shown += 24; run(); });
  $("[data-clear]")?.addEventListener("click", () => { for (const e of $$("[data-strength],[data-type],[data-docs],[data-search]")) e.value = ""; set(() => Object.assign(st, { q: "", mg: "", type: "", docs: "", facet: {} })); });
  const sheet = $("[data-filters]"), op = $("[data-open-filters]"); const open = (v) => { sheet.toggleAttribute("data-open", v); op.setAttribute("aria-expanded", v); }; op?.addEventListener("click", () => { open(!sheet.hasAttribute("data-open")); $("select", sheet).focus(); }); $("[data-close-filters]")?.addEventListener("click", () => { open(false); op.focus(); }); addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet?.hasAttribute("data-open")) { open(false); op.focus(); } });
  const tg = $("[data-toggle]"); tg?.addEventListener("click", () => { const l = $(".c1-layout"), off = l.dataset.panel !== "hidden"; l.dataset.panel = off ? "hidden" : ""; tg.textContent = off ? "Mostrar filtros" : "Ocultar filtros"; tg.setAttribute("aria-expanded", !off); });
  const det = $(".c1-layout details"); if (det && matchMedia("(min-width: 64rem)").matches) det.open = true;
  const views = $$(".c1-layout fieldset button"); for (const b of views) b.addEventListener("click", () => { for (const x of views) x.setAttribute("aria-pressed", x === b); grid.toggleAttribute("data-list", b === views[1]); });
  const q = new URLSearchParams(location.search).get("q"); if (q) { $("[data-search]").value = q; st.q = q; } run();
}

const holder = $("#product-data");
if (holder) {
  const v = JSON.parse(holder.dataset.json), view = $("[data-view]"), thumbs = $$("[data-thumb]"), cap = $("[data-caption]"), radios = $$("[data-presentation]"); let cur, th = thumbs[0];
  const paint = () => { const id = cur.img; for (const t of thumbs) { t.hidden = !!t.dataset.only && t.dataset.only !== cur.s; t.setAttribute("aria-pressed", t === th); const i = $("img", t), s = P + t.dataset.src.replace("{id}", id); if (!i.src.endsWith(s.slice(3))) i.src = s; }
    view.src = P + th.dataset.src.replace("{id}", id); view.style.objectPosition = th.dataset.pos; view.style.scale = th.dataset.zoom ?? ""; view.style.transformOrigin = "50% 62%"; const l = $("span:last-child", th).textContent; view.alt = `${cap.dataset.caption}, ${cur.s}: ${l.toLowerCase()}`; view.parentElement.dataset.label = l; cap.textContent = `${cap.dataset.caption}, ${cur.s}`; };
  const codes = $$('button[class*="QualityRecord-module"][class*="__code"]'), inHand = $('[class*="QualityRecord-module"][class*="__inHandName"]'); codes.forEach((b, i) => b.addEventListener("click", () => pick(i)));
  const pick = (n) => { cur = v[n]; radios[n].checked = true; if (th.dataset.only && th.dataset.only !== cur.s) th = thumbs[0]; for (const e of $$("[data-s]")) e.textContent = cur.s; for (const e of $$("[data-p]")) e.textContent = money(cur.p); $("[data-pack]").src = `${P}products/${cur.img}.webp`; $("[data-pack-s]").textContent = `Vial · ${cur.s}`;
    for (const [i, b] of codes.entries()) b.setAttribute("aria-pressed", i === n); if (inHand) inHand.textContent = `${cur.s} · 1 vial`;
    for (const b of $$("[data-choose]")) { const on = +b.dataset.choose === n; b.setAttribute("aria-pressed", on); b.textContent = on ? "Elegida" : "Elegir"; b.setAttribute("aria-label", `${on ? "Elegida" : "Elegir"}: ${v[b.dataset.choose].s}`); b.closest("tr").toggleAttribute("data-selected", on); } paint(); };
  for (const r of radios) r.addEventListener("change", () => pick(+r.dataset.presentation)); for (const b of $$("[data-choose]")) b.addEventListener("click", () => pick(+b.dataset.choose)); for (const t of thumbs) t.addEventListener("click", () => { th = t; paint(); });
  const z = $('[class*="ProductGallery-module"][class*="__zoom"]'), d = document.createElement("dialog"); d.className = "ev-zoom"; d.innerHTML = '<img alt=""><button type="button" class="ev-button">Cerrar</button>'; document.body.append(d); z.addEventListener("click", () => { $("img", d).src = view.src; $("img", d).alt = view.alt; d.showModal(); }); d.addEventListener("click", () => d.close());
  pick(radios.findIndex((r) => r.hasAttribute("checked")));
}
