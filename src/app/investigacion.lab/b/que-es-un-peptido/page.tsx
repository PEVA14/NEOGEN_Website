import Link from "next/link";

import { Abre } from "@/components/investigacion-lab/b/Abre";
import s from "@/components/investigacion-lab/b/articulo.module.css";
import b from "@/components/investigacion-lab/b/b.module.css";
import f from "@/components/investigacion-lab/b/ficha.module.css";
import { Cambio, Largo, Llave } from "@/components/investigacion-lab/b/Figuras";
import { Marco } from "@/components/investigacion-lab/b/Marco";
import { trozos } from "@/components/investigacion-lab/datos";
import { ruta } from "@/components/investigacion-lab/tipos";

export const metadata = { title: "¿Qué es un péptido?, B" };

/** The approved note, in its own order, with its glossary terms opened in place and a figure where it describes something you could move. */
export default function ArticuloB() {
  const visto = new Set<string>(["peptido", "presentacion", "vial", "degradacion"]);
  const p = (t: string) => <p><Abre trozos={trozos(t, visto)} /></p>;
  return (
    <Marco aqui={{ t: "¿Qué es un péptido?", h: ruta.articulo("b") }}>
      <main id="contenido">
        <header className={`${s.titulo} ${b.margen}`}><h1>¿Qué es un péptido?</h1></header>
        <div className={`${s.cuerpo} ${b.margen}`}>
          {p("Un péptido es una cadena corta de aminoácidos unidos entre sí. Los aminoácidos son las piezas con las que el cuerpo construye las proteínas, y la diferencia entre un péptido y una proteína es sobre todo de tamaño: unas pocas decenas de piezas frente a cientos o miles.")}
          <Largo />
          <h2>¿Importa el orden de las piezas?</h2>
          {p("El orden de los aminoácidos es la identidad del péptido. Cambiar una sola pieza de la secuencia produce una molécula diferente, con un peso molecular diferente y un comportamiento diferente en el análisis.")}
          <Cambio />
          <h2>¿Por qué se estudian?</h2>
          {p("Porque combinan dos propiedades poco frecuentes. Son específicos: su secuencia determina con qué interactúan. Un receptor es una proteína que reconoce una molécula concreta y responde al unirse a ella.")}
          <Llave />
          {p("Y son sintetizables: su tamaño permite producirlos y purificarlos de forma reproducible. Por eso son herramientas útiles en el laboratorio, donde se usan para estudiar sistemas biológicos con un grado de control que moléculas más grandes no permiten.")}
          <p className={s.limite}>Este artículo explica qué es un péptido como categoría de molécula. No describe lo que hace ningún compuesto: eso se documenta uno por uno, con las referencias publicadas que lo sustentan. Las figuras son esquemas.</p>
        </div>
        <section className={`${f.siguiente} ${b.margen}`}>
          <h2>Podrías preguntarte ahora</h2>
          <ul>
            <li><Link href={ruta.compuesto("b", "ghk-cu")}>¿Qué se sabe de GHK-Cu, el de tres piezas?</Link></li>
            <li><Link href={ruta.compuesto("b", "reta")}>¿Qué pasa si una cadena encaja en tres receptores?</Link></li>
            <li><Link href={`${ruta.inicio("b")}?q=placebo#todas`}>¿Por qué hace falta un placebo?</Link></li>
          </ul>
        </section>
      </main>
    </Marco>
  );
}
