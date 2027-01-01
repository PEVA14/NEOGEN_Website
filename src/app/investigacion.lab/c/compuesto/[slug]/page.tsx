import { lineas, niveles } from "@/components/investigacion-lab/c/escalas";
import { Ficha } from "@/components/investigacion-lab/c/Ficha";
import { Marco } from "@/components/investigacion-lab/c/Marco";
import { breve, ficha, fichas } from "@/components/investigacion-lab/datos";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => fichas().map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props) { return { title: `${breve((await params).slug).nombre}, C` }; }

export default async function CompuestoC({ params }: Props) {
  return <Marco lineas={lineas()} niveles={niveles().map(({ id, nombre }) => ({ id, nombre }))}><Ficha key={(await params).slug} f={ficha((await params).slug)} /></Marco>;
}
