import { Marco } from "@/components/investigacion-lab/a/Marco";
import { Mesa } from "@/components/investigacion-lab/a/Mesa";
import { Muro } from "@/components/investigacion-lab/a/Muro";
import { cuartos } from "@/components/investigacion-lab/a/plano";
import { notas, salas, terminos } from "@/components/investigacion-lab/datos";

export const metadata = { title: "A, La sala" };

export default function InicioA() {
  return (
    <Marco cuartos={cuartos()} aqui="entrada">
      <main id="contenido">
        <Muro salas={salas()} />
        <Mesa notas={notas()} terminos={terminos()} />
      </main>
    </Marco>
  );
}
