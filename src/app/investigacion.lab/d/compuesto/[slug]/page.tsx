import { preguntas } from "@/components/investigacion-lab/b/preguntas";
import { Ficha } from "@/components/investigacion-lab/d/Ficha";
import { Marco } from "@/components/investigacion-lab/d/Marco";
import { paisaje } from "@/components/investigacion-lab/d/niveles";
import { breve, ficha, fichas, salas } from "@/components/investigacion-lab/datos";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => fichas().map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props) { return { title: `${breve((await params).slug).nombre}, D` }; }

export default async function CompuestoD({ params }: Props) {
  const f = ficha((await params).slug);
  return <Marco preguntas={preguntas("d")} luz="noche"><Ficha key={f.slug} f={f} {...paisaje(f.slug, f.sala)} sala={salas().find((x) => x.id === f.sala)?.nombre ?? "Investigación"} /></Marco>;
}
