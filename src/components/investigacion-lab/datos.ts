/**
 * RESEARCH EXPLORATION, REVIEW ONLY: one reading of the real registries, shared
 * by the three directions so they differ in idea and never in content.
 *
 * Everything scientific here is read, not written: statements, references,
 * lines and definitions come from `src/content`. `evidencia.json` adds which
 * model each statement names (cells, animals, people), with the exact words of
 * the statement that say so; where a statement names none, it stays empty.
 *
 * `STUDIED_FOR` still waits for the owner's approval (BATCH_7). It is used here
 * because this is a local review, and the review page says so.
 */
import { STUDIED_FOR } from "@/content/overview/studiedFor";
import { ARTICLES } from "@/content/editorial/registry";
import { compoundRecord, linesByGroup, recordSlugs, relatedByLines } from "@/content/compendium";
import { RESEARCH_FUNCTION_GROUPS, type ResearchFunctionGroup } from "@/content/functions";
import { publicGlossary, termSpans } from "@/content/glossary";
import { referenceHref } from "@/content/references";

import evidencia from "./evidencia.json";
import { falta, hasta, vacia } from "./matices";

import type {
  Afirmacion, Alcance, CompuestoBreve, FichaLab, Linea, Modelo, Nota, Sala, Termino, Trozo,
} from "./tipos";

/** Nothing on the public site: the layout answers 404 there, but the page's own text still travels inside that answer. */
const resumenDe = (slug: string) => (process.env.VERCEL_ENV === "production" ? "" : (STUDIED_FOR[slug]?.text.es ?? ""));

type Marca = {
  models: { m: string; q: string }[];
  n?: number;
  phase?: number;
  review?: boolean;
  limit?: string;
  nullResult?: string;
};
const MARCAS = evidencia as Record<string, Marca>;

/** The catalogue sells «Retatrutide Research»; a publication writes about the molecule. */
const nombre = (n: string) => n.replace(/ Research$/, "");

const ORDEN: Modelo[] = ["cell", "animal", "human"];

function alcanceDe(ids: readonly string[]): Alcance {
  const todos = new Set(ids.flatMap((id) => MARCAS[id]?.models.map((m) => m.m as Modelo) ?? []));
  return [...ORDEN].reverse().find((m) => todos.has(m)) ?? null;
}

const registro = (slug: string) => {
  const r = compoundRecord(slug, "es");
  if (!r) throw new Error(`No public record: ${slug}`);
  return r;
};
const afirmacionesDe = (slug: string) => {
  const r = registro(slug);
  return [
    ...r.mechanism.map((s) => ({ s, tipo: "mecanismo" as const })),
    ...r.research.map((s) => ({ s, tipo: "estudio" as const })),
    ...r.byArea.map((b) => ({ s: b.statement, tipo: "estudio" as const })),
  ];
};

export const fichas = (): readonly string[] => recordSlugs();

export function breve(slug: string): CompuestoBreve {
  const r = registro(slug);
  const alcance = alcanceDe(afirmacionesDe(slug).map((a) => a.s.id));
  return {
    slug,
    nombre: nombre(r.product.name),
    resumen: resumenDe(slug),
    sala: (r.functions[0]?.group ?? "cellular") as ResearchFunctionGroup,
    alcance,
    hasta: hasta(slug, alcance),
    lineas: r.functions.map((f) => f.id),
  };
}

export function ficha(slug: string): FichaLab {
  const r = registro(slug);
  const visto = new Set<string>();
  const etiqueta = new Map(r.functions.map((f) => [f.id as string, f.label.es]));
  const afirmaciones: Afirmacion[] = afirmacionesDe(slug).map(({ s, tipo }) => {
    const m = MARCAS[s.id];
    return {
      id: s.id,
      tipo,
      texto: junta(s.text),
      trozos: trozos(s.text, visto),
      citas: [...s.citations],
      modelos: (m?.models ?? []).map((x) => x.m as Modelo),
      palabras: (m?.models ?? []).map((x) => x.q),
      n: m?.n && !m.review ? m.n : null,
      fase: m?.phase ?? null,
      revision: Boolean(m?.review),
      limite: m?.limit ?? null,
      nulo: m?.nullResult ?? null,
      seguridad: s.aspect === "safety",
    };
  });
  const b = breve(slug);
  const notas = r.notes.map(junta);
  return {
    ...b,
    notas,
    falta: falta(slug, b.alcance, afirmaciones, notas),
    vacia: vacia(slug),
    resumenTrozos: trozos(resumenDe(slug), new Set()),
    afirmaciones,
    lineasTexto: r.functions.map((f) => ({ id: f.id, nombre: f.label.es, pista: f.hint?.es ?? "" })),
    fuentes: r.references.map((x, i) => ({
      n: i + 1,
      titulo: x.title,
      autores: x.authors.length > 3 ? `${x.authors[0]} y otros` : x.authors.join(", "),
      corto: corto(x.authors),
      medio: x.publication ?? "",
      anio: x.year ?? "sin fecha",
      url: referenceHref(x),
    })),
    vecinos: relatedByLines(slug, 5)
      .filter((v) => recordSlugs().includes(v.product.slug))
      .map((v) => ({
        slug: v.product.slug,
        nombre: nombre(v.product.name),
        porque: v.shared.map((id) => etiqueta.get(id) ?? id).join(", "),
      })),
  };
}

/** «Jastreboff AM» is «Jastreboff» on a card; one author is never «y otros». */
function corto(autores: readonly string[]): string {
  const [a, b, mas] = autores.map((x) => x.replace(/ [A-Z'-]{1,4}$/, ""));
  return mas ? `${a} y otros` : b ? `${a} y ${b}` : (a ?? "");
}

/** A figure never leaves its percent sign on the line above. */
const junta = (t: string) => t.replace(/(\d) %/g, "$1\u00a0%");

export function trozos(texto: string, visto: Set<string>): Trozo[] {
  return termSpans(junta(texto), "es", visto).map((s) =>
    s.term
      ? { texto: s.text, termino: { id: s.term.id, nombre: s.term.term.es, definicion: s.term.definition.es } }
      : { texto: s.text, termino: null },
  );
}

export function salas(): Sala[] {
  const todos = fichas().map(breve);
  const grupos = linesByGroup("es");
  return RESEARCH_FUNCTION_GROUPS.map((g) => ({
    id: g.id,
    nombre: g.label.es,
    lineas: (grupos.find((x) => x.group === g.id)?.lines ?? []).map((l) => ({
      id: l.fn.id,
      nombre: l.fn.label.es,
      pista: l.fn.hint?.es ?? "",
      compuestos: l.compounds
        .filter((c) => fichas().includes(c.product.slug))
        .map((c) => ({ slug: c.product.slug, nombre: nombre(c.product.name) })),
    })) satisfies Linea[],
    compuestos: todos.filter((c) => c.sala === g.id),
  }));
}

export const terminos = (): Termino[] =>
  publicGlossary().map((t) => ({ id: t.id, nombre: t.term.es, definicion: t.definition.es }));

export const notas = (): Nota[] =>
  ARTICLES.map((a) => ({ slug: a.slug, titulo: a.title.es, resumen: a.summary.es }));

export const termino = (id: string): Termino => {
  const t = terminos().find((x) => x.id === id);
  if (!t) throw new Error(`No public term: ${id}`);
  return t;
};
