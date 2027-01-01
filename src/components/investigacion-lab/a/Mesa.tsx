"use client";

import Link from "next/link";
import { useState } from "react";

import { ruta, type Nota, type Termino } from "../tipos";
import s from "./a.module.css";

/** After the walk, the table: one thing to begin with, three to keep, and every word the rooms use. */
export function Mesa({ notas, terminos }: { notas: Nota[]; terminos: Termino[] }) {
  const [t, setT] = useState(terminos.find((x) => x.id === "receptor") ?? terminos[0]);
  return (
    <div className={s.mesa} id="lectura">
      <section className={s.invita}>
        <Link href={ruta.articulo("a")} aria-label="Visita guiada: ¿Qué es un péptido?">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- local plate, already sized */}
            <img src="/investigacion-lab/visita-1.webp" alt="" loading="lazy" />
          </figure>
        </Link>
        <div>
          <h2>¿Primera vez aquí? Seis piezas sobre una mesa.</h2>
          <p>Una visita guiada que empieza con un solo aminoácido y termina frente a un receptor. Sin saber nada antes.</p>
          <Link className={s.entrar} href={ruta.articulo("a")}>Hacer la visita</Link>
          <ul className={s.notas}>
            {notas.filter((n) => n.slug !== "que-es-un-peptido").map((n) => (
              <li key={n.slug}><details><summary>{n.titulo}</summary><p>{n.resumen}</p></details></li>
            ))}
          </ul>
        </div>
      </section>
      <section className={s.palabras} id="palabras">
        <div className={s.definicion} aria-live="polite">
          <h2>Las palabras de la sala</h2>
          <div><h3>{t.nombre}</h3><p>{t.definicion}</p></div>
        </div>
        <ul className={s.nube}>
          {terminos.map((x) => (
            <li key={x.id}><button type="button" aria-pressed={x.id === t.id} onClick={() => setT(x)}>{x.nombre}</button></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
