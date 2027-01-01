"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

import { hrefRegreso, LimpiaOrigen, useOrigen } from "../regreso";
import { ruta } from "../tipos";
import s from "./b.module.css";

/** THE THREAD: every question read in this visit, in the order it was read. It is the menu, the breadcrumb and the way back at once. */
interface Nudo { t: string; h: string }
const CLAVE = "neogen-lab-hilo"; const VACIO: Nudo[] = [];
let hilo: Nudo[] | null = null; const oyentes = new Set<() => void>();
const lee = (): Nudo[] => { if (!hilo) { try { hilo = JSON.parse(sessionStorage.getItem(CLAVE) ?? "[]") as Nudo[]; } catch { hilo = []; } } return hilo; };
function anuda(n: Nudo) {
  const v = lee(); const i = v.findIndex((x) => x.h === n.h);
  if (i >= 0 && i === v.length - 1) return;
  hilo = [...v.filter((x) => x.h !== n.h), n].slice(-8);
  try { sessionStorage.setItem(CLAVE, JSON.stringify(hilo)); } catch { /* this page only */ }
  oyentes.forEach((f) => f());
}

export function Marco({ aqui, children }: { aqui?: Nudo; children: ReactNode }) {
  const [origen] = useOrigen();
  const v = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, lee, () => VACIO);
  const lista = useRef<HTMLOListElement>(null);
  const t = aqui?.t, h = aqui?.h;
  useEffect(() => { if (t && h) anuda({ t, h }); }, [t, h]);
  useEffect(() => { const l = lista.current; if (l) l.scrollLeft = l.scrollWidth; }, [v]);
  return (
    <div className={s.raiz}>
      <LimpiaOrigen />
      <a href="#contenido" className="saltar">Ir al contenido</a>
      <header className={`${s.cabeza} ${s.margen}`}>
        <Link href={ruta.inicio("b")} className={s.marca}>NEOGEN <span>Investigación</span></Link>
        <nav aria-label="Investigación">
          {origen && <Link className={s.regreso} href={hrefRegreso(origen, "b")}><span aria-hidden="true">←&nbsp;</span>{origen.nombre}, {origen.mg} mg</Link>}
          <Link href={`${ruta.inicio("b")}#todas`}><span className={s.largo}>Todas las preguntas</span><span className={s.corto}>Preguntas</span></Link>
        </nav>
      </header>
      {children}
      <footer className={`${s.pie} ${s.margen}`}>
        <p>Uso exclusivo en investigación. Materiales destinados a trabajo de laboratorio. No son medicamentos, suplementos ni cosméticos, y no se venden para consumo ni para uso humano o veterinario.</p>
      </footer>
      {v.length > 0 && (
        <nav className={s.hilo} aria-label="Tu hilo de lectura">
          <b>Tu hilo</b>
          <ol ref={lista}>
            {v.map((n) => <li key={n.h}><Link href={n.h} aria-current={n.h === h ? "page" : undefined}>{n.t}</Link></li>)}
          </ol>
        </nav>
      )}
    </div>
  );
}
