import type { ResearchFunctionGroup } from "@/content/functions";

import { salas, trozos } from "../datos";
import { ruta, type Sala, type Trozo } from "../tipos";

/**
 * THE MIX. C's pictures, each holding the next one at its centre; A's five
 * rooms, each at the depth of what it studies; B's text, where any hard word
 * opens in place. Six steps, one sentence each. Sizes and general facts are the
 * ones C already states and sources (`c/escalas.ts`); none is new.
 */
export interface Nivel { id: string; nombre: string; medida: string; imagen: string; zoom: number; texto: Trozo[]; salas: ResearchFunctionGroup[]; cosas: { t: string; d: string; h: string }[] }

export function niveles(): Nivel[] {
  const visto = new Set<string>(["vial", "peptido"]);
  const t = (x: string) => trozos(x, visto);
  return [
    { id: "vial", nombre: "Acércate a lo que se sabe, y a lo que no.", medida: "Centímetros", imagen: "entrada", zoom: 1, salas: [], cosas: [], texto: t("En el vial está el compuesto. En la placa, el tejido donde se estudia. Baja y la imagen se acerca, paso a paso, hasta las piezas de las que está hecho un péptido.") },
    { id: "tejido", nombre: "Un tejido", medida: "Cerca de una décima de milímetro", imagen: "tejido", zoom: 8, salas: ["tissue-repair"], cosas: [], texto: t("Fibras de colágeno y, entre ellas, células. La que está en el centro es la que vas a ver ahora.") },
    { id: "celula", nombre: "Una célula", medida: "Unas 20 micras", imagen: "celulas", zoom: 1.9, salas: ["immune", "cellular"], cosas: [], texto: t("En un milímetro caben cincuenta como esta. A esta escala trabajan los estudios in vitro: células en una placa, fuera de un organismo.") },
    { id: "membrana", nombre: "La membrana", medida: "Unos 4 nanómetros de grosor", imagen: "membrana", zoom: 8, salas: ["neuro-endocrine"], cosas: [], texto: t("El borde de la célula, donde llegan las señales. Un microscopio de luz ya no lo distingue. Desde aquí el gris es una decisión nuestra, y el azul marca el péptido.") },
    { id: "receptor", nombre: "Un receptor", medida: "Unos pocos nanómetros", imagen: "acople", zoom: 2.4, salas: ["metabolic"], cosas: [], texto: t("Cruza la membrana siete veces y deja un hueco. Cuando entra en él una molécula que lo activa, la célula responde. No todos los receptores tienen esta forma.") },
    { id: "aminoacidos", nombre: "Tres aminoácidos", medida: "De 0.4 a 1 nanómetro cada uno", imagen: "tripeptido", zoom: 5.1, salas: [], texto: t("Glicina, histidina y lisina: GHK, átomo por átomo. Aquí el azul marca los nitrógenos. Un péptido es una cadena como esta, de unas pocas piezas a unas pocas decenas."), cosas: [
      { t: "GHK-Cu", d: "Estas tres piezas, unidas a cobre", h: ruta.compuesto("d", "ghk-cu") }, { t: "AHK-Cu", d: "Con la primera pieza cambiada", h: ruta.compuesto("d", "ahk-cu") }, { t: "KPV", d: "Lisina, prolina y valina", h: ruta.compuesto("d", "kpv") }] },
  ];
}

/** Each room with its lines' descriptions ready to open. */
export type SalaD = Sala & { pistas: Record<string, Trozo[]> };
export const salasD = (): SalaD[] => salas().map((x) => { const v = new Set<string>(); return { ...x, pistas: Object.fromEntries(x.lineas.map((l) => [l.id, trozos(l.pista, v)])) }; });

/** Which picture a compound is seen in, and what that picture is. GHK-Cu has its own: its three pieces are the ones drawn atom by atom. */
const PAISAJE: Record<ResearchFunctionGroup, { imagen: string; pie: string }> = {
  "tissue-repair": { imagen: "d-tejido", pie: "Un tejido, de cerca. Ilustración." }, immune: { imagen: "d-celulas", pie: "Células, de cerca. Ilustración." }, cellular: { imagen: "d-celulas", pie: "Células, de cerca. Ilustración." },
  "neuro-endocrine": { imagen: "escala-membrana", pie: "La membrana de una célula. Ilustración." }, metabolic: { imagen: "escala-acople", pie: "Un receptor en la membrana. Ilustración." },
};
export const paisaje = (slug: string, sala: ResearchFunctionGroup) => slug === "reta" ? { imagen: "d-trio", pie: "Tres receptores en la membrana. Ilustración." } : slug === "ghk-cu" ? { imagen: "escala-tripeptido", pie: "GHK, átomo por átomo, sin el cobre. Ilustración." } : PAISAJE[sala];
