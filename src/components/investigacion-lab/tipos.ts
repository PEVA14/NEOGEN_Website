import type { ResearchFunctionGroup } from "@/content/functions";

export type Modelo = "cell" | "animal" | "human";
/** The furthest model the cited text names. `null`: the text names none. */
export type Alcance = Modelo | null;
export type Variante = "a" | "b" | "c" | "d";

export interface Termino { id: string; nombre: string; definicion: string }
export interface Trozo { texto: string; termino: Termino | null }
export interface Nota { slug: string; titulo: string; resumen: string }
export interface Fuente { n: number; titulo: string; autores: string; /** For a card: «Jastreboff y otros». */ corto: string; medio: string; anio: number | string; url: string | null }

export interface Afirmacion {
  id: string;
  tipo: "mecanismo" | "estudio";
  texto: string;
  trozos: Trozo[];
  citas: number[];
  modelos: Modelo[];
  /** The exact words of the statement that name each model. */
  palabras: string[];
  n: number | null;
  fase: number | null;
  revision: boolean;
  limite: string | null;
  nulo: string | null;
  seguridad: boolean;
}

export interface CompuestoBreve {
  slug: string;
  nombre: string;
  resumen: string;
  sala: ResearchFunctionGroup;
  alcance: Alcance;
  /** The same, in one honest phrase. */
  hasta: string;
  lineas: string[];
}

export interface FichaLab extends CompuestoBreve {
  resumenTrozos: Trozo[];
  /** The record's approved caveats, shown before anything else is read. */
  notas: string[];
  falta: string;
  vacia: Record<Modelo, string>;
  afirmaciones: Afirmacion[];
  lineasTexto: { id: string; nombre: string; pista: string }[];
  fuentes: Fuente[];
  vecinos: { slug: string; nombre: string; porque: string }[];
}

export interface Linea { id: string; nombre: string; pista: string; compuestos: { slug: string; nombre: string }[] }
export interface Sala { id: ResearchFunctionGroup; nombre: string; lineas: Linea[]; compuestos: CompuestoBreve[] }

export const BASE = "/investigacion.lab";
export const ruta = {
  inicio: (v: Variante) => `${BASE}/${v}`,
  compuesto: (v: Variante, slug: string) => `${BASE}/${v}/compuesto/${slug}`,
  articulo: (v: Variante) => `${BASE}/${v}/que-es-un-peptido`,
  producto: (v: Variante) => `${BASE}/producto?v=${v}`,
};

export const MODELO: Record<Modelo, string> = { cell: "En células", animal: "En animales", human: "En personas" };
/** What a result there can and cannot say. From the public glossary's own definitions. */
export const QUE_SIGNIFICA: Record<Modelo, string> = {
  cell: "Muestra qué puede pasar fuera de un organismo. No dice qué ocurre dentro de uno.",
  animal: "Muestra qué ocurre en un organismo completo. No demuestra el mismo efecto en personas.",
  human: "Responde una pregunta concreta en un grupo concreto. El diseño, la fase y el número de participantes dicen cuánto se puede concluir.",
};

/** A line's name inside a sentence: «Eje GHRH» loses its capital, «GLP-1» keeps its own. */
export const minuscula = (n: string) => (/^.[a-záéíóúñ]/.test(n) ? n[0].toLowerCase() + n.slice(1) : n);
