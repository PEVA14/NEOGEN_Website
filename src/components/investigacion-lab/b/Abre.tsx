"use client";

import { Fragment, useState } from "react";

import type { Trozo } from "../tipos";
import s from "./b.module.css";

/**
 * THE TEXT THAT OPENS. A word the glossary defines is underlined; touching it
 * writes its definition into the sentence, right after the word, and the
 * paragraph makes room. Nobody is sent to another page to understand this one.
 */
export function Abre({ trozos }: { trozos: Trozo[] }) {
  const [abiertas, setAbiertas] = useState<ReadonlySet<string>>(new Set());
  const cambia = (id: string) => setAbiertas((v) => { const n = new Set(v); if (!n.delete(id)) n.add(id); return n; });
  return (
    <>
      {trozos.map((t, i) =>
        t.termino ? (
          <Fragment key={i}>
            <button type="button" className={s.palabra} aria-expanded={abiertas.has(t.termino.id)} onClick={() => cambia(t.termino!.id)}>{t.texto}</button>
            <span aria-live="polite">{abiertas.has(t.termino.id) && <Escrita texto={t.termino.definicion} />}</span>
          </Fragment>
        ) : <Fragment key={i}>{t.texto}</Fragment>,
      )}
    </>
  );
}

/** Lower-cases only the opening article or noun, never an acronym. */
const baja = (t: string) => (/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);

function Escrita({ texto }: { texto: string }) {
  const palabras = ` (${baja(texto).replace(/\.$/, "")})`.split(" ");
  return <span className={s.abierto}>{palabras.map((p, i) => <span key={i} style={{ animationDelay: `${Math.min(i * 16, 600)}ms` }}>{p}{i < palabras.length - 1 ? " " : ""}</span>)}</span>;
}
