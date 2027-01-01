"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import s from "./articulo.module.css";

/** The same approved script as the other two directions, told by one molecule. */
const PASOS: { titulo: string; texto: string; letras?: string }[] = [
  { titulo: "Empieza con una pieza.", texto: "Esto representa un aminoácido: una molécula pequeña. Veinte distintos son las piezas con las que se construyen los péptidos y las proteínas." },
  { titulo: "Tres, en orden.", letras: "Glicina, histidina, lisina", texto: "Unidas una tras otra ya son un péptido, y tiene nombre: GHK." },
  { titulo: "Cambia la primera.", letras: "Alanina, histidina, lisina", texto: "Es otra molécula, con otro nombre: AHK. El orden de las piezas es la identidad de un péptido." },
  { titulo: "Sigue añadiendo.", texto: "Con unas pocas decenas de piezas sigue siendo un péptido. Es lo bastante corto para producirlo de forma reproducible en un laboratorio." },
  { titulo: "Con cientos, es una proteína.", texto: "La gris también es una sola cadena. Se pliega sobre sí misma. La diferencia con el péptido azul es, sobre todo, de tamaño." },
  { titulo: "Y se encuentran.", texto: "Un receptor es una proteína. Los de esta familia cruzan la membrana siete veces y dejan un hueco. Cuando la molécula que reconocen entra en él, la célula responde. Por eso se estudian los péptidos." },
];

export function Articulo() {
  const caja = useRef<HTMLDivElement>(null), pasos = useRef<HTMLDivElement>(null); const quieto = useReducedMotion(); const [sin, setSin] = useState(false);
  useEffect(() => {
    let vivo = true, motor: { pon: (z: number) => void; fuera: () => void } | null = null;
    /** Each text holds the screen while its moment is complete; the change happens in the gap between two texts. */
    const mide = () => {
      const hs = [...(pasos.current?.children ?? [])] as HTMLElement[], vh = window.innerHeight; let z = 0;
      hs.forEach((h, i) => { if (!i) return; const t = h.getBoundingClientRect().top / vh; z += Math.min(1, Math.max(0, (0.95 - t) / 0.85)); });
      motor?.pon(z);
    };
    void import("./Molecula").then(({ monta }) => { if (!vivo || !caja.current) return; motor = monta(caja.current, quieto); if (!motor) setSin(true); mide(); });
    window.addEventListener("scroll", mide, { passive: true }); window.addEventListener("resize", mide);
    return () => { vivo = false; motor?.fuera(); window.removeEventListener("scroll", mide); window.removeEventListener("resize", mide); };
  }, [quieto]);
  return (
    <article className={s.articulo} aria-label="¿Qué es un péptido?">
      <div ref={caja} className={s.escena} style={sin ? { background: "url(/investigacion-lab/escala-tripeptido.webp) 70% 50% / cover" } : undefined}>
        {!sin && <p className={s.gira}>Arrastra para girarla. Es un esquema.</p>}
      </div>
      <div ref={pasos} className={s.pasos}>
        {PASOS.map((p, i) => { const H = i ? "h2" : "h1"; return <section key={p.titulo} className={s.paso}><div><H>{p.titulo}</H>{p.letras && <p className={s.letras}>{p.letras}</p>}<p>{p.texto}</p></div></section>; })}
      </div>
    </article>
  );
}
