import { Ficha } from "@/components/investigacion-lab/b/Ficha";
import { Marco } from "@/components/investigacion-lab/b/Marco";
import { breve, ficha, fichas } from "@/components/investigacion-lab/datos";
import { ruta } from "@/components/investigacion-lab/tipos";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => fichas().map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props) { return { title: `¿Qué se sabe de ${breve((await params).slug).nombre}?, B` }; }

export default async function CompuestoB({ params }: Props) {
  const f = ficha((await params).slug);
  return <Marco aqui={{ t: f.nombre, h: ruta.compuesto("b", f.slug) }}><Ficha f={f} /></Marco>;
}
