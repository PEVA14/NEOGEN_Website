/**
 * The hub's pictures and recordings, taken from the running sites.
 *
 *   node revision/capturar.mjs                 everything
 *   node revision/capturar.mjs explora-b ...   some views
 *   node revision/capturar.mjs --solo capturas|videos|antes
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";

import { BASE, SITIO, VISTAS } from "./datos.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const solo = args.includes("--solo") ? args[args.indexOf("--solo") + 1] : null;
const ids = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--solo");
const vistas = VISTAS.filter((v) => !ids.length || ids.includes(v.id));
for (const d of ["capturas", "videos"]) mkdirSync(path.join(HERE, d), { recursive: true });

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const errores = [];

async function pagina(width, height, movil = false) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: movil ? 2 : 1,
    hasTouch: movil,
    isMobile: movil,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errores.push(`${page.url()} ${e}`));
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(`${page.url()} ${m.text().slice(0, 160)}`);
  });
  return page;
}

/** Scroll until the section that holds `ancla` starts under the header. */
const llegar = (page, ancla) =>
  page.evaluate((selector) => {
    /* The homepage holds two Exploras and shows one. */
    const mark = [...document.querySelectorAll(selector)].find((n) => n.offsetParent);
    if (!mark) throw new Error(`no ${selector}`);
    const section = mark.closest("section") ?? mark;
    const header = document.querySelector("header")?.getBoundingClientRect().height ?? 64;
    window.scrollTo({
      top: section.getBoundingClientRect().top + window.scrollY - Math.min(header, 130),
      behavior: "instant",
    });
  }, ancla);

const foto = (page, name) =>
  page.screenshot({ path: path.join(HERE, "capturas", `${name}.jpg`), type: "jpeg", quality: 84 });

const CURSOR = {
  "explora-a": "[data-pane=areas]",
  "explora-b": "[data-block=worlds] a >> nth=1",
  "explora-c": "[data-tile=shelf]",
  base: "section:has(#gateway-title) a >> nth=1",
};

async function capturar(v) {
  const [grande, tableta, chica] = await Promise.all([
    pagina(1440, 900),
    pagina(768, 1024),
    pagina(390, 844, true),
  ]);
  for (const [page, sufijo] of [
    [grande, "1440"],
    [tableta, "768"],
    [chica, "390"],
  ]) {
    await page.goto(`${v.origen}${v.ruta}`, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    if (v.id.startsWith("tipografia") && sufijo === "1440") await foto(page, `${v.id}-extra-1`);
    if (v.id === "integrada" && sufijo === "1440") await foto(page, `${v.id}-extra-1`);
    if (v.id === "movimiento-b" && sufijo === "1440") {
      await page.mouse.move(800, 450);
      await page.mouse.move(905, 480, { steps: 8 });
      await page.waitForTimeout(1100);
    }
    if (v.id === "movimiento-c" && sufijo === "1440") {
      await page.evaluate(() => window.scrollTo(0, 150));
      await page.waitForTimeout(900);
    }
    if (v.ancla) {
      await llegar(page, v.ancla);
      await page.waitForTimeout(1400);
    }
    await foto(page, `${v.id}-${sufijo}`);
    if (v.id === "integrada" && sufijo === "1440") {
      await llegar(page, "#gateway-title");
      await page.waitForTimeout(1400);
      await foto(page, `${v.id}-extra-2`);
    }
    if (v.id === "integrada" && sufijo === "390") {
      await llegar(page, "#gateway-title-phone");
      await page.waitForTimeout(1400);
      await foto(page, `${v.id}-extra-3`);
    }
    if (CURSOR[v.id] && sufijo === "1440") {
      await page.locator(CURSOR[v.id]).first().hover();
      await page.waitForTimeout(1600);
      await foto(page, `${v.id}-cursor`);
    }
    await page.context().close();
  }
}

/* ---- recordings ---- */

const mover = async (page, puntos, ms = 900) => {
  for (const [x, y] of puntos) {
    await page.mouse.move(x, y, { steps: Math.round(ms / 16) });
    await page.waitForTimeout(650);
  }
};
const bajar = (page, hasta, ms) =>
  page.evaluate(
    async ([to, time]) => {
      const from = window.scrollY;
      const start = performance.now();
      for (;;) {
        const k = Math.min(1, (performance.now() - start) / time);
        window.scrollTo({ top: from + (to - from) * k * k * (3 - 2 * k), behavior: "instant" });
        if (k === 1) break;
        await new Promise(requestAnimationFrame);
      }
    },
    [hasta, ms],
  );
const centros = (page, selector) =>
  page.evaluate(
    (s) =>
      [...document.querySelectorAll(s)].map((e) => {
        const r = e.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height * 0.4];
      }),
    selector,
  );

const GUION = {
  "explora-a": async (page) => mover(page, await centros(page, "[data-pane]")),
  "explora-b": async (page) => {
    const at = await centros(
      page,
      "[data-block=products],[data-block=research],[data-block=search],[data-block=areas] a:first-of-type,[data-block=worlds] a",
    );
    await mover(page, at);
    await page.mouse.move(700, 60, { steps: 30 });
    await page.waitForTimeout(700);
  },
  "explora-c": async (page) => mover(page, await centros(page, "[data-tile]"), 600),
  "movimiento-a": async (page) => page.waitForTimeout(2600),
  "movimiento-b": async (page) =>
    mover(page, [
      [640, 420],
      [760, 430],
      [900, 420],
      [1040, 410],
      [1180, 400],
      [640, 430],
    ]),
  "movimiento-c": async (page) => {
    await bajar(page, 420, 3600);
    await page.waitForTimeout(300);
    await bajar(page, 0, 2200);
  },
  catalogo: async (page) => {
    const tarjeta = page.locator("#catalogo article", { hasText: "Tirzepatide" }).first();
    for (const i of [2, 4, 6]) {
      await tarjeta.locator("label").nth(i).click();
      await page.waitForTimeout(750);
    }
    await tarjeta.locator("a").first().click();
    await page.waitForTimeout(2600);
  },
};
/** The letters' way from the hero to the six vials. */
const VIAJE = async (page) => {
  const top = await page.evaluate(() => {
    const s = document.querySelector("#line-title").closest("section");
    return s.getBoundingClientRect().top + window.scrollY - 64;
  });
  await bajar(page, top, 3400);
  await page.waitForTimeout(900);
};

async function grabar(v) {
  const guion = GUION[v.id] ?? (v.id.startsWith("tipografia") ? VIAJE : null);
  if (!guion) return;
  const page = await pagina(1280, 800);
  const dir = mkdtempSync(path.join(tmpdir(), "neogen-clip-"));
  await page.goto(`${v.origen}${v.ruta}`, {
    waitUntil: v.id === "movimiento-a" ? "commit" : "load",
  });
  if (v.id !== "movimiento-a") await page.waitForTimeout(1500);
  if (v.ancla && GUION[v.id]) {
    await llegar(page, v.ancla);
    await page.waitForTimeout(900);
  }
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", (e) => {
    const file = path.join(dir, `${String(frames.length).padStart(5, "0")}.jpg`);
    writeFileSync(file, Buffer.from(e.data, "base64"));
    frames.push([file, e.metadata.timestamp]);
    cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 88,
    maxWidth: 1280,
    maxHeight: 800,
  });
  await page.waitForTimeout(400);
  await guion(page);
  await page.waitForTimeout(400);
  await cdp.send("Page.stopScreencast");
  await page.context().close();
  const list = frames
    .map(([file, t], i) => {
      const next = frames[i + 1]?.[1] ?? t + 0.4;
      return `file '${file}'\nduration ${Math.max(0.005, next - t).toFixed(4)}`;
    })
    .join("\n");
  writeFileSync(path.join(dir, "list.txt"), list);
  execFileSync("ffmpeg", [
    ..."-y -loglevel error -f concat -safe 0 -i".split(" "),
    path.join(dir, "list.txt"),
    ..."-vf fps=30 -c:v libx264 -crf 22 -pix_fmt yuv420p -movflags +faststart".split(" "),
    path.join(HERE, "videos", `${v.id}.mp4`),
  ]);
  rmSync(dir, { recursive: true });
  console.log(`${v.id}: ${frames.length} cuadros`);
}

/* ---- before and after ---- */

async function antes() {
  await Promise.all(
    [
      ["antes", BASE],
      ["despues", SITIO],
    ].map(async ([name, site]) => {
      const page = await pagina(1440, 900);
      await page.goto(`${site}/es/productos`, { waitUntil: "load" });
      await page.waitForTimeout(1200);
      await llegar(page, "#catalogo");
      await page.waitForTimeout(1200);
      await foto(page, `${name}-catalogo`);
      const card = page.locator("#catalogo article", { hasText: "Semaglutide" }).first();
      await card.screenshot({
        path: path.join(HERE, "capturas", `${name}-tarjeta.jpg`),
        type: "jpeg",
        quality: 88,
      });
      await page.goto(`${site}/es`, { waitUntil: "load" });
      await page.waitForTimeout(1200);
      await llegar(page, "#line-title");
      await page.waitForTimeout(1400);
      await foto(page, `${name}-linea`);
      await page.goto(`${site}/es/productos/cjc-1295-without-dac-ipamorelin`, {
        waitUntil: "load",
      });
      await page.waitForTimeout(1500);
      await page
        .locator("button", { hasText: name === "antes" ? /^Detalle$/ : /^Etiqueta$/ })
        .first()
        .click();
      await page.waitForTimeout(1500);
      await foto(page, `${name}-etiqueta`);
      await page.context().close();
    }),
  );
}

/* Two at a time: recordings need the processor to themselves to be smooth. */
const cola = async (tareas, carriles) => {
  await Promise.all(
    Array.from({ length: carriles }, async () => {
      for (let t = tareas.shift(); t; t = tareas.shift()) await t();
    }),
  );
};
if (!solo || solo === "capturas")
  await cola(
    vistas.map((v) => () => capturar(v)),
    4,
  );
if ((!solo && !ids.length) || solo === "antes") await antes();
if (!solo || solo === "videos")
  await cola(
    vistas.map((v) => () => grabar(v)),
    1,
  );
await browser.close();
console.log(
  errores.length ? [...new Set(errores)].slice(0, 12).join("\n") : "sin errores de consola",
);
