/** Photographs every page for the hub, from the production build on 3130. Re-run after any change: node revision-investigacion/capturas.mjs */
import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core"; import sharp from "sharp";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), S = `http://localhost:${process.env.SITIO ?? 3130}`, SOLO = process.argv[2], L = "/investigacion.lab";
const b = await chromium.launch({ channel: "chrome" });
const PAG = { actual: ["/es/investigacion", "/es/investigacion/compuestos/reta", "/es/investigacion/notas/que-es-un-peptido"], ...Object.fromEntries(["a", "b", "c", "d"].map((v) => [v, [`${L}/${v}`, `${L}/${v}/compuesto/reta`, `${L}/${v}/que-es-un-peptido`]])) };
const TAM = { d: [1440, 900], m: [390, 844] };
const guarda = (buf, n, w) => sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(AQUI, "capturas", `${n}.webp`));
const abre = async (t) => { const [width, height] = TAM[t]; const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: t === "m" ? 2 : 1, isMobile: t === "m", hasTouch: t === "m" }); const p = await c.newPage(); p.setDefaultTimeout(8000); return p; };
const baja = async (p) => { await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: "instant" }); }); await p.waitForTimeout(350); };
const tareas = [];
for (const [v, us] of Object.entries(PAG)) if (!SOLO || v === SOLO) for (const t of ["d", "m"]) tareas.push(async () => {
  const p = await abre(t);
  for (const [i, n] of ["inicio", "compuesto", "articulo"].entries()) {
    await p.goto(S + us[i], { waitUntil: "load" }); await p.waitForTimeout(1300); await guarda(await p.screenshot(), `${v}-${n}-${t}`, t === "d" ? 1440 : 780);
    if (t === "d" && n !== "articulo" && !(v === "d" && n === "inicio")) { if (v !== "c" || n === "compuesto") await baja(p); const alto = await p.evaluate(() => document.documentElement.scrollHeight); await guarda(await p.screenshot({ fullPage: true }), `${v}-${n}-entera`, 460); console.log(v, n, alto); }
  }
  await p.context().close();
});
const en = (u, n, f, t = "d") => (!SOLO || n.startsWith(`${SOLO}-`)) && tareas.push(async () => { const p = await abre(t); await p.goto(S + L + u, { waitUntil: "load" }); await p.waitForTimeout(900); await f(p); await guarda(await p.screenshot(), n, t === "d" ? 1440 : 780); await p.context().close(); });
const va = (p, txt, arriba = 60) => p.evaluate(([x, a]) => { const h = [...document.querySelectorAll("h2, summary, figure, p")].find((e) => e.textContent.includes(x)); scrollTo({ top: h.getBoundingClientRect().top + scrollY - a, behavior: "instant" }); }, [txt, arriba]);
en("/a#sala-tissue-repair", "a-sala", async (p) => { await p.waitForTimeout(700); });
en("/a/compuesto/reta", "a-lampara", async (p) => { await p.getByRole("button", { name: "GLP-1", exact: true }).click(); await p.waitForTimeout(1300); });
en("/a/compuesto/ahk-cu", "a-repisas", async (p) => { await va(p, "Lo que se ha visto", 50); await p.waitForTimeout(500); });
en("/a/que-es-un-peptido", "a-visita", async (p) => { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(300); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(1200); });
en("/a#sala-neuro-endocrine", "a-movil", async (p) => { await p.keyboard.press("Escape"); await p.waitForTimeout(900); }, "m");
en("/b", "b-abre", async (p) => { await p.getByRole("button", { name: "qué es un péptido", exact: true }).click(); await p.getByRole("button", { name: "cómo se sabe lo que se sabe", exact: true }).click(); await p.getByRole("button", { name: "in vitro", exact: true }).first().click(); await p.waitForTimeout(900); });
en("/b/compuesto/reta", "b-apuesta", async (p) => { await p.getByRole("button", { name: "Con las fuentes" }).click(); await p.waitForTimeout(800); await p.getByRole("button", { name: "Ver qué pasó" }).click(); await p.waitForTimeout(1900); await va(p, "El grupo con placebo bajó", 420); await p.waitForTimeout(300); });
en("/b/que-es-un-peptido", "b-largo", async (p) => { await p.getByRole("button", { name: "MOTS-c" }).click(); await p.waitForTimeout(900); await va(p, "MOTS-c tiene", 90); await p.waitForTimeout(300); });
en("/b", "b-preguntas", async (p) => { await p.evaluate(() => document.querySelector("#todas").scrollIntoView({ behavior: "instant" })); await p.getByRole("searchbox").fill("placebo"); await p.waitForTimeout(400); await p.locator("li button[aria-controls]").first().click(); await p.waitForTimeout(600); });
en("/b/compuesto/mots-c", "b-movil", async () => {}, "m");
en("/c#membrana", "c-membrana", async (p) => { await p.waitForTimeout(600); });
en("/c#aminoacidos", "c-aminoacidos", async (p) => { await p.waitForTimeout(600); });
en("/c/compuesto/mots-c", "c-motsc", async () => {});
en("/c/que-es-un-peptido", "c-receptor", async (p) => { await p.evaluate(() => { const s = document.querySelectorAll("article section")[5]; scrollTo({ top: s.getBoundingClientRect().top + scrollY + 4, behavior: "instant" }); }); await p.waitForTimeout(2600); });
en("/c#receptor", "c-movil", async (p) => { await p.waitForTimeout(600); }, "m");
const z = (p, y) => p.evaluate((k) => scrollTo({ top: k * innerHeight, behavior: "instant" }), y).then(() => p.waitForTimeout(1300));
en("/d", "d-membrana", (p) => z(p, 3));
en("/d", "d-blanco", (p) => z(p, 6.3));
en("/d", "d-abre", async (p) => { await z(p, 2); await p.getByRole("button", { name: "in vitro" }).click(); await p.waitForTimeout(1000); });
en("/d?q=receptor", "d-buscar", async (p) => { await p.locator("dialog[open] li button").first().click(); await p.waitForTimeout(700); });
en("/d/compuesto/reta", "d-receptor", async (p) => { await p.waitForTimeout(900); await p.getByRole("group", { name: "Acercarse a un receptor" }).getByRole("button", { name: "GLP-1", exact: true }).click(); await p.waitForTimeout(1400); });
en("/d/compuesto/reta", "d-hilos", async (p) => { await p.getByRole("button", { name: "Con detalle" }).click(); await p.waitForTimeout(800); await p.getByRole("button", { name: "Ver qué pasó" }).click(); await p.waitForTimeout(1700); await va(p, "El grupo con placebo bajó", 190); await p.waitForTimeout(400); });
en("/d", "d-movil", (p) => z(p, 2), "m");
for (const v of ["a", "b", "c", "d"]) en(`/producto?v=${v}`, `${v}-producto`, async (p) => { if (v === "b") await p.locator("summary").click(); await p.locator(`a[href$="/${v}/compuesto/reta"]`).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(700); });
let mal = 0; const obra = async () => { for (let t; (t = tareas.shift()); ) await t().catch((e) => { mal++; console.log("FAILED", String(e).slice(0, 220)); }); };
await Promise.all([obra(), obra(), obra(), obra()]); await b.close(); console.log("failed:", mal);
