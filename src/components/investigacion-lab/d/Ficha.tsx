"use client";

import Link from "next/link";
import { useState } from "react";

import { Hilo } from "../a/Ficha";
import { LUCES } from "../a/Obra";
import { Abre } from "../b/Abre";
import b from "../b/b.module.css";
import { Capa, Frase, Gente, HONDO } from "../b/Ficha";
import fb from "../b/ficha.module.css";
import { MODELO, QUE_SIGNIFICA, ruta, type FichaLab, type Modelo } from "../tipos";
import s from "./ficha.module.css";
import { Luz } from "./Luz";

const MODELOS: Modelo[] = ["cell", "animal", "human"];
/** Where each receptor stands in `d-trio`, as a fraction of the picture. */
const LUGAR = [0.235, 0.497, 0.767];

/** The picture, and for Retatrutide the lens that goes to one of its three receptors. */
function Obra({ f, imagen, pie, sala }: { f: FichaLab; imagen: string; pie: string; sala: string }) {
  const [cual, setCual] = useState<number | null>(null);
  const esReta = f.slug === "reta", l = cual === null ? null : LUCES[cual];
  return (
    <section className={s.obra} aria-label={f.nombre}>
      <div className={s.lente} data-trio={esReta ? "" : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element -- scaled as a lens; one file */}
        <img src={`/investigacion-lab/${imagen}.webp`} alt={esReta ? "Tres receptores en una membrana, con un péptido azul en cada uno. Ilustración." : ""} fetchPriority="high"
          style={cual === null ? undefined : { transform: `translateX(${(0.5 - LUGAR[cual]) * 2.1 * 100}%) scale(2.1)` }} />
      </div>
      <div className={s.velo} />
      <div className={s.nombre}>
        <Link className={s.sala} href={`${ruta.inicio("d")}#sala-${f.sala}`}><span aria-hidden="true">←</span> {sala}</Link>
        <h1>{f.nombre}</h1>
        <div aria-live="polite" className={s.dicho}>
          {l ? <><h2>{l.nombre}</h2>{l.texto.map((t) => <p key={t}>{t}</p>)}<p className={s.pie}>Coskun y otros, 2022. Células y ratones.</p></>
            : <><p><Abre trozos={f.resumenTrozos} /></p>{esReta && <p>Un receptor reconoce una molécula concreta y responde al unirse a ella. Este péptido activa tres.</p>}</>}
        </div>
        {esReta && (
          <div className={s.luces} role="group" aria-label="Acercarse a un receptor">
            <button type="button" aria-pressed={cual === null} onClick={() => setCual(null)}>Los tres</button>
            {LUCES.map((x, i) => <button key={x.id} type="button" aria-pressed={cual === i} onClick={() => setCual(i)}>{x.corto}</button>)}
          </div>
        )}
      </div>
      <p className={s.pieImagen}>{pie}</p>
    </section>
  );
}

/**
 * B's guess, answered with A's threads. The reader's own thread grows a bead for
 * each point while they decide; then the real ones are hung beside it, with the
 * placebo first. Same figures as both originals.
 */
function Apuesta() {
  const [v, setV] = useState(12); const [hecha, setHecha] = useState(false);
  return (
    <div className={s.apuesta}>
      <div className={s.pregunta}>
        <p aria-live="polite">{hecha
          ? `${v <= 4 ? "Muy cerca. " : ""}El grupo con placebo bajó 2.1 % en promedio. Sin ese dato, cualquier otro número parece más grande de lo que es.`
          : "Antes de ver el resultado: a las 48 semanas, ¿cuánto crees que bajó de peso, en promedio, el grupo que recibió placebo?"}</p>
        {!hecha && <>
          <input type="range" min={0} max={25} step={1} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Tu estimación del cambio de peso con placebo, en porcentaje" aria-valuetext={`menos ${v} por ciento`} />
          <button type="button" className={s.boton} onClick={() => setHecha(true)}>Ver qué pasó</button>
        </>}
        <p className={s.menor}>Cada cuenta es un punto porcentual de cambio medio de peso corporal. Un resultado de fase 2 todavía es exploratorio.</p>
      </div>
      <div className={s.riel} data-hecha={hecha ? "" : undefined}>
        <figure data-mia=""><Hilo valor={v} color="yeso" /><figcaption><b>−{v} %</b>{hecha ? "lo que dijiste" : "tu estimación, con placebo"}</figcaption></figure>
        {hecha && <>
          <figure><Hilo valor={2.1} color="yeso" /><figcaption><b>−2.1 %</b>con placebo</figcaption></figure>
          <figure><Hilo valor={8.7} color="azul" /><figcaption><b>−8.7 %</b>el grupo con retatrutide que menos cambió</figcaption></figure>
          <figure><Hilo valor={24.2} color="azul" /><figcaption><b>−24.2 %</b>el grupo con retatrutide que más cambió</figcaption></figure>
        </>}
      </div>
    </div>
  );
}

/** A's three shelves, seen at a glance: who the cited results were found in, and which shelf is empty. */
function EnQuien({ f }: { f: FichaLab }) {
  return (
    <section className={s.quien} aria-labelledby="en-quien">
      <h2 id="en-quien">Lo que se ha visto, y en quién</h2>
      <ul>
        {MODELOS.map((m) => {
          const n = f.afirmaciones.filter((a) => a.modelos.includes(m)).length;
          return <li key={m} data-vacia={n ? undefined : ""}><h3>{MODELO[m]}</h3><p className={s.cuantos}>{n ? <><b>{n}</b> {n === 1 ? "resultado citado" : "resultados citados"}</> : f.vacia[m]}</p><p className={s.menor}>{QUE_SIGNIFICA[m]}</p></li>;
        })}
      </ul>
    </section>
  );
}

export function Ficha({ f, imagen, pie, sala }: { f: FichaLab; imagen: string; pie: string; sala: string }) {
  const [h, setH] = useState(0);
  const de = (q: (a: FichaLab["afirmaciones"][number]) => boolean) => f.afirmaciones.filter(q);
  const mec = de((a) => a.tipo === "mecanismo"), est = de((a) => a.tipo === "estudio" && !a.limite && !(a.seguridad && !a.modelos.length)), lim = de((a) => a.tipo === "estudio" && Boolean(a.limite)), adv = de((a) => a.seguridad && !a.modelos.length);
  const conN = est.filter((a) => a.n && a.n > 1 && a.modelos.includes("human")), fuentes = h === 2;
  return (
    <main id="contenido">
      <Luz />
      <Obra f={f} imagen={imagen} pie={pie} sala={sala} />
      <div className={s.lectura} id="lectura" >
        <div className={`${fb.dial} ${s.dial}`}>
          <div className={b.margen} role="group" aria-label="Cuánto quieres leer">
            <span>Cuéntamelo</span>
            {HONDO.map((x, i) => <button key={x} type="button" aria-pressed={h === i} onClick={() => setH(i)}>{x}</button>)}
          </div>
        </div>
        <div className={`${fb.cuerpo} ${b.margen} ${s.cuerpo}`}>
          <div className={s.frase}><p>{f.hasta}.</p><p>{f.falta}</p>{f.notas.map((n) => <p key={n} className={s.aviso}>{n}</p>)}</div>
          <EnQuien f={f} />
          {h === 0 && <p className={s.mas}><button type="button" className={s.boton} onClick={() => setH(1)}>Quiero más detalle</button></p>}
          <Capa si={h > 0}>
            {mec.length > 0 && <section className={fb.bloque}><h2>¿Cómo actúa, según las fuentes?</h2>{mec.map((a) => <Frase key={a.id} a={a} f={f} fuentes={fuentes} />)}</section>}
            {est.length > 0 && (
              <section className={fb.bloque}>
                <h2>¿Qué han encontrado los estudios?</h2>
                {est.map((a) => <div key={a.id}><Frase a={a} f={f} fuentes={fuentes} />{a.id === "reta-research-obesity-phase2" && <Apuesta />}</div>)}
              </section>
            )}
            {conN.length > 0 && (
              <section className={fb.bloque}>
                <h2>¿Cuántas personas participaron?</h2>
                <div className={fb.fila}><div className={fb.gente}>
                  {conN.map((a) => <figure key={a.id}><figcaption><b>{a.n!.toLocaleString("es-MX")} personas.</b> {f.fuentes[a.citas[0] - 1].autores}, {f.fuentes[a.citas[0] - 1].anio}{a.fase ? `, fase ${a.fase}` : ""}. Cada punto es una.</figcaption><Gente n={a.n!} id={a.id} /></figure>)}
                </div></div>
              </section>
            )}
            {adv.length > 0 && <section className={fb.bloque}><h2>¿Qué efectos adversos y límites señalan?</h2>{adv.map((a) => <Frase key={a.id} a={a} f={f} fuentes={fuentes} />)}</section>}
            <section className={fb.bloque}>
              <h2>¿Qué no se sabe todavía?</h2>
              {lim.map((a) => <Frase key={a.id} a={a} f={f} fuentes={fuentes} />)}
              {!lim.length && <div className={fb.fila}><p>{f.falta}</p></div>}
            </section>
          </Capa>
          <Capa si={fuentes}>
            <section className={fb.bloque}>
              <h2>¿De dónde sale todo esto?</h2>
              <ol className={fb.fuentes}>{f.fuentes.map((r) => <li key={r.n}>{r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.titulo}</a> : r.titulo}<span>{r.autores}. {r.medio}, {r.anio}.</span></li>)}</ol>
            </section>
          </Capa>
          <p className={s.nada}>Nada en esta página es una indicación ni una recomendación de uso en personas.</p>
        </div>
        <section className={`${fb.siguiente} ${b.margen}`}>
          <h2>Podrías preguntarte ahora</h2>
          <ul>
            {f.vecinos.slice(0, 3).map((v) => <li key={v.slug}><Link href={ruta.compuesto("d", v.slug)}>¿Qué se sabe de {v.nombre}?</Link></li>)}
            <li><Link href={ruta.articulo("d")}>¿Qué es un péptido?</Link></li>
          </ul>
        </section>
      </div>
    </main>
  );
}
