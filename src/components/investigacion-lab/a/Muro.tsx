"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import { ruta, type Sala } from "../tipos";
import s from "./a.module.css";

const CORTO: Record<string, string> = { metabolic: "Metabolismo", "tissue-repair": "Tejidos", "neuro-endocrine": "Nervioso y endocrino", immune: "Inmunidad", cellular: "Célula" };
const OBRA: Record<string, string> = {
  metabolic: "Tres receptores. Cada uno es una cadena que cruza siete veces la membrana de la célula. El péptido azul entra en el que lo reconoce.",
  "tissue-repair": "Colágeno. Cada cuerda son tres cadenas enrolladas en una sola. Las cuentas azules, abajo, forman un péptido.",
  "neuro-endocrine": "Una sinapsis: dos células nerviosas que no se tocan. La señal cruza en forma de moléculas.",
  immune: "Una célula inmunitaria y un péptido, sin escala común. Aquí se estudia cómo algunos modulan la respuesta inmunitaria, o su actividad frente a microorganismos.",
  cellular: "Una mitocondria abierta a lo largo. Aquí se produce la mayor parte de la energía química de la célula.",
};

/**
 * THE WALL. One continuous photograph of a room, walked sideways: native
 * scrolling, so a finger, a trackpad, the arrow keys, a mouse drag and the
 * index below all move the same thing, and the page still scrolls down as
 * any page does. Nothing is hijacked.
 */
export function Muro({ salas }: { salas: Sala[] }) {
  const muro = useRef<HTMLDivElement>(null);
  const barra = useRef<HTMLSpanElement>(null);
  const hoja = useRef<HTMLDialogElement>(null);
  const [activa, setActiva] = useState(0);
  const [abierta, setAbierta] = useState<number | null>(null);
  const quieto = useReducedMotion();
  const total = salas.length + 1;

  const ir = useCallback((i: number, suave = true) => {
    const m = muro.current; const v = m?.querySelectorAll<HTMLElement>("[data-vano]")[i];
    if (m && v) m.scrollTo({ left: i === 0 ? 0 : v.offsetLeft + v.offsetWidth / 2 - m.clientWidth / 2, behavior: suave && !quieto ? "smooth" : "auto" });
  }, [quieto]);

  const entrar = useCallback((i: number) => { setAbierta(i); hoja.current?.showModal(); window.history.replaceState(window.history.state, "", `#sala-${salas[i].id}`); }, [salas]);

  /* The address knows the room: #sala-metabolic walks to it and opens it. */
  useEffect(() => {
    const leer = () => {
      const i = salas.findIndex((x) => window.location.hash === `#sala-${x.id}`);
      if (i < 0) return;
      window.scrollTo({ top: 0 }); ir(i + 1, false); setAbierta(i); if (!hoja.current?.open) hoja.current?.showModal();
    };
    leer(); window.addEventListener("hashchange", leer); return () => window.removeEventListener("hashchange", leer);
  }, [ir, salas]);

  useEffect(() => {
    const m = muro.current; if (!m) return;
    const vanos = [...m.querySelectorAll<HTMLElement>("[data-vano]")]; let pide = 0;
    const medir = () => {
      pide = 0; const max = m.scrollWidth - m.clientWidth, x = m.scrollLeft, c = x + m.clientWidth / 2;
      let k = vanos.reduce((a, v, i) => (Math.abs(v.offsetLeft + v.offsetWidth / 2 - c) < Math.abs(vanos[a].offsetLeft + vanos[a].offsetWidth / 2 - c) ? i : a), 0);
      if (x < 8) k = 0; if (x > max - 8) k = vanos.length - 1;
      barra.current?.style.setProperty("--p", String(max > 0 ? x / max : 0)); setActiva(k);
    };
    const al = () => { if (!pide) pide = requestAnimationFrame(medir); };
    m.addEventListener("scroll", al, { passive: true }); window.addEventListener("resize", al); medir();

    /* Drag with a mouse; touch already has it. */
    let desde: { x: number; l: number } | null = null, vel = 0, ult = 0;
    const baja = (e: PointerEvent) => { if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("a,button")) return; desde = { x: e.clientX, l: m.scrollLeft }; vel = 0; ult = e.clientX; };
    const mueve = (e: PointerEvent) => { if (!desde) return; m.dataset.arrastra = ""; vel = e.clientX - ult; ult = e.clientX; m.scrollLeft = desde.l - (e.clientX - desde.x); };
    const sube = () => { if (!desde) return; desde = null; if ("arrastra" in m.dataset) { delete m.dataset.arrastra; if (Math.abs(vel) > 4) m.scrollBy({ left: -vel * 14, behavior: "smooth" }); } };
    m.addEventListener("pointerdown", baja); window.addEventListener("pointermove", mueve); window.addEventListener("pointerup", sube);
    return () => { m.removeEventListener("scroll", al); window.removeEventListener("resize", al); m.removeEventListener("pointerdown", baja); window.removeEventListener("pointermove", mueve); window.removeEventListener("pointerup", sube); cancelAnimationFrame(pide); };
  }, []);

  const sala = abierta === null ? null : salas[abierta];
  const nombres = ["Entrada", ...salas.map((x) => CORTO[x.id])];
  return (
    <section className={s.sala} aria-label="La sala">
      <div
        ref={muro} className={s.muro} tabIndex={0} role="region" aria-label="Muro con cinco salas. Usa las flechas para recorrerlo."
        onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === "ArrowRight") { e.preventDefault(); ir(Math.min(total - 1, activa + 1)); } if (e.key === "ArrowLeft") { e.preventDefault(); ir(Math.max(0, activa - 1)); } }}
      >
        <div className={s.tira} style={{ transformOrigin: `${((Math.max(0, abierta ?? 0) + 1.5) / total) * 100}% 84%`, transform: abierta === null ? undefined : "translateX(-22vw) scale(1.1)" }}>
          <div className={s.vano} data-vano="">
            {/* eslint-disable-next-line @next/next/no-img-element -- one wall in six exact pieces; the optimizer would resize each on its own */}
            <img src="/investigacion-lab/muro-0.webp" alt="" fetchPriority="high" />
            <div className={s.letras}>
              <h1 className={s.titulo}>Cinco salas para entender qué se sabe, y qué no.</h1>
              <p className={s.frase}>Cada cuenta azul es un aminoácido. Varias, en orden, son un péptido. Recorre el muro: en cada sala hay un tema de la biología y los compuestos que se investigan en torno a él.</p>
              <button type="button" className={s.entrar} onClick={() => ir(1)}>Empezar el recorrido <span aria-hidden="true">→</span></button>
            </div>
          </div>
          {salas.map((x, i) => (
            <div key={x.id} className={s.vano} data-vano="">
              {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
              <img src={`/investigacion-lab/muro-${i + 1}.webp`} alt="" loading={i > 0 ? "lazy" : undefined} />
              <div className={s.letras}>
                <h2 className={s.rotulo}>{x.nombre}</h2>
                <p className={s.frase}>{OBRA[x.id]}</p>
                <button type="button" className={s.entrar} onClick={() => entrar(i)}>Entrar <i>{x.compuestos.length} compuestos</i></button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <nav className={s.indice} aria-label="Salas">
        <ol>
          <span ref={barra} className={s.marcador} aria-hidden="true" />
          {nombres.map((n, i) => (
            <li key={n}><button type="button" aria-current={i === activa ? "location" : undefined} onClick={() => ir(i)}>{n}</button></li>
          ))}
        </ol>
        <div className={s.pasos}>
          <button type="button" className={s.paso} aria-label="Sala anterior" disabled={activa === 0} onClick={() => ir(activa - 1)}>←</button>
          <button type="button" className={s.paso} aria-label="Sala siguiente" disabled={activa === total - 1} onClick={() => ir(activa + 1)}>→</button>
        </div>
      </nav>
      <dialog
        ref={hoja} className={s.hoja} aria-labelledby="sala-abierta"
        onClose={() => { setAbierta(null); window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search); }}
        onClick={(e) => e.target === hoja.current && hoja.current?.close()}
      >
        {sala && (
          <>
            <div className={s.hojaCabeza}>
              <h2 id="sala-abierta">{sala.nombre}</h2>
              <button type="button" className={s.paso} onClick={() => hoja.current?.close()} aria-label="Salir de la sala">✕</button>
            </div>
            <div className={s.hojaCuerpo}>
              {sala.lineas.map((l) => {
                const propios = sala.compuestos.filter((c) => c.lineas.find((id) => sala.lineas.some((q) => q.id === id)) === l.id);
                return propios.length === 0 ? null : (
                  <section key={l.id} className={s.linea}>
                    <h3>{l.nombre}</h3>
                    <p>{l.pista}</p>
                    {propios.map((c) => (
                      <Link key={c.slug} className={s.cedula} href={ruta.compuesto("a", c.slug)}>
                        <b>{c.nombre}</b><span>{c.resumen}</span><em>{c.hasta}</em>
                      </Link>
                    ))}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
