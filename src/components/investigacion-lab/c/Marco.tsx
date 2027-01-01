"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";

import { hrefRegreso, LimpiaOrigen, useOrigen } from "../regreso";
import { ruta } from "../tipos";
import s from "./c.module.css";
import type { LineaC } from "./escalas";

const llano = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The frame of direction C. The instrument is the navigation; the list is the same content for whoever already knows the name. */
export function Marco({ lineas, niveles, fijo, children }: { lineas: LineaC[]; niveles: { id: string; nombre: string }[]; fijo?: boolean; children: ReactNode }) {
  const lista = useRef<HTMLDialogElement>(null); const [q, setQ] = useState(""); const [origen] = useOrigen();
  const qq = llano(q.trim());
  const ver = lineas.filter((l) => !qq || llano(`${l.nombre} ${l.pista} ${l.compuestos.map((c) => c.nombre).join(" ")}`).includes(qq));
  return (
    <div className={`${s.raiz} ${fijo ? s.fijo : ""}`}>
      {fijo && <style>{"body { overflow: hidden; }"}</style>}
      <LimpiaOrigen />
      <a href="#contenido" className="saltar">Ir al contenido</a>
      <header className={s.cabeza}>
        <Link href={ruta.inicio("c")} className={s.marca}>NEOGEN <span>Investigación</span></Link>
        <nav aria-label="Investigación">
          {origen && <Link className={`${s.tecla} ${s.regreso}`} href={hrefRegreso(origen, "c")}><span aria-hidden="true">←</span> {origen.nombre}, {origen.mg} mg</Link>}
          <button type="button" className={s.tecla} onClick={() => lista.current?.showModal()}>Buscar</button>
        </nav>
      </header>
      {children}
      {!fijo && <Pie />}
      <dialog ref={lista} className={s.indice} aria-label="Buscar en Investigación" onClick={(e) => e.target === lista.current && lista.current?.close()}>
        <div className={s.indiceCabeza}>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Un compuesto o un tema" aria-label="Buscar un compuesto o un tema" />
          <button type="button" className={s.tecla} onClick={() => lista.current?.close()} aria-label="Cerrar">✕</button>
        </div>
        <div className={s.indiceCuerpo}>
          {ver.length === 0 && <p>Nada con «{q}». Prueba con una palabra más corta.</p>}
          {ver.map((l) => (
            <section key={l.id}>
              <h3>{l.nombre}</h3>
              <p>{niveles.find((n) => n.id === l.nivel)?.nombre}. {l.pista}</p>
              <ul>{l.compuestos.filter((c) => !qq || !llano(l.compuestos.map((x) => x.nombre).join(" ")).includes(qq) || llano(c.nombre).includes(qq)).map((c) => <li key={c.slug}><Link href={ruta.compuesto("c", c.slug)} onClick={() => lista.current?.close()}>{c.nombre}</Link></li>)}</ul>
            </section>
          ))}
        </div>
        {fijo && <Pie />}
      </dialog>
    </div>
  );
}

function Pie() {
  return (
    <footer className={s.pie}>
      <p>Uso exclusivo en investigación. Materiales destinados a trabajo de laboratorio. No son medicamentos, suplementos ni cosméticos, y no se venden para consumo ni para uso humano o veterinario.</p>
      <p>Todas las imágenes son ilustraciones 3D, no micrografías. Los tamaños son aproximados.</p>
    </footer>
  );
}
