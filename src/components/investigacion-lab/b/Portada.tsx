"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";

import type { Trozo } from "../tipos";
import { Abre } from "./Abre";
import s from "./b.module.css";

export interface Tema { id: string; frase: string; cero: Trozo[]; estudios: Trozo[]; href: string; enlace: string }
export interface Pregunta { id: string; clase: "empezar" | "compuestos" | "lineas" | "palabras"; pregunta: string; respuesta: Trozo[]; href: string | null; enlace?: string; busca: string }

const NIVEL = { cero: "desde cero", estudios: "con los estudios delante" } as const;
const CLASES = { todas: "Todas", empezar: "Para empezar", compuestos: "Compuestos", lineas: "Qué se investiga", palabras: "Palabras" } as const;
const llano = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** A `<button>` is laid out as a box, so a long answer could not break across lines like the rest of the sentence, and left its comma behind. This one is text that acts as a button. */
function Hueco({ abierto, alTocar, children }: { abierto: boolean; alTocar: () => void; children: string }) {
  return (
    <span role="button" tabIndex={0} className={s.hueco} aria-expanded={abierto} aria-controls="opciones" onClick={alTocar}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alTocar(); } }}>{children}</span>
  );
}

/** The home page is one sentence. The reader finishes it, and the answer is already there. */
export function Portada({ temas }: { temas: Tema[] }) {
  const [tema, setTema] = useState(0);
  const [nivel, setNivel] = useState<keyof typeof NIVEL>("cero");
  const [abre, setAbre] = useState<"tema" | "nivel" | null>(null);
  const t = temas[tema];
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setAbre(null); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  return (
    <section className={`${s.portada} ${s.margen}`}>
      <h1 className={s.oracion}>
        <span>Quiero entender </span>
        <span><Hueco abierto={abre === "tema"} alTocar={() => setAbre(abre === "tema" ? null : "tema")}>{t.frase}</Hueco>, </span>
        <span><Hueco abierto={abre === "nivel"} alTocar={() => setAbre(abre === "nivel" ? null : "nivel")}>{NIVEL[nivel]}</Hueco>.</span>
      </h1>
      {abre && (
        <ul id="opciones" className={s.opciones} aria-label={abre === "tema" ? "Qué quieres entender" : "Por dónde empezar"}>
          {abre === "tema"
            ? temas.map((x, i) => <li key={x.id}><button type="button" aria-pressed={i === tema} onClick={() => { setTema(i); setAbre(null); }}>{x.frase}</button></li>)
            : (Object.keys(NIVEL) as (keyof typeof NIVEL)[]).map((n) => <li key={n}><button type="button" aria-pressed={n === nivel} onClick={() => { setNivel(n); setAbre(null); }}>{NIVEL[n]}</button></li>)}
        </ul>
      )}
      <div className={s.respuesta}>
        <div aria-live="polite">
          <p key={`${t.id}-${nivel}`}><Abre trozos={nivel === "cero" ? t.cero : t.estudios} /></p>
          <Link className={s.seguir} href={t.href}>{t.enlace} <span aria-hidden="true">→</span></Link>
        </div>
        <div className={s.consejo}><p>Cambia las palabras azules de la frase. Las subrayadas del texto se explican ahí mismo, sin salir de la página.</p></div>
      </div>
    </section>
  );
}

/** `?q=` fills the search, so a finished sentence can land on its own questions. */
export function Todas({ preguntas }: { preguntas: Pregunta[] }) {
  const q = useSearchParams().get("q") ?? "";
  return <Indice key={q} inicial={q} preguntas={preguntas} />;
}

export function Indice({ preguntas, inicial = "" }: { preguntas: Pregunta[]; inicial?: string }) {
  const [q, setQ] = useState(inicial); const [clase, setClase] = useState<keyof typeof CLASES>("todas");
  const [abierta, setAbierta] = useState<string | null>(null); const [tope, setTope] = useState(18);
  const qq = useDeferredValue(llano(q.trim()));
  const ver = useMemo(() => {
    const v = preguntas.filter((p) => (clase === "todas" || p.clase === clase) && (!qq || qq.split(/\s+/).every((w) => p.busca.includes(w))));
    return qq ? v.sort((a, b) => Number(llano(b.pregunta).includes(qq)) - Number(llano(a.pregunta).includes(qq))) : v;
  }, [preguntas, clase, qq]);
  return (
    <section className={`${s.todas} ${s.margen}`} id="todas" aria-labelledby="todas-titulo">
      <div className={s.buscar}>
        <h2 id="todas-titulo">Todas las preguntas</h2>
        <input className={s.campo} type="search" value={q} onChange={(e) => { setQ(e.target.value); setTope(18); }} placeholder="Busca: receptor, GHK, placebo" aria-label="Buscar entre las preguntas" />
        <div className={s.filtros} role="group" aria-label="Tipo de pregunta">
          {(Object.keys(CLASES) as (keyof typeof CLASES)[]).map((c) => <button key={c} type="button" aria-pressed={clase === c} onClick={() => { setClase(c); setTope(18); }}>{CLASES[c]}</button>)}
        </div>
        <p className={s.cuenta} aria-live="polite">{ver.length === 1 ? "1 pregunta" : `${ver.length} preguntas`}</p>
      </div>
      <div>
        {ver.length === 0 && <p>Nada con «{q}». Prueba con el nombre de un compuesto o con una palabra más corta.</p>}
        <ul className={s.lista}>
          {ver.slice(0, tope).map((p) => {
            const si = abierta === p.id;
            return (
              <li key={p.id}>
                <button type="button" className={s.pregunta} aria-expanded={si} aria-controls={`r-${p.id}`} onClick={() => setAbierta(si ? null : p.id)}>{p.pregunta}<i aria-hidden="true">+</i></button>
                <div id={`r-${p.id}`} className={s.contesta} data-abierta={si ? "" : undefined} inert={!si}>
                  <div><p><Abre trozos={p.respuesta} /></p>{p.href && <p><Link className={s.seguir} href={p.href}>{p.enlace} <span aria-hidden="true">→</span></Link></p>}</div>
                </div>
              </li>
            );
          })}
        </ul>
        {ver.length > tope && <button type="button" className={s.mas} onClick={() => setTope(tope + 30)}>Ver más preguntas</button>}
      </div>
    </section>
  );
}
