"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import { ruta } from "../tipos";
import s from "./c.module.css";
import type { LineaC, Nivel } from "./escalas";

const paso = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function mide(m: number): string {
  const [v, u] = m >= 1e-2 ? [m * 1e2, "cm"] : m >= 1e-3 ? [m * 1e3, "mm"] : m >= 1e-6 ? [m * 1e6, "µm"] : [m * 1e9, "nm"];
  return `${v >= 10 ? Math.round(v) : v.toFixed(1)} ${u}`;
}

/**
 * THE INSTRUMENT. Seven pictures, each holding the next at its centre; `z` is
 * how close we are, and every layer's size follows from it. Where two pictures
 * are of the same thing the zoom between them is the true ratio, so the object
 * stays put while it becomes the next one.
 *
 * Wheel, drag, arrow keys and the scale all write one number. The page has
 * nothing beneath it to scroll, so none of them takes anything away. At rest
 * it settles on a level, where the text is.
 */
export function Instrumento({ niveles, lineas }: { niveles: Nivel[]; lineas: LineaC[] }) {
  const caja = useRef<HTMLElement>(null), capas = useRef<(HTMLDivElement | null)[]>([]), aguja = useRef<HTMLSpanElement>(null), lee = useRef<HTMLElement>(null);
  const meta = useRef(0), z = useRef(0), cuadro = useRef(0), reposo = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [nivel, setNivel] = useState(0); const [movido, setMovido] = useState(false); const [abierta, setAbierta] = useState<string | null>(null);
  const quieto = useReducedMotion(); const fin = niveles.length - 1;

  const pinta = useCallback(() => {
    const v = z.current;
    niveles.forEach((n, i) => {
      const c = capas.current[i]; if (!c) return; const t = v - i;
      if (t <= -1 || t >= 1) { c.style.opacity = "0"; c.style.visibility = "hidden"; return; }
      const e = t < 0 ? Math.pow(n.zoom, t) : Math.pow(niveles[Math.min(fin, i + 1)].zoom, t);
      c.style.visibility = "visible"; c.style.transform = `scale(${e.toFixed(4)})`;
      c.style.opacity = (t < 0 ? paso(-0.92, -0.38, t) : 1 - paso(0.5, 0.98, t)).toFixed(3);
    });
    if (aguja.current) aguja.current.style.insetBlockStart = `${(v / fin) * 100}%`;
    const k = Math.min(fin - 1, Math.floor(v)), q = v - k, a = Math.log(niveles[k].ancho), b = Math.log(niveles[k + 1].ancho);
    if (lee.current) lee.current.textContent = mide(Math.exp(a + (b - a) * q));
    const cerca = Math.round(v); setNivel((x) => (x === cerca ? x : cerca));
  }, [fin, niveles]);

  const anda = useCallback(() => {
    if (cuadro.current) return;
    const f = () => { const d = meta.current - z.current; z.current += quieto || Math.abs(d) < 0.001 ? d : d * 0.11; pinta(); cuadro.current = z.current === meta.current ? 0 : requestAnimationFrame(f); };
    cuadro.current = requestAnimationFrame(f);
  }, [pinta, quieto]);

  const va = useCallback((v: number, asienta = true) => {
    meta.current = Math.min(fin, Math.max(0, v)); anda(); clearTimeout(reposo.current); setAbierta(null);
    if (asienta) reposo.current = setTimeout(() => { meta.current = Math.round(meta.current); anda(); window.history.replaceState(window.history.state, "", `#${niveles[meta.current].id}`); }, 260);
  }, [anda, fin, niveles]);

  useEffect(() => {
    const c = caja.current!; const i = niveles.findIndex((n) => `#${n.id}` === window.location.hash);
    if (i > 0) { z.current = meta.current = i; } pinta();
    const rueda = (e: WheelEvent) => { if (document.querySelector("dialog[open]")) return; e.preventDefault(); setMovido(true); va(meta.current + Math.max(-90, Math.min(90, e.deltaY * (e.deltaMode ? 30 : 1))) * 0.0042); };
    const tecla = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return; const m = Math.round(meta.current);
      const a = { ArrowDown: m + 1, PageDown: m + 1, "+": m + 1, ArrowUp: m - 1, PageUp: m - 1, "-": m - 1, Home: 0, End: fin }[e.key];
      if (a !== undefined) { e.preventDefault(); setMovido(true); va(a); }
    };
    let y: number | null = null;
    const baja = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("a,button,ul")) return; y = e.clientY; };
    const mueve = (e: PointerEvent) => { if (y === null) return; const d = y - e.clientY; if (Math.abs(d) < 3) return; y = e.clientY; setMovido(true); va(meta.current + d * 0.0062); };
    const sube = () => { y = null; };
    c.addEventListener("wheel", rueda, { passive: false }); window.addEventListener("keydown", tecla);
    c.addEventListener("pointerdown", baja); window.addEventListener("pointermove", mueve); window.addEventListener("pointerup", sube); window.addEventListener("pointercancel", sube);
    return () => { c.removeEventListener("wheel", rueda); window.removeEventListener("keydown", tecla); c.removeEventListener("pointerdown", baja); window.removeEventListener("pointermove", mueve); window.removeEventListener("pointerup", sube); window.removeEventListener("pointercancel", sube); clearTimeout(reposo.current); cancelAnimationFrame(cuadro.current); cuadro.current = 0; };
  }, [fin, niveles, pinta, va]);

  return (
    <main id="contenido" ref={caja} className={s.instrumento} aria-label="Recorrido por escalas">
      {niveles.map((n, i) => (
        <div key={n.id} ref={(e) => { capas.current[i] = e; }} className={s.capa} data-vial={i === 0 ? "" : undefined} style={i === 0 ? { transformOrigin: "50% 62%", opacity: 1 } : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element -- scaled by hand every frame; one file per level */}
          <img src={i === 0 ? "/images/explora/poly-night-tall-v1.webp" : `/investigacion-lab/escala-${n.imagen}.webp`} alt="" draggable={false} fetchPriority={i === 0 ? "high" : undefined} />
        </div>
      ))}
      <div className={s.velo} />
      <p className={s.lectura}>Ancho de la imagen: unos <b ref={lee}>{mide(niveles[0].ancho)}</b></p>
      <div className={s.texto}>
        {niveles.map((n, i) => {
          const H = i === 0 ? "h1" : "h2"; const sel = n.cosas.find((c) => c.t === abierta); const l = sel && lineas.find((x) => x.nombre === sel.t);
          return (
            <section key={n.id} className={s.nivel} data-ve={i === nivel ? "" : undefined} inert={i !== nivel} aria-label={n.nombre}>
              <H>{n.nombre}</H><p className={s.medida}>{n.medida}</p><p>{n.texto}</p>
              <div className={s.cosas}>
                <p className={s.rotulo}>{n.rotulo}</p>
                <ul>{n.cosas.slice(0, 6).map((c) => <li key={c.t}>{c.h ? <Link href={c.h}>{c.t}</Link> : <button type="button" aria-expanded={abierta === c.t} onClick={() => setAbierta(abierta === c.t ? null : c.t)}>{c.t}</button>}</li>)}</ul>
                <p className={s.detalle} aria-live="polite">{sel && <>{sel.d} {l && l.compuestos.slice(0, 7).map((c, k) => <span key={c.slug}>{k ? ", " : ""}<Link href={ruta.compuesto("c", c.slug)}>{c.nombre}</Link></span>)}{l && l.compuestos.length > 7 ? ` y ${l.compuestos.length - 7} más.` : l ? "." : ""}</>}</p>
              </div>
            </section>
          );
        })}
      </div>
      <nav className={s.escala} aria-label="Escala">
        <ol>
          {niveles.map((n, i) => <li key={n.id} style={{ insetBlockStart: `${(i / fin) * 100}%` }}><button type="button" aria-current={i === nivel ? "location" : undefined} onClick={() => { setMovido(true); va(i); }}>{n.nombre}</button></li>)}
          <li className={s.limite} style={{ insetBlockStart: `${(2.5 / fin) * 100}%` }}>Hasta aquí, un microscopio de luz</li>
          <span ref={aguja} className={s.aguja} aria-hidden="true" />
        </ol>
      </nav>
      <p className={s.pista} data-fuera={movido ? "" : undefined}>Desplázate para acercarte</p>
    </main>
  );
}
