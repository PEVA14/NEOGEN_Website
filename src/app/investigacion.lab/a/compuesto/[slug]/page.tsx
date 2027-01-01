import { Ficha } from "@/components/investigacion-lab/a/Ficha";
import { Marco } from "@/components/investigacion-lab/a/Marco";
import { cuartos } from "@/components/investigacion-lab/a/plano";
import { breve, ficha, fichas } from "@/components/investigacion-lab/datos";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => fichas().map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props) { return { title: `${breve((await params).slug).nombre}, A` }; }

export default async function CompuestoA({ params }: Props) {
  const f = ficha((await params).slug);
  return <Marco cuartos={cuartos()} aqui={f.sala}><Ficha f={f} /></Marco>;
}
