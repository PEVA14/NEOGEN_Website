"use client";

import Link from "next/link";

import { Portada, type Tema } from "../b/Portada";
import { ruta, type Nota } from "../tipos";
import s from "./d.module.css";
import { abreBuscar } from "./Marco";

/** After the last picture the page is white and made for reading: the sentence you finish, every question, and the first visit. */
export function Lectura({ temas, notas, cuantas }: { temas: Tema[]; notas: Nota[]; cuantas: number }) {
  return (
    <div className={s.lectura} id="lectura">
      <Portada temas={temas} />
      <div className={s.barra}><button type="button" onClick={abreBuscar}>Busca entre {cuantas} preguntas <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" /><path d="M13 13l4.5 4.5" /></svg></button></div>
      <section className={s.visita}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local plate, already sized */}
        <Link href={ruta.articulo("d")} aria-label="¿Qué es un péptido?" tabIndex={-1}><img src="/investigacion-lab/escala-acople.webp" alt="" loading="lazy" /></Link>
        <div>
          <h2>¿Primera vez aquí? Construye un péptido.</h2>
          <p>Empieza con una sola pieza y termina dentro de un receptor. Sin saber nada antes.</p>
          <Link className={s.entrar} href={ruta.articulo("d")}>Empezar <span aria-hidden="true">→</span></Link>
          <ul className={s.notas}>{notas.filter((n) => n.slug !== "que-es-un-peptido").map((n) => <li key={n.slug}><details><summary>{n.titulo}</summary><p>{n.resumen}</p></details></li>)}</ul>
        </div>
      </section>
    </div>
  );
}
