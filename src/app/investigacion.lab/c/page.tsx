import { lineas, niveles } from "@/components/investigacion-lab/c/escalas";
import { Instrumento } from "@/components/investigacion-lab/c/Instrumento";
import { Marco } from "@/components/investigacion-lab/c/Marco";

export const metadata = { title: "C, La escala" };

export default function InicioC() {
  const n = niveles(), l = lineas();
  return <Marco lineas={l} niveles={n.map(({ id, nombre }) => ({ id, nombre }))} fijo><Instrumento niveles={n} lineas={l} /></Marco>;
}
