import type { Afirmacion, Alcance, Modelo } from "./tipos";

/**
 * How far the cited literature goes, in words, for one compound.
 *
 * «Animals» or «people» is not enough on its own: a review that says human
 * studies are few is a text about people, and it is not a result in people. Each
 * exception below restates what that compound's own approved record says.
 */
const GENERAL: Record<Modelo | "none", string> = {
  human: "Con datos en personas",
  animal: "Lo que citamos llega hasta animales",
  cell: "Lo que citamos es de laboratorio, fuera de un organismo",
  none: "El texto no dice en qué modelo",
};

interface Matiz { hasta: string; falta: string; vacia?: Partial<Record<Modelo, string>> }

const REVISION: Matiz = {
  hasta: "Casi todo en animales; pocos estudios en personas",
  falta: "La revisión que citamos encontró pocos estudios en personas, y los ensayos actuales no respaldan los beneficios musculoesqueléticos que se atribuyen a estos péptidos.",
};
const MEZCLA: Matiz = {
  hasta: "No citamos ningún estudio de la mezcla",
  falta: "Lo que aparece aquí es sobre sus componentes, y no se transfiere por sí solo a la mezcla.",
};
const OBSERVACION: Matiz = {
  hasta: "Con observaciones en personas, no ensayos del compuesto",
  falta: "Lo que citamos en personas es una observación, no un ensayo en el que se haya probado el compuesto.",
};
const MATICES: Record<string, Matiz> = {
  tb500: REVISION, "bpc-5mg-tb-5mg": REVISION, "bpc-10mg-tb-10mg": REVISION, glow: REVISION, klow: REVISION,
  "selank-semax": MEZCLA, "cjc-1295-without-dac-ipamorelin": MEZCLA,
  "b12-methylcobalamin": OBSERVACION, "ll-37": OBSERVACION,
  "ghk-cu": { hasta: "Estudiado en cosméticos sobre la piel; pocos estudios en personas", falta: REVISION.falta },
  bpc157: {
    hasta: "Casi todo en animales; un solo estudio clínico en la revisión citada",
    falta: "De los 36 estudios de la revisión que citamos, 35 fueron preclínicos y uno clínico, y no encontró datos de seguridad clínica.",
  },
  "melanotan-2": { hasta: "Un solo caso publicado, con un hallazgo adverso", falta: "Es el caso de una sola persona. No permite generalizar." },
  "fox04-dir": {
    hasta: "Lo que citamos es de células y de ratones",
    falta: "Un resultado en células o en un modelo animal no demuestra el mismo efecto en personas.",
    vacia: {
      cell: "La evidencia que citamos incluye modelos celulares, pero el texto no detalla qué se vio en ellos.",
      animal: "La evidencia que citamos incluye modelos de ratón, pero el texto no detalla qué se vio en ellos.",
    },
  },
};

const LUGAR: Record<Modelo, string> = { cell: "en células", animal: "en animales", human: "en personas" };

export const hasta = (slug: string, alcance: Alcance): string => MATICES[slug]?.hasta ?? GENERAL[alcance ?? "none"];

/** What an empty shelf says: what our texts name, never what exists in the world. */
export const vacia = (slug: string): Record<Modelo, string> => {
  const de = (m: Modelo) => MATICES[slug]?.vacia?.[m] ?? `Vacía. Ninguno de los textos que citamos nombra un resultado ${LUGAR[m]}.`;
  return { cell: de("cell"), animal: de("animal"), human: de("human") };
};

export function falta(slug: string, alcance: Alcance, afirmaciones: Afirmacion[], notas: string[]): string {
  if (MATICES[slug]) return MATICES[slug].falta;
  const dicho = notas.some((n) => n.includes("ningún ensayo en humanos"));
  if (alcance === "animal") return `${dicho ? "" : "Ninguno de los textos que citamos nombra un resultado en personas. "}Un resultado en un modelo animal no demuestra el mismo efecto en personas.`;
  if (alcance === "cell") return `${dicho ? "" : "Ninguno de los textos que citamos nombra un resultado en animales ni en personas. "}Lo que ocurre en células fuera de un organismo no dice qué ocurre dentro de uno.`;
  if (alcance === null) return "El texto de esta ficha no dice en qué modelo se obtuvo cada resultado. Para saberlo hay que abrir la fuente.";
  const fases = afirmaciones.map((a) => a.fase ?? 0).filter(Boolean);
  if (fases.length && Math.max(...fases) === 2) return "Los ensayos que citamos son de fase 2, y un resultado de fase 2 todavía es exploratorio.";
  return "El tamaño y el diseño de cada estudio dicen cuánto se puede concluir de él. Están en cada resultado, cuando el texto los da.";
}
