"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { minuscula, MODELO, ruta, type Afirmacion, type FichaLab } from "../tipos";
import { Abre } from "./Abre";
import b from "./b.module.css";
import s from "./ficha.module.css";

export const HONDO = ["En una frase", "Con detalle", "Con las fuentes"] as const;

/** One dot, one person. Drawn with two patterned rectangles, so 300 or 2,000 cost the same. */
export function Gente({ n, id }: { n: number; id: string }) {
  const col = n > 900 ? 100 : 60, paso = 10, filas = Math.floor(n / col), resto = n % col;
  return (
    <svg viewBox={`0 0 ${col * paso} ${(filas + (resto ? 1 : 0)) * paso}`} role="img" aria-label={`${n.toLocaleString("es-MX")} puntos, uno por persona`}>
      <defs><pattern id={`p-${id}`} width={paso} height={paso} patternUnits="userSpaceOnUse"><circle cx={paso / 2} cy={paso / 2} r="3.1" fill="#1d3fbf" /></pattern></defs>
      <rect width={col * paso} height={filas * paso} fill={`url(#p-${id})`} />
      {resto > 0 && <rect y={filas * paso} width={resto * paso} height={paso} fill={`url(#p-${id})`} />}
    </svg>
  );
}

/** The reader commits to a number before seeing the result; the placebo then means something. */
export function Apuesta() {
  const [v, setV] = useState(12); const [hecha, setHecha] = useState(false); const MAX = 25;
  return (
    <div className={s.apuesta}>
      <p>{hecha
        ? v <= 4 ? "Muy cerca. El grupo con placebo bajó 2.1 % en promedio." : "El grupo con placebo bajó 2.1 % en promedio. Sin ese dato, cualquier otro número parece más grande de lo que es."
        : "Antes de ver el resultado: a las 48 semanas, ¿cuánto crees que bajó de peso, en promedio, el grupo que recibió placebo?"}</p>
      <div className={s.regla}>
        <output className={s.pongo} data-hecha={hecha ? "" : undefined} style={{ insetInlineStart: `${(v / MAX) * 100}%` }}>{hecha ? `Dijiste −${v} %` : `−${v} %`}</output>
        <div className={s.eje} />
        <input type="range" min={0} max={MAX} step={1} value={v} disabled={hecha} onChange={(e) => setV(Number(e.target.value))} aria-label="Tu estimación del cambio de peso con placebo, en porcentaje" aria-valuetext={`menos ${v} por ciento`} />
        <div className={s.numeros} aria-hidden="true">{[0, 5, 10, 15, 20, 25].map((x) => <span key={x}>{x ? `−${x} %` : "0"}</span>)}</div>
        {hecha && (<>
          <div className={s.barra} data-placebo="" style={{ insetInlineStart: 0, inlineSize: `${(2.1 / MAX) * 100}%` }} />
          <div className={s.barra} style={{ insetInlineStart: `${(8.7 / MAX) * 100}%`, inlineSize: `${((24.2 - 8.7) / MAX) * 100}%`, animationDelay: "0.7s" }} />
        </>)}
      </div>
      {hecha ? (
        <p className={s.leyenda}><span data-placebo="">Placebo: −2.1 % de media</span><span>Retatrutide: medias de −8.7 % a −24.2 %, según el grupo asignado</span></p>
      ) : <button type="button" className={s.boton} onClick={() => setHecha(true)}>Ver qué pasó</button>}
    </div>
  );
}

export function Frase({ a, f, fuentes }: { a: Afirmacion; f: FichaLab; fuentes: boolean }) {
  const sello = a.modelos.map((m, i) => (i ? minuscula(MODELO[m]) : MODELO[m])).join(" y ");
  return (
    <div className={s.fila}>
      {sello && <span className={s.sello}>{sello}</span>}
      <p><Abre trozos={a.trozos} /></p>
      <div role="note" className={s.nota} data-ve={fuentes ? "" : undefined} aria-label="Fuente">
        {a.citas.map((n) => { const r = f.fuentes[n - 1]; return <p key={n}>{r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.autores}, {r.anio}</a> : `${r.autores}, ${r.anio}`}<br />{r.medio}</p>; })}
        {a.palabras.length > 0 && <p>Cómo sabemos en quién: <q>{a.palabras[0]}</q></p>}
      </div>
    </div>
  );
}

export const Capa = ({ si, children }: { si: boolean; children: ReactNode }) => <div className={s.capa} data-abierta={si ? "" : undefined} inert={!si}><div>{children}</div></div>;

export function Ficha({ f }: { f: FichaLab }) {
  const [h, setH] = useState(0);
  const mec = f.afirmaciones.filter((a) => a.tipo === "mecanismo"), est = f.afirmaciones.filter((a) => a.tipo === "estudio" && !a.limite && !(a.seguridad && !a.modelos.length)), lim = f.afirmaciones.filter((a) => a.tipo === "estudio" && a.limite), adv = f.afirmaciones.filter((a) => a.seguridad && !a.modelos.length);
  const conN = est.filter((a) => a.n && a.n > 1 && a.modelos.includes("human"));
  return (
    <main id="contenido">
      <header className={`${s.portada} ${b.margen}`}><h1>¿Qué se sabe de <em>{f.nombre}</em>?</h1></header>
      <div className={s.dial}>
        <div className={b.margen} role="group" aria-label="Cuánto quieres leer">
          <span>Cuéntamelo</span>
          {HONDO.map((x, i) => <button key={x} type="button" aria-pressed={h === i} onClick={() => setH(i)}>{x}</button>)}
        </div>
      </div>
      <div className={`${s.cuerpo} ${b.margen}`}>
        <div className={s.fila}><p className={s.grande}><Abre trozos={f.resumenTrozos} /></p></div>
        <div className={s.fila}><p className={s.grande}>{f.hasta}. {f.falta}</p></div>
        {f.notas.length > 0 && <div className={s.fila}>{f.notas.map((n) => <p key={n}>{n}</p>)}</div>}
        {h === 0 && <div className={s.fila}><p><button type="button" className={b.seguir} onClick={() => setH(1)}>Quiero más detalle <span aria-hidden="true">↓</span></button></p></div>}
        <Capa si={h > 0}>
          {mec.length > 0 && <section className={s.bloque}><h2>¿Cómo actúa, según las fuentes?</h2>{mec.map((a) => <Frase key={a.id} a={a} f={f} fuentes={h === 2} />)}</section>}
          {est.length > 0 && (
            <section className={s.bloque}>
              <h2>¿Qué han encontrado los estudios?</h2>
              {est.map((a) => (
                <div key={a.id}>
                  <Frase a={a} f={f} fuentes={h === 2} />
                  {a.id === "reta-research-obesity-phase2" && <div className={s.fila}><Apuesta /></div>}
                </div>
              ))}
            </section>
          )}
          {conN.length > 0 && (
            <section className={s.bloque}>
              <h2>¿Cuántas personas participaron?</h2>
              <div className={s.fila}><div className={s.gente}>
                {conN.map((a) => <figure key={a.id}><figcaption><b>{a.n!.toLocaleString("es-MX")} personas.</b> {f.fuentes[a.citas[0] - 1].autores}, {f.fuentes[a.citas[0] - 1].anio}{a.fase ? `, fase ${a.fase}` : ""}. Cada punto es una.</figcaption><Gente n={a.n!} id={a.id} /></figure>)}
              </div></div>
            </section>
          )}
          {adv.length > 0 && <section className={s.bloque}><h2>¿Qué efectos adversos y límites señalan?</h2>{adv.map((a) => <Frase key={a.id} a={a} f={f} fuentes={h === 2} />)}</section>}
          <section className={s.bloque}>
            <h2>¿Qué no se sabe todavía?</h2>
            {lim.map((a) => <Frase key={a.id} a={a} f={f} fuentes={h === 2} />)}
            <div className={s.fila}><p>{lim.length ? "" : `${f.falta} `}Nada en esta página es una indicación ni una recomendación de uso en personas.</p></div>
          </section>
        </Capa>
        <Capa si={h === 2}>
          <section className={s.bloque}>
            <h2>¿De dónde sale todo esto?</h2>
            <ol className={s.fuentes}>{f.fuentes.map((r) => <li key={r.n}>{r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.titulo}</a> : r.titulo}<span>{r.autores}. {r.medio}, {r.anio}.</span></li>)}</ol>
          </section>
        </Capa>
      </div>
      <section className={`${s.siguiente} ${b.margen}`}>
        <h2>Podrías preguntarte ahora</h2>
        <ul>
          {f.vecinos.slice(0, 3).map((v) => <li key={v.slug}><Link href={ruta.compuesto("b", v.slug)}>¿Qué se sabe de {v.nombre}?</Link></li>)}
          <li><Link href={ruta.articulo("b")}>¿Qué es un péptido?</Link></li>
        </ul>
      </section>
    </main>
  );
}
