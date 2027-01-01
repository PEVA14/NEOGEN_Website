import { preguntas, temas } from "@/components/investigacion-lab/b/preguntas";
import { Lectura } from "@/components/investigacion-lab/d/Lectura";
import { Marco } from "@/components/investigacion-lab/d/Marco";
import { niveles, salasD } from "@/components/investigacion-lab/d/niveles";
import { Zoom } from "@/components/investigacion-lab/d/Zoom";
import { notas } from "@/components/investigacion-lab/datos";

export const metadata = { title: "D, La mezcla" };

export default function InicioD() {
  const p = preguntas("d");
  return (
    <Marco preguntas={p} luz="dia">
      <main id="contenido">
        <Zoom niveles={niveles()} salas={salasD()} />
        <Lectura temas={temas("d")} notas={notas()} cuantas={p.length} />
      </main>
    </Marco>
  );
}
