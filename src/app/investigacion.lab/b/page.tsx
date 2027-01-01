import { Marco } from "@/components/investigacion-lab/b/Marco";
import { Suspense } from "react";

import { Indice, Portada, Todas } from "@/components/investigacion-lab/b/Portada";
import { preguntas, temas } from "@/components/investigacion-lab/b/preguntas";

export const metadata = { title: "B, La pregunta" };

export default function InicioB() {
  const todas = preguntas();
  return (
    <Marco>
      <main id="contenido">
        <Portada temas={temas()} />
        <Suspense fallback={<Indice preguntas={todas} />}><Todas preguntas={todas} /></Suspense>
      </main>
    </Marco>
  );
}
