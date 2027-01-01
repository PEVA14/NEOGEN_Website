import { Marco } from "@/components/investigacion-lab/a/Marco";
import { cuartos } from "@/components/investigacion-lab/a/plano";
import { Despues, Visita } from "@/components/investigacion-lab/a/Visita";

export const metadata = { title: "¿Qué es un péptido?, A" };

export default function ArticuloA() {
  return <Marco cuartos={cuartos()} aqui="visita"><main id="contenido"><Visita /><Despues /></main></Marco>;
}
