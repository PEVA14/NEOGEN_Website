"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { minuscula, QUE_SIGNIFICA, ruta, type Afirmacion, type FichaLab, type Modelo } from "../tipos";
import s from "./ficha.module.css";

type Carril = "molecula" | Modelo;
const ORDEN: Carril[] = ["molecula", "cell", "animal", "human"];
const NOMBRE: Record<Carril, string> = { molecula: "Molécula", cell: "Células", animal: "Animales", human: "Personas" };
const FONDO: Record<Carril, string | null> = { molecula: "acople", cell: "celulas", animal: "tejido", human: null };

/** One grey sphere per participant, lit like the rest of the instrument and packed at random, the same way every time. Grouped by study, never by result. */
function Gente({ grupos }: { grupos: number[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!;
    const pinta = () => {
      const d = Math.min(2, devicePixelRatio), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
      c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
      let semilla = 7; const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
      const todos = grupos.reduce((a, b) => a + b, 0), chico = w < 300, alto = h * (chico ? 0.42 : 0.38), arriba = h * (chico ? 0.34 : 0.13);
      const area = (w * alto) / Math.max(1, todos), r = Math.max(1.6, Math.min(15, Math.sqrt(area) * 0.4));
      let desde = 0;
      for (const n of grupos) {
        const ancho = (w * n) / todos, puestos: [number, number][] = [];
        for (let i = 0; i < n; i++) {
          let mejor: [number, number] = [0, 0], lejos = -1;
          for (let k = 0; k < 14; k++) {
            const p: [number, number] = [desde + r * 1.6 + azar() * Math.max(1, ancho - r * 3.2 - (chico ? 0 : 14)), arriba + azar() * alto];
            let m = 1e9; for (const q of puestos) { const e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (e < m) m = e; }
            if (m > lejos) { lejos = m; mejor = p; }
          }
          puestos.push(mejor);
        }
        puestos.sort((a, b) => a[1] - b[1]);
        for (const [px, py] of puestos) {
          const q = r * (0.75 + (0.5 * (py - arriba)) / alto), g = x.createRadialGradient(px - q * 0.35, py - q * 0.45, q * 0.1, px, py, q);
          g.addColorStop(0, "#e9ecf1"); g.addColorStop(0.55, "#8b929d"); g.addColorStop(1, "#2a2e35");
          x.fillStyle = g; x.beginPath(); x.arc(px, py, q, 0, 6.2832); x.fill();
        }
        desde += ancho;
      }
    };
    let t: ReturnType<typeof setTimeout> | undefined; const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(pinta, c.width > 300 ? 120 : 0); }); ro.observe(c);
    return () => { clearTimeout(t); ro.disconnect(); };
  }, [grupos]);
  return <canvas ref={ref} className={s.gente} role="img" aria-label={`${grupos.reduce((a, b) => a + b, 0)} esferas, una por participante`} />;
}

export function Ficha({ f }: { f: FichaLab }) {
  const de: Record<Carril, Afirmacion[]> = { molecula: f.afirmaciones.filter((a) => a.modelos.length === 0 && !a.seguridad), cell: [], animal: [], human: [] };
  for (const a of f.afirmaciones) for (const m of a.modelos) de[m].push(a);
  const adversos = f.afirmaciones.filter((a) => a.modelos.length === 0 && a.seguridad);
  const conN = de.human.filter((a) => a.n && a.n > 1);
  const [grupos] = useState(() => conN.map((a) => a.n!));
  const ultimo = [...ORDEN].reverse().find((c) => de[c].length) ?? "molecula";
  const [abierto, setAbierto] = useState<Carril>(ultimo);
  const cuenta = (c: Carril) => (c === "molecula" ? "Qué se describe" : de[c].length ? `${de[c].length} ${de[c].length === 1 ? "texto" : "textos"}` : "Ningún texto");
  const sinDibujo = f.slug === "l-carnitine" ? "Son 911 participantes sumados de nueve ensayos, así que no los dibujamos como un solo grupo."
    : f.slug === "melanotan-2" ? "Es el caso de una sola persona. No permite generalizar."
    : de.human.every((a) => a.revision) ? "Es una revisión de varios estudios, así que no dibujamos a sus participantes como un solo grupo."
    : "El texto de la ficha no dice cuántas personas participaron, así que no las dibujamos.";
  const peso = f.slug === "reta";
  return (
    <main id="contenido">
      <div className={s.portada}>
        <div className={s.nombre}><h1>{f.nombre}</h1><p>{f.resumen}</p></div>
        <div className={s.sombra} />
        <ul className={s.carriles}>
          {ORDEN.map((c) => {
            const si = abierto === c, vacio = c !== "molecula" && de[c].length === 0;
            return (
              <li key={c} className={s.carril} data-abierto={si ? "" : undefined} data-vacio={vacio ? "" : undefined} data-sola={vacio || (c === "human" && !grupos.length) ? "" : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a wall texture, cropped by its lane */}
                {FONDO[c] && <img className={s.fondo} src={`/investigacion-lab/escala-${FONDO[c]}.webp`} alt="" />}
                {c === "human" && grupos.length > 0 && <Gente grupos={grupos} />}
                <button type="button" className={s.boton} aria-expanded={si} onClick={() => setAbierto(c)}><span>{NOMBRE[c]}<small>{cuenta(c)}</small></span></button>
                {si && (
                  <div className={s.contenido}>
                    <h2>{NOMBRE[c]}</h2>
                    {c === "molecula" ? (<>
                      <p className={s.que}>{f.lineasTexto.length ? `Se estudia en: ${f.lineasTexto.map((l) => minuscula(l.nombre)).join(", ")}.` : "Qué es y cómo se describe."}</p>
                      {de.molecula.length === 0 && <p>Todo lo que citamos sobre esta molécula dice en quién se vio. Está en los carriles de al lado.</p>}
                    </>) : <p className={s.que}>{vacio ? f.vacia[c].replace("Vacía. ", "") : QUE_SIGNIFICA[c]}</p>}
                    {c === "human" && conN.length > 0 && <p>Cada esfera es una persona: {conN.map((a) => `${a.n!.toLocaleString("es-MX")} en ${f.fuentes[a.citas[0] - 1].autores} (${f.fuentes[a.citas[0] - 1].anio})`).join(" y ")}.</p>}
                    {c === "human" && de.human.length > 0 && conN.length === 0 && <p>{sinDibujo}</p>}
                    {de[c].map((a) => <p key={a.id}>{a.texto} {a.citas.map((n) => <a key={n} className={s.cita} href={`#fuente-${n}`}>{f.fuentes[n - 1].autores}, {f.fuentes[n - 1].anio}</a>)}</p>)}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className={s.cuerpo}>
        <section>
          <h2>Hasta aquí llega la evidencia</h2>
          <div><p>{f.hasta}. {f.falta}</p>{f.notas.map((n) => <p key={n}>{n}</p>)}<p className={s.nota}>Nada en esta página es una indicación ni una recomendación de uso en personas.</p></div>
        </section>
        {adversos.length > 0 && (
          <section>
            <h2>Efectos adversos y límites</h2>
            <div>{adversos.map((a) => <p key={a.id}>{a.texto} {a.citas.map((n) => <a key={n} className={s.cita} href={`#fuente-${n}`}>{f.fuentes[n - 1].corto}, {f.fuentes[n - 1].anio}</a>)}</p>)}</div>
          </section>
        )}
        {peso && (
          <section>
            <h2>Cambio medio de peso a las 48 semanas</h2>
            <div>
              <div className={s.barras}>
                <div data-placebo="">Placebo: −2.1 %<i style={{ "--de": "0%", "--largo": `${(2.1 / 25) * 100}%` } as React.CSSProperties} /></div>
                <div>Retatrutide, según el grupo asignado: de −8.7 % a −24.2 %<i style={{ "--de": `${(8.7 / 25) * 100}%`, "--largo": `${((24.2 - 8.7) / 25) * 100}%` } as React.CSSProperties} /></div>
              </div>
              <p className={s.nota}>Ensayo de fase 2 en 338 adultos con obesidad, o con sobrepeso y al menos una condición relacionada con el peso. La escala va de 0 a −25 %. <a className={s.cita} href={`#fuente-${f.afirmaciones.find((a) => a.n === 338)!.citas[0]}`}>Ver la fuente</a></p>
            </div>
          </section>
        )}
        <section>
          <h2>Las fuentes</h2>
          <ol className={s.fuentes}>{f.fuentes.map((r) => <li key={r.n} id={`fuente-${r.n}`}>{r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.titulo}</a> : r.titulo}<span>{r.autores}. {r.medio}, {r.anio}.</span></li>)}</ol>
        </section>
        <section>
          <h2>Cerca de aquí</h2>
          <ul className={s.seguir}>
            {f.vecinos.slice(0, 3).map((v) => <li key={v.slug}><Link href={ruta.compuesto("c", v.slug)}>{v.nombre}<small>{v.porque}</small></Link></li>)}
            <li><Link href={`${ruta.inicio("c")}#receptor`}>Ver un receptor de cerca<small>Volver al recorrido por escalas</small></Link></li>
          </ul>
        </section>
      </div>
    </main>
  );
}
