"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { hrefRegreso, LimpiaOrigen, useOrigen } from "../regreso";
import { ruta } from "../tipos";
import s from "./a.module.css";

export interface Cuarto { id: string; nombre: string; detalle: string; href: string; ancho?: 3 | 4 }

/** The frame of direction A: no menu of sections, a floor plan. */
export function Marco({ cuartos, aqui, fija, children }: { cuartos: Cuarto[]; aqui?: string; fija?: boolean; children: ReactNode }) {
  const plano = useRef<HTMLDialogElement>(null);
  const [origen] = useOrigen();
  return (
    <div className={s.raiz}>
      <LimpiaOrigen />
      <a href="#contenido" className="saltar">Ir al contenido</a>
      <header className={s.cabeza} data-fija={fija ? "" : undefined}>
        <Link href={ruta.inicio("a")} className={s.marca}>NEOGEN <span>Investigación</span></Link>
        <nav aria-label="Investigación">
          {origen && (
            <Link className={`${s.tecla} ${s.regreso}`} href={hrefRegreso(origen, "a")}>
              <span aria-hidden="true">←</span> {origen.nombre}<span className="solo-lector">, volver al producto de</span> {origen.mg} mg
            </Link>
          )}
          <button type="button" className={s.tecla} onClick={() => plano.current?.showModal()}>Plano</button>
        </nav>
      </header>
      {children}
      <dialog ref={plano} className={s.plano} aria-labelledby="plano-titulo" onClick={(e) => e.target === plano.current && plano.current?.close()}>
        <div className={s.planoCabeza}>
          <h2 id="plano-titulo">Plano de Investigación</h2>
          <button type="button" className={s.paso} onClick={() => plano.current?.close()} aria-label="Cerrar el plano">✕</button>
        </div>
        <div className={s.planta}>
          {cuartos.map((c) => (
            <Link key={c.id} href={c.href} className={s.cuarto} data-ancho={c.ancho} aria-current={c.id === aqui ? "location" : undefined} onClick={() => plano.current?.close()}>
              <b>{c.nombre}</b>
              <span>{c.detalle}</span>
            </Link>
          ))}
        </div>
      </dialog>
      <footer className={s.pie}>
        <p>Uso exclusivo en investigación. Materiales destinados a trabajo de laboratorio. No son medicamentos, suplementos ni cosméticos, y no se venden para consumo ni para uso humano o veterinario.</p>
        <p>Las esculturas son esquemas, no estructuras medidas.</p>
      </footer>
    </div>
  );
}
