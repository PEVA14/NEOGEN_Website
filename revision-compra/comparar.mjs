/**
 * Before and after: every state, in both sites, on a computer and a phone.
 *
 *   node revision-compra/comparar.mjs      (with the review sites running)
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";

import { ESTADOS } from "./estados.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITIOS = {
  actual: Number(process.env.ACTUAL ?? 3150) + 1,
  propuesta: Number(process.env.PROPUESTA ?? 3140) + 1,
};
const browser = await chromium.launch({ channel: "chrome", headless: true });
const cola = Object.entries(SITIOS).flatMap(([sitio, puerto]) =>
  ESTADOS.flatMap((e) => [1440, 390].map((ancho) => ({ sitio, puerto, ancho, ...e }))),
);
for (const sitio of Object.keys(SITIOS))
  mkdirSync(path.join(HERE, "capturas", sitio), { recursive: true });

async function trabajador() {
  for (let t; (t = cola.shift());) {
    const movil = t.ancho < 700;
    const contexto = await browser.newContext({
      viewport: { width: t.ancho, height: movil ? 844 : 900 },
      hasTouch: movil,
      isMobile: movil,
      reducedMotion: "reduce",
    });
    /* Nothing leaves this computer. */
    await contexto.route(
      (u) => u.hostname !== "localhost" && u.protocol.startsWith("http"),
      (r) => r.abort(),
    );
    const pagina = await contexto.newPage();
    await pagina.goto(`http://localhost:${t.puerto}${t.ruta}`);
    await pagina.waitForURL((u) => !u.pathname.startsWith("/__sim"), { timeout: 9000 });
    await pagina.waitForLoadState("networkidle", { timeout: 7000 }).catch(() => {});
    await pagina.waitForTimeout(500);
    await pagina.screenshot({
      path: path.join(HERE, "capturas", t.sitio, `${t.id}-${t.ancho}.jpg`),
      type: "jpeg",
      quality: 80,
      fullPage: true,
    });
    await contexto.close();
  }
}
await Promise.all(Array.from({ length: 5 }, trabajador));
await browser.close();
