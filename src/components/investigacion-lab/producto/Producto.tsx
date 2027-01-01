"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useState, type MouseEvent, type ReactNode } from "react";

import { sale } from "../regreso";
import { ruta, type Variante } from "../tipos";
import s from "./producto.module.css";

const MG = ["5", "10", "15", "20", "30", "40", "60"];

export function Producto({ resumen }: { resumen: string }) {
  const q = useSearchParams(), router = useRouter();
  const v = (["a", "b", "c", "d"].includes(q.get("v") ?? "") ? q.get("v") : "a") as Variante;
  const [mg, setMg] = useState(() => (MG.includes(q.get("mg") ?? "") ? q.get("mg")! : "5"));
  const y = Number(q.get("y") ?? 0);
  /* back at the height they left from, before the first paint */
  useLayoutEffect(() => { if (y > 0) window.scrollTo({ top: y, behavior: "instant" }); }, [y]);
  useEffect(() => { if (y > 0) { const t = setTimeout(() => { if (Math.abs(window.scrollY - y) > 80 && window.scrollY < 40) window.scrollTo({ top: y, behavior: "instant" }); }, 120); return () => clearTimeout(t); } }, [y]);
  const destino = ruta.compuesto(v, "reta");
  const va = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
    sale({ slug: "reta", nombre: "Retatrutide", mg, y: Math.round(window.scrollY) }); router.push(destino);
  };
  const entrada: Record<Variante, ReactNode> = {
    a: (
      <Link className={s.puertaA} href={destino} onClick={va}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/investigacion-lab/tres-sol.webp" alt="" />
        <div><h2>Una cadena, tres receptores</h2><p>Retatrutide tiene su propia pieza en la sala de Metabolismo de Investigación.</p><span className={s.entrar}>Entrar a la sala <span aria-hidden="true">→</span></span></div>
      </Link>
    ),
    b: (
      <details className={s.puertaB} open={y > 0 || undefined}><summary>¿Qué se sabe de Retatrutide?</summary><p>{resumen}</p><Link href={destino} onClick={va}>Seguir preguntando en Investigación <span aria-hidden="true">→</span></Link></details>
    ),
    d: (
      <section className={s.puertaC}>
        <div><h2>Mira Retatrutide de cerca</h2><p>{resumen}</p><Link className={s.entrar} href={destino} onClick={va}>Acercarse <span aria-hidden="true">→</span></Link></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className={s.lente}><img src="/investigacion-lab/d-trio.webp" alt="" /></div>
      </section>
    ),
    c: (
      <section className={s.puertaC}>
        <div><h2>Acércate seis millones de veces</h2><p>Lo que hay en el vial se entiende a otra escala: la de un receptor en la membrana de una célula.</p><Link className={s.entrar} href={destino} onClick={va}>Ver Retatrutide de cerca <span aria-hidden="true">→</span></Link></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className={s.lente}><img src="/investigacion-lab/escala-acople.webp" alt="" /></div>
      </section>
    ),
  };
  return (
    <div className={s.raiz}>
      <header className={s.cabeza}><b>NEOGEN</b><span>Página de producto, versión simplificada para el prototipo</span></header>
      <main id="contenido">
        <div className={s.arriba}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.foto} src={`/images/products/reta/front-v3-reta-${mg}mg.webp`} alt={`Vial de Retatrutide, ${mg} mg`} />
          <div>
            <h1>Retatrutide</h1>
            <p>1 vial, {mg} mg</p>
            <div className={s.fuerzas} role="group" aria-label="Presentación">{MG.map((m) => <button key={m} type="button" aria-pressed={m === mg} onClick={() => setMg(m)}>{m} mg</button>)}</div>
            <p className={s.aviso}>Uso exclusivo en investigación. El precio y la compra se quedan en la página real.</p>
          </div>
        </div>
        {entrada[v]}
        <div className={s.abajo}><p>Aquí sigue la página de producto tal como está aprobada: presentaciones, calidad y envío.</p></div>
      </main>
    </div>
  );
}
