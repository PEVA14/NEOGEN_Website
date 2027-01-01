"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import a from "../a/a.module.css";
import { Abre } from "../b/Abre";
import { ruta } from "../tipos";
import s from "./d.module.css";
import { abreBuscar, ponLuz } from "./Marco";
import type { Nivel, SalaD } from "./niveles";

const paso = (x0: number, x1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0))); return t * t * (3 - 2 * t); };
/** One step of scrolling. Measured on the section, because a phone's own bars change `innerHeight` halfway through a scroll. */
const alto = (c: HTMLElement, fin: number) => c.offsetHeight / (fin + 2);
const mezcla = (x: number, y: number, t: number) => x + (y - x) * t;
/** How much of a screen of scrolling a picture stands still for, on each side. */
const QUIETO = 0.2;
/** The white has filled the screen by here, in time for the first line of the page that rises into it. */
const ABRE = 0.62;

/**
 * THE WAY IN. It begins in the sun, where the site is, and the light goes as
 * the reader gets closer, because below a certain size there is none to see by.
 * After the last picture the dark opens onto a white page, which is for reading.
 *
 * The page scrolls as any page does: one screen of scrolling is one step, each
 * step holds still in the middle of it, and nothing takes the wheel away. The
 * list on the right jumps.
 */
export function Zoom({ niveles, salas }: { niveles: Nivel[]; salas: SalaD[] }) {
  const caja = useRef<HTMLElement>(null), escena = useRef<HTMLDivElement>(null), capas = useRef<(HTMLDivElement | null)[]>([]), sombra = useRef<HTMLSpanElement>(null), papel = useRef<HTMLDivElement>(null), aguja = useRef<HTMLSpanElement>(null), hoja = useRef<HTMLDialogElement>(null);
  const [nivel, setNivel] = useState(0); const [ve, setVe] = useState(true); const [baja, setBaja] = useState(false); const [abierta, setAbierta] = useState<string | null>(null);
  const quieto = useReducedMotion(); const fin = niveles.length - 1;

  const va = useCallback((i: number) => { const c = caja.current; if (c) window.scrollTo({ top: c.offsetTop + Math.max(0, Math.min(fin, i)) * alto(c, fin), behavior: quieto ? "instant" : "smooth" }); }, [fin, quieto]);
  const entra = useCallback((id: string) => { setAbierta(id); if (!hoja.current?.open) hoja.current?.showModal(); }, []);

  useEffect(() => {
    const c = caja.current!, e = escena.current!; let id = 0, v = -1, meta = 0;
    /** Scroll to depth: still, closer, still. The last part, past the end, is the white opening. */
    const lee = () => {
      const u = Math.max(0, (window.scrollY - c.offsetTop) / alto(c, fin));
      if (u >= fin) return Math.min(fin + 1, fin + Math.max(0, (u - fin - QUIETO) / (ABRE - QUIETO)));
      const k = Math.floor(u); return k + Math.min(1, Math.max(0, (u - k - QUIETO) / (1 - 2 * QUIETO)));
    };
    const pinta = () => {
      const z = quieto ? Math.round(v) : v, w = e.clientWidth, h = e.clientHeight, vertical = w < 960 && w / h < 1.05;
      const q = paso(0, 1, z), fx = vertical ? 0.5 : mezcla(0.655, 0.64, q), fy = vertical ? mezcla(0.72, 0.33, q) : mezcla(0.72, 0.5, q);
      e.style.setProperty("--fx", `${(fx * w).toFixed(1)}px`); e.style.setProperty("--fy", `${(fy * h).toFixed(1)}px`);
      niveles.forEach((n, i) => {
        const el = capas.current[i]; if (!el) return; const t = Math.min(z, fin + 0.999) - i;
        if (t <= -1 || t >= 1) { el.style.visibility = "hidden"; return; }
        const escala = t < 0 ? Math.pow(n.zoom, t) : Math.pow(niveles[i + 1]?.zoom ?? 2.2, t);
        el.style.visibility = "visible"; el.style.transform = `scale(${escala.toFixed(4)})`;
        el.style.opacity = (t < 0 ? paso(-0.88, -0.36, t) : i === fin ? 1 : 1 - paso(0.52, 0.98, t)).toFixed(3);
      });
      if (sombra.current) sombra.current.style.opacity = (paso(0.02, 0.62, z) * 0.97).toFixed(3);
      const abre = Math.max(0, z - fin);
      if (papel.current) { papel.current.style.visibility = abre > 0 ? "visible" : "hidden"; papel.current.style.transform = `scale(${(abre * abre * 1.02).toFixed(4)})`; }
      e.style.setProperty("--velo", paso(0.35, 0.85, z).toFixed(3));
      aguja.current?.style.setProperty("inset-block-start", `${(Math.min(fin, z) / fin) * 100}%`);
      const cerca = Math.min(fin, Math.round(z)); setNivel(cerca); setVe(Math.abs(z - cerca) < 0.3);
      e.toggleAttribute("data-noche", z > 0.3); e.toggleAttribute("data-papel", abre > 0.62);
      ponLuz(z < 0.3 ? "dia" : abre > 0.62 ? "papel" : "noche");
    };
    const anda = () => { const d = meta - v; v += quieto || Math.abs(d) < 0.0008 ? d : d * 0.17; pinta(); id = v === meta ? 0 : requestAnimationFrame(anda); };
    const al = () => { meta = lee(); if (meta > 0 || window.scrollY > c.offsetTop) setBaja(true); if (!id) id = requestAnimationFrame(anda); };
    v = meta = lee(); pinta();
    const tecla = (ev: KeyboardEvent) => {
      if (document.querySelector("dialog[open]") || (ev.target as HTMLElement).closest("input")) return; const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
      if (d && window.scrollY < c.offsetTop + (fin + 0.5) * alto(c, fin)) { ev.preventDefault(); va(Math.round(Math.min(fin, meta)) + d); }
    };
    window.addEventListener("scroll", al, { passive: true }); window.addEventListener("resize", al); window.addEventListener("keydown", tecla);
    return () => { window.removeEventListener("scroll", al); window.removeEventListener("resize", al); window.removeEventListener("keydown", tecla); cancelAnimationFrame(id); };
  }, [fin, niveles, quieto, va]);

  /* `#tejido` goes to that depth; `#sala-metabolic` goes to its depth and opens the room. */
  useEffect(() => {
    const leer = () => {
      const h = window.location.hash.slice(1), sala = h.startsWith("sala-") ? h.slice(5) : null;
      const i = niveles.findIndex((n) => n.id === h || n.salas.some((x) => x === sala)); if (i < 0) return;
      window.scrollTo({ top: caja.current!.offsetTop + i * alto(caja.current!, fin), behavior: "instant" }); if (sala) entra(sala);
    };
    leer(); window.addEventListener("hashchange", leer); return () => window.removeEventListener("hashchange", leer);
  }, [entra, fin, niveles]);

  const sala = salas.find((x) => x.id === abierta);
  return (
    <section ref={caja} className={s.zoom} style={{ blockSize: `${(fin + 2) * 100}vh` }} aria-label="De un vial a tres aminoácidos">
      <div ref={escena} className={s.escena}>
        {niveles.map((n, i) => (
          <div key={n.id} ref={(el) => { capas.current[i] = el; }} className={s.capa} data-sol={i === 0 ? "" : undefined} style={i ? { visibility: "hidden" } : undefined}>
            {/* The first two are here at once; the rest are asked for when the reader starts to go down. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- scaled by hand every frame; one file per depth */}
            {(i < 2 || baja) && <img src={`/investigacion-lab/${{ entrada: "d-entrada", tejido: "d-tejido", celulas: "d-celulas" }[n.imagen] ?? `escala-${n.imagen}`}.webp`} alt="" draggable={false} fetchPriority={i === 0 ? "high" : undefined} />}
            {i === 0 && <span ref={sombra} className={s.ocaso} />}
          </div>
        ))}
        <div className={s.velo} />
        <div ref={papel} className={s.papel} />
        <div className={s.textos}>
          {niveles.map((n, i) => {
            const H = i ? "h2" : "h1";
            return (
              <section key={n.id} className={s.nivel} data-ve={i === nivel && ve ? "" : undefined} inert={i !== nivel || !ve} aria-label={i ? n.nombre : "Entrada"}>
                <H>{n.nombre}</H>
                {i > 0 && <p className={s.medida}>{n.medida}</p>}
                <p><Abre trozos={n.texto} /></p>
                <div className={s.puertas}>
                  {i === 0 && <><button type="button" className={s.entrar} onClick={() => va(1)}>Acercarse <span aria-hidden="true">↓</span></button><button type="button" className={s.entrar} data-clara="" onClick={abreBuscar}>Buscar un compuesto</button></>}
                  {n.salas.map((id) => { const x = salas.find((q) => q.id === id)!; return <button key={id} type="button" className={s.entrar} onClick={() => entra(id)}>{x.nombre} <i>{x.compuestos.length} compuestos</i></button>; })}
                  {n.cosas.map((c) => <Link key={c.t} className={s.entrar} href={c.h}>{c.t} <i>{c.d}</i></Link>)}
                </div>
              </section>
            );
          })}
        </div>
        <nav className={s.escala} aria-label="Distancia">
          <ol>
            {niveles.map((n, i) => <li key={n.id} style={{ insetBlockStart: `${(i / fin) * 100}%` }}><button type="button" aria-current={i === nivel ? "location" : undefined} onClick={() => va(i)}>{i ? n.nombre : "El vial"}</button></li>)}
            <li className={s.limite} style={{ insetBlockStart: `${(2.5 / fin) * 100}%` }}>Hasta aquí, un microscopio de luz</li>
            <span ref={aguja} className={s.aguja} aria-hidden="true" />
          </ol>
        </nav>
      </div>
      <dialog ref={hoja} className={`${a.hoja} ${s.hoja}`} aria-labelledby="sala-abierta" onClose={() => setAbierta(null)} onClick={(e) => e.target === hoja.current && hoja.current?.close()}>
        {sala && (
          <>
            <div className={a.hojaCabeza}><h2 id="sala-abierta">{sala.nombre}</h2><button type="button" className={s.cierra} onClick={() => hoja.current?.close()} aria-label="Salir de la sala">✕</button></div>
            <div className={a.hojaCuerpo}>
              {sala.lineas.map((l) => {
                const propios = sala.compuestos.filter((c) => c.lineas.find((id) => sala.lineas.some((q) => q.id === id)) === l.id);
                return propios.length === 0 ? null : (
                  <section key={l.id} className={a.linea}>
                    <h3>{l.nombre}</h3><p><Abre trozos={sala.pistas[l.id]} /></p>
                    {propios.map((c) => <Link key={c.slug} className={a.cedula} href={ruta.compuesto("d", c.slug)}><b>{c.nombre}</b><span>{c.resumen}</span><em>{c.hasta}</em></Link>)}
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
