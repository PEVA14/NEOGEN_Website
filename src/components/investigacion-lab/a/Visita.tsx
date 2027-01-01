"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ruta } from "../tipos";
import s from "./visita.module.css";

/** Nothing here says more than the approved note «¿Qué es un péptido?» and the public glossary do. */
export const PARADAS: { titulo: string; texto: string[]; letras?: string[] }[] = [
  { titulo: "Empieza con una pieza.", texto: ["Esto representa un aminoácido: una molécula pequeña. Veinte aminoácidos distintos son las piezas con las que se construyen los péptidos y las proteínas."] },
  { titulo: "Tres piezas, en orden.", texto: ["Glicina, histidina y lisina, unidas una tras otra. Ya es un péptido, y tiene nombre: GHK."], letras: ["Glicina", "Histidina", "Lisina"] },
  { titulo: "Ahora cambia la primera.", texto: ["Alanina donde había glicina. Mide casi lo mismo, pero es otra molécula y tiene otro nombre: AHK. El orden de las piezas es la identidad de un péptido."], letras: ["Alanina", "Histidina", "Lisina"] },
  { titulo: "Puedes seguir añadiendo.", texto: ["Con unas pocas decenas de piezas sigue siendo un péptido. Es lo bastante corto para fabricarse con precisión en un laboratorio."] },
  { titulo: "Con cientos, ya es otra cosa.", texto: ["La esfera también es una sola cadena. Tiene cientos de piezas y se pliega sobre sí misma en una forma estable: es una proteína. La diferencia con el péptido azul es, sobre todo, de tamaño."] },
  { titulo: "El orden decide con quién se encuentra.", texto: ["Un receptor reconoce una molécula concreta y responde cuando se une a ella. Que una cadena encaje depende de su secuencia. Por eso se estudian."] },
];

export function Visita() {
  const [i, setI] = useState(0);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const ir = useCallback((k: number) => setI(Math.max(0, Math.min(PARADAS.length - 1, k))), []);
  useEffect(() => {
    const t = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]") || window.scrollY > window.innerHeight * 0.5) return;
      if (e.key === "ArrowRight") setI((v) => Math.min(PARADAS.length - 1, v + 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
    };
    window.addEventListener("keydown", t); return () => window.removeEventListener("keydown", t);
  }, []);
  const p = PARADAS[i]; const fin = i === PARADAS.length - 1;
  const H = i === 0 ? "h1" : "h2";
  return (
    <section
      className={s.visita} aria-roledescription="visita guiada" aria-label="¿Qué es un péptido?"
      onTouchStart={(e) => { toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => { const o = toque.current, t = e.changedTouches[0]; if (!o) return; const dx = t.clientX - o.x; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - o.y) * 1.5) ir(i + (dx < 0 ? 1 : -1)); }}
    >
      <div className={s.laminas}>
        {PARADAS.map((_, k) => (
          // eslint-disable-next-line @next/next/no-img-element -- six exposures of one table, stacked
          <img key={k} src={`/investigacion-lab/visita-${k}.webp`} alt="" data-ve={k === i ? "" : undefined} loading={k > 1 ? "lazy" : undefined} fetchPriority={k === 0 ? "high" : undefined} />
        ))}
        {[0, 1, 2].map((k) => (
          <span key={k} className={s.letra} aria-hidden="true" style={{ insetInlineStart: `${50 + (k - 1) * 14.57}%`, opacity: p.letras ? 1 : 0 }}>{p.letras?.[k] ?? ""}</span>
        ))}
      </div>
      <div className={s.texto} aria-live="polite">
        <H>{p.titulo}</H>
        {p.texto.map((t) => <p key={t}>{t}</p>)}
      </div>
      <div className={s.mando}>
        <button type="button" className={s.flecha} disabled={i === 0} onClick={() => ir(i - 1)} aria-label="Pieza anterior">←</button>
        <ol className={s.hitos}>
          {PARADAS.map((x, k) => (
            <li key={x.titulo}><button type="button" aria-label={`Pieza ${k + 1}: ${x.titulo}`} aria-current={k === i ? "step" : undefined} data-visto={k <= i ? "" : undefined} onClick={() => ir(k)} /></li>
          ))}
        </ol>
        {fin ? <a className={`${s.flecha} ${s.sigue}`} href="#despues">Después de la visita <span aria-hidden="true">↓</span></a>
          : <button type="button" className={`${s.flecha} ${s.sigue}`} onClick={() => ir(i + 1)}>Siguiente <span aria-hidden="true">→</span></button>}
      </div>
    </section>
  );
}

export function Despues() {
  return (
    <section className={s.despues} id="despues">
      <div>
        <h2>Lo que esta visita no dice</h2>
        <p>Explica qué es un péptido como tipo de molécula. No describe lo que hace ningún compuesto del catálogo: eso se documenta uno por uno, con las publicaciones que lo sustentan.</p>
        <p>Las piezas son esquemas. Un aminoácido real no es una esfera, y una proteína real tiene una forma propia, no la de una bola.</p>
        <details>
          <summary>Leer la visita como texto</summary>
          {PARADAS.map((x) => <p key={x.titulo}><strong>{x.titulo}</strong> {x.texto.join(" ")}</p>)}
        </details>
      </div>
      <div>
        <h2>Sigue por aquí</h2>
        <ul className={s.sigue_}>
          <li><Link href={ruta.compuesto("a", "ghk-cu")}>GHK, la cadena de tres piezas</Link><span>Qué se ha estudiado del péptido que acabas de ver.</span></li>
          <li><Link href={ruta.compuesto("a", "reta")}>Retatrutide, una cadena y tres receptores</Link><span>Qué pasa cuando una misma secuencia es reconocida por más de uno.</span></li>
          <li><Link href={`${ruta.inicio("a")}#palabras`}>Las palabras de la sala</Link><span>Secuencia, receptor, agonista y sesenta más.</span></li>
        </ul>
      </div>
    </section>
  );
}
