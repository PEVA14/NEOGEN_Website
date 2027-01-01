import { notas, salas, termino } from "../datos";
import { ruta } from "../tipos";

/**
 * RESEARCH ORDERED BY SIZE. Each line of research is filed at the scale of the
 * thing it studies. `ancho` is the width the picture would have, in metres, and
 * only drives the read-out; it is rounded and always shown as approximate.
 *
 * Sizes stated in the text: cell about 20 µm and membrane 4 nm and amino acid
 * 0.4 to 1 nm and protein 3 to 6 nm, «Cell Biology by the Numbers»; the limit
 * of a light microscope, 0.20 µm, Molecular Expressions (Florida State).
 */
export interface Hallazgo { t: string; d: string; h: string | null }
export interface Nivel { id: string; nombre: string; medida: string; imagen: string; ancho: number; zoom: number; texto: string; rotulo: string; cosas: Hallazgo[] }

const EN: Record<string, string[]> = {
  tejido: ["extracellular-matrix", "wound-healing", "musculoskeletal-repair", "hair-follicle", "dermal-structure", "cell-migration-angiogenesis", "muscle-mass-regulation", "visceral-adipose-tissue", "adipose-vasculature", "hepatic-fat", "energy-balance", "glycemic-control"],
  celula: ["mitochondrial-bioenergetics", "cellular-senescence", "redox-balance", "telomere-biology", "gene-expression", "immune-modulation", "inflammatory-signalling", "antimicrobial-activity", "neuroprotection", "mitochondrial-fatty-acid-oxidation", "nnmt-nad-metabolism", "lipolysis", "one-carbon-metabolism"],
  membrana: ["growth-hormone-axis", "neuroendocrine-signalling", "reproductive-axis", "circadian-regulation"],
  receptor: ["incretin-glucagon-receptors", "melanocortin-receptors", "amylin-signalling", "opioid-receptors", "innate-repair-receptor", "igf-1-signalling"],
};

export interface LineaC { id: string; nombre: string; pista: string; nivel: string; compuestos: { slug: string; nombre: string }[] }
export function lineas(): LineaC[] {
  return salas().flatMap((x) => x.lineas.map((l) => {
    const nivel = Object.keys(EN).find((k) => EN[k].includes(l.id));
    if (!nivel) throw new Error(`Line without a scale: ${l.id}`);
    return { ...l, nivel };
  }));
}

export function niveles(): Nivel[] {
  const ls = lineas();
  const de = (id: string): Hallazgo[] => EN[id].map((k) => ls.find((l) => l.id === k)).filter((l) => l !== undefined).map((l) => ({ t: l.nombre, d: l.pista, h: null }));
  const nota = (slug: string): Hallazgo => { const n = notas().find((x) => x.slug === slug)!; return { t: n.titulo, d: n.resumen, h: null }; };
  const pal = (id: string): Hallazgo => { const w = termino(id); return { t: w.nombre, d: w.definicion, h: null }; };
  return [
    { id: "vial", nombre: "El vial", medida: "Centímetros", imagen: "vial", ancho: 0.05, zoom: 1, rotulo: "Lo que se puede comprobar de un material", texto: "Lo único de este recorrido que se ve a simple vista. Dentro hay un polvo seco. Para entender qué es, y qué se ha estudiado de él, hay que acercarse mucho más.", cosas: [nota("como-leer-un-certificado-de-analisis"), nota("manejo-y-almacenamiento-en-laboratorio"), nota("uso-exclusivo-en-investigacion")] },
    { id: "tejido", nombre: "Un tejido", medida: "Cerca de una décima de milímetro", imagen: "tejido", ancho: 9e-5, zoom: 8, rotulo: "Qué se investiga a esta escala", texto: "Aquí el recorrido cambia de lugar: del frasco a donde se estudian estas moléculas. Fibras de colágeno y, entre ellas, células.", cosas: de("tejido") },
    { id: "celula", nombre: "Una célula", medida: "Unas 20 micras", imagen: "celulas", ancho: 4.8e-5, zoom: 1.9, rotulo: "Qué se investiga a esta escala", texto: "En una placa de laboratorio, una célula HeLa, de una línea humana muy usada, mide unas 20 micras entre sus vecinas: caben cincuenta en un milímetro. A esta escala trabajan los estudios in vitro.", cosas: de("celula") },
    { id: "membrana", nombre: "La membrana", medida: "Unos 4 nanómetros de grosor", imagen: "membrana", ancho: 2e-8, zoom: 8, rotulo: "Señales que llegan hasta aquí", texto: "El borde de la célula. Un microscopio óptico convencional ya no la distingue: por debajo de unas 0.2 micras no separa dos puntos. Desde aquí, el gris es una decisión nuestra, y el azul marca el péptido, salvo en la vista por átomos.", cosas: de("membrana") },
    { id: "receptor", nombre: "Un receptor", medida: "Unos pocos nanómetros", imagen: "acople", ancho: 8.5e-9, zoom: 2.4, rotulo: "Receptores con compuestos en estudio", texto: "El de la imagen es de una familia que cruza la membrana siete veces y deja un hueco. No todos los de esta lista tienen esa forma. Cuando entra en él una molécula que lo activa, la célula responde.", cosas: de("receptor") },
    { id: "aminoacidos", nombre: "Tres aminoácidos", medida: "De 0.4 a 1 nanómetro cada uno", imagen: "tripeptido", ancho: 1.65e-9, zoom: 5.1, rotulo: "Cadenas así de cortas, con ficha", texto: "Glicina, histidina y lisina: GHK, átomo por átomo. En azul, los nitrógenos. Un péptido es una cadena como esta, de unas pocas piezas a unas pocas decenas.", cosas: [
      { t: "GHK-Cu", d: "Estas tres piezas, unidas a cobre.", h: ruta.compuesto("c", "ghk-cu") }, { t: "AHK-Cu", d: "La misma cadena con la primera pieza cambiada.", h: ruta.compuesto("c", "ahk-cu") }, { t: "KPV", d: "Tres piezas distintas: lisina, prolina y valina.", h: ruta.compuesto("c", "kpv") }] },
    { id: "enlace", nombre: "El enlace", medida: "Menos de un nanómetro", imagen: "enlace", ancho: 3.7e-10, zoom: 4.5, rotulo: "Desde aquí, hacia arriba", texto: "Dos átomos que comparten electrones: un carbono y un nitrógeno. Es lo que une una pieza con la siguiente. Más abajo ya no hay péptido que mirar.", cosas: [
      { t: "¿Qué es un péptido?", d: "El camino de vuelta: construir uno, pieza por pieza.", h: ruta.articulo("c") }, pal("enlace-peptidico")] },
  ];
}
