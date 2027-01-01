"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { Indice, type Pregunta } from "../b/Portada";
import { hrefRegreso, LimpiaOrigen, useOrigen } from "../regreso";
import { ruta } from "../tipos";
import s from "./d.module.css";

export type Luz = "dia" | "noche" | "papel";
/** The header is written on whatever is behind it, so it has to know how much light there is. */
export const ponLuz = (l: Luz) => { const r = document.getElementById("raiz-d"); if (r && r.dataset.luz !== l) r.dataset.luz = l; };
export const abreBuscar = () => window.dispatchEvent(new Event("neogen-buscar"));

export function Marco({ preguntas, luz, children }: { preguntas: Pregunta[]; luz: Luz; children: ReactNode }) {
  const [origen] = useOrigen();
  return (
    <div className={s.raiz} id="raiz-d" data-luz={luz}>
      <LimpiaOrigen />
      <a href="#contenido" className="saltar">Ir al contenido</a>
      <header className={s.cabeza}>
        <Link href={ruta.inicio("d")} className={s.marca}>NEOGEN <span>Investigación</span></Link>
        <nav aria-label="Investigación">
          {origen && <Link className={`${s.tecla} ${s.regreso}`} href={hrefRegreso(origen, "d")}><span aria-hidden="true">←</span> {origen.nombre}<span className="solo-lector">, volver al producto de</span> {origen.mg} mg</Link>}
          <button type="button" className={s.tecla} onClick={abreBuscar}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" /><path d="M13 13l4.5 4.5" /></svg>Buscar</button>
        </nav>
      </header>
      {children}
      <footer className={s.pie}>
        <p>Uso exclusivo en investigación. Materiales destinados a trabajo de laboratorio. No son medicamentos, suplementos ni cosméticos, y no se venden para consumo ni para uso humano o veterinario.</p>
        <p>Las imágenes son ilustraciones 3D, no micrografías. Los tamaños son aproximados.</p>
      </footer>
      <Suspense><Buscador preguntas={preguntas} /></Suspense>
    </div>
  );
}

/** B's questions, one key away from any page. `?q=` opens them already filled, so a finished sentence can land on its own. */
function Buscador({ preguntas }: { preguntas: Pregunta[] }) {
  const d = useRef<HTMLDialogElement>(null); const q = useSearchParams().get("q"); const aqui = usePathname(), router = useRouter(); const [visto, setVisto] = useState(0);
  const abre = useCallback(() => { const x = d.current; if (!x) return; setVisto((v) => v + 1); if (!x.open) x.showModal(); requestAnimationFrame(() => x.querySelector<HTMLInputElement>("input")?.focus()); }, []);
  useEffect(() => { window.addEventListener("neogen-buscar", abre); return () => window.removeEventListener("neogen-buscar", abre); }, [abre]);
  useEffect(() => { if (q !== null && !d.current?.open) d.current?.showModal(); }, [q]);
  useEffect(() => { const x = d.current; return () => { if (x?.open) x.close(); }; }, [aqui]);
  const cierra = () => { if (q !== null) router.replace(aqui, { scroll: false }); };
  return (
    <dialog ref={d} className={s.buscador} aria-label="Buscar en Investigación" onClose={cierra} onClick={(e) => { if (e.target === d.current || (e.target as HTMLElement).closest("a")) d.current?.close(); }}>
      <div className={s.buscadorCabeza}><button type="button" className={s.cierra} onClick={() => d.current?.close()} aria-label="Cerrar la búsqueda">✕</button></div>
      <Indice key={`${q ?? ""}-${visto}`} inicial={q ?? ""} preguntas={preguntas} />
    </dialog>
  );
}
