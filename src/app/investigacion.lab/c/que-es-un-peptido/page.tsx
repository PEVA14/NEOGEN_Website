import Link from "next/link";

import { Articulo } from "@/components/investigacion-lab/c/Articulo";
import s from "@/components/investigacion-lab/c/articulo.module.css";
import { lineas, niveles } from "@/components/investigacion-lab/c/escalas";
import f from "@/components/investigacion-lab/c/ficha.module.css";
import { Marco } from "@/components/investigacion-lab/c/Marco";
import { ruta } from "@/components/investigacion-lab/tipos";

export const metadata = { title: "¿Qué es un péptido?, C" };

export default function ArticuloC() {
  return (
    <Marco lineas={lineas()} niveles={niveles().map(({ id, nombre }) => ({ id, nombre }))}>
      <main id="contenido">
        <Articulo />
        <div className={`${s.despues} ${f.cuerpo}`}>
          <section>
            <h2>Lo que este artículo no dice</h2>
            <div><p>Explica qué es un péptido como categoría de molécula. No describe lo que hace ningún compuesto: eso se documenta uno por uno, con las referencias publicadas que lo sustentan.</p></div>
          </section>
          <section>
            <h2>Seguir desde aquí</h2>
            <ul className={f.seguir}>
              <li><Link href={ruta.compuesto("c", "ghk-cu")}>GHK-Cu<small>La cadena de tres piezas, unida a cobre</small></Link></li>
              <li><Link href={ruta.compuesto("c", "reta")}>Retatrutide<small>Una cadena que activa tres receptores</small></Link></li>
              <li><Link href={`${ruta.inicio("c")}#aminoacidos`}>Tres aminoácidos, átomo por átomo<small>En el recorrido por escalas</small></Link></li>
            </ul>
          </section>
        </div>
      </main>
    </Marco>
  );
}
