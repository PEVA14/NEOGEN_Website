import type { Bilingual, EvidenceModel, Reach } from "./types";

/**
 * HOW FAR THE CITED LITERATURE GOES, in one phrase per compound.
 *
 * "Animals" or "people" is not enough on its own: a review that says human
 * studies are few is a text about people, and it is not a result in people.
 * Each exception below restates what that compound's own approved record says.
 * They speak of what NEOGEN's texts cite, never of what exists in the world.
 */
export const GENERAL_REACH: Readonly<Record<EvidenceModel | "none", Bilingual>> = {
  human: { es: "Con datos en personas", en: "With data in people" },
  animal: {
    es: "Lo que citamos llega hasta animales",
    en: "What we cite goes as far as animals",
  },
  lab: {
    es: "Lo que citamos es de laboratorio, fuera de un organismo",
    en: "What we cite is laboratory work, outside an organism",
  },
  none: {
    es: "El texto no dice en qué modelo",
    en: "The text does not say in which model",
  },
};

const FEW_IN_PEOPLE: Bilingual = {
  es: "La revisión que citamos encontró pocos estudios en personas, y el texto no detalla qué se vio en ellos.",
  en: "The review we cite found few studies in people, and the text does not detail what was seen in them.",
};

const REVIEW: Reach = {
  empty: { human: FEW_IN_PEOPLE },
  reach: {
    es: "Casi todo en animales; pocos estudios en personas",
    en: "Almost all in animals; few studies in people",
  },
  open: {
    es: "La revisión que citamos encontró pocos estudios en personas, y los ensayos actuales no respaldan los efectos musculoesqueléticos que se atribuyen a estos péptidos.",
    en: "The review we cite found few studies in people, and current trials do not support the musculoskeletal effects claimed for these peptides.",
  },
};

const BLEND: Reach = {
  reach: {
    es: "No citamos ningún estudio de la mezcla",
    en: "We cite no study of the blend",
  },
  open: {
    es: "Lo que aparece aquí es sobre sus componentes, y no se transfiere por sí solo a la mezcla.",
    en: "What appears here is about its components, and does not carry over to the blend on its own.",
  },
};

const OBSERVATION: Reach = {
  reach: {
    es: "Con observaciones en personas, no ensayos del compuesto",
    en: "With observations in people, not trials of the compound",
  },
  open: {
    es: "Lo que citamos en personas es una observación, no un ensayo en el que se haya probado el compuesto.",
    en: "What we cite in people is an observation, not a trial in which the compound was tested.",
  },
};

export const REACH_EXCEPTIONS: Readonly<Record<string, Reach>> = {
  tb500: REVIEW,
  "bpc-5mg-tb-5mg": REVIEW,
  "bpc-10mg-tb-10mg": REVIEW,
  glow: REVIEW,
  klow: REVIEW,
  "selank-semax": BLEND,
  "cjc-1295-without-dac-ipamorelin": BLEND,
  "b12-methylcobalamin": OBSERVATION,
  "ll-37": OBSERVATION,
  "ghk-cu": {
    reach: {
      es: "Estudiado en cosméticos sobre la piel; pocos estudios en personas",
      en: "Studied in cosmetics on the skin; few studies in people",
    },
    open: REVIEW.open,
  },
  bpc157: {
    empty: {
      human: {
        es: "La revisión que citamos incluye un solo estudio clínico, y el texto no detalla qué se vio en él.",
        en: "The review we cite includes a single clinical study, and the text does not detail what was seen in it.",
      },
    },
    reach: {
      es: "Casi todo en animales; un solo estudio clínico en la revisión citada",
      en: "Almost all in animals; a single clinical study in the review cited",
    },
    open: {
      es: "De los 36 estudios de la revisión que citamos, 35 fueron preclínicos y uno clínico, y no encontró datos de seguridad clínica.",
      en: "Of the 36 studies in the review we cite, 35 were preclinical and one clinical, and it found no clinical safety data.",
    },
  },
  "melanotan-2": {
    reach: {
      es: "Un solo caso publicado, con un hallazgo adverso",
      en: "A single published case, with an adverse finding",
    },
    open: {
      es: "Es el caso de una sola persona. No permite generalizar.",
      en: "It is the case of one person. It does not allow any generalisation.",
    },
  },
  "fox04-dir": {
    reach: {
      es: "Lo que citamos es de células y de ratones",
      en: "What we cite is from cells and mice",
    },
    open: {
      es: "Un resultado en células o en un modelo animal no demuestra el mismo efecto en personas.",
      en: "A result in cells or in an animal model does not demonstrate the same effect in people.",
    },
    empty: {
      lab: {
        es: "La evidencia que citamos incluye modelos celulares, pero el texto no detalla qué se vio en ellos.",
        en: "The evidence we cite includes cell models, but the text does not detail what was seen in them.",
      },
      animal: {
        es: "La evidencia que citamos incluye modelos de ratón, pero el texto no detalla qué se vio en ellos.",
        en: "The evidence we cite includes mouse models, but the text does not detail what was seen in them.",
      },
    },
  },
};

/** An empty shelf says what our texts name, never what exists in the world. */
export const EMPTY_SHELF: Readonly<Record<EvidenceModel, Bilingual>> = {
  lab: {
    es: "Ninguno de los textos que citamos nombra un resultado de laboratorio.",
    en: "None of the texts we cite names a laboratory result.",
  },
  animal: {
    es: "Ninguno de los textos que citamos nombra un resultado en animales.",
    en: "None of the texts we cite names a result in animals.",
  },
  human: {
    es: "Ninguno de los textos que citamos nombra un resultado en personas.",
    en: "None of the texts we cite names a result in people.",
  },
};

/** What is left open where a compound has no exception of its own. */
export const OPEN_QUESTION = {
  noHuman: {
    es: "Ninguno de los textos que citamos nombra un resultado en personas.",
    en: "None of the texts we cite names a result in people.",
  },
  noOrganism: {
    es: "Ninguno de los textos que citamos nombra un resultado en animales ni en personas.",
    en: "None of the texts we cite names a result in animals or in people.",
  },
  animal: {
    es: "Un resultado en un modelo animal no demuestra el mismo efecto en personas.",
    en: "A result in an animal model does not demonstrate the same effect in people.",
  },
  lab: {
    es: "Lo que ocurre fuera de un organismo no dice qué ocurre dentro de uno.",
    en: "What happens outside an organism does not say what happens inside one.",
  },
  none: {
    es: "El texto de esta ficha no dice en qué modelo se obtuvo cada resultado. Para saberlo hay que abrir la fuente.",
    en: "The text on this page does not say in which model each result was obtained. To find out, open the source.",
  },
  phase2: {
    es: "Los ensayos que citamos son de fase 2, y un resultado de fase 2 todavía es exploratorio.",
    en: "The trials we cite are phase 2, and a phase 2 result is still exploratory.",
  },
  human: {
    es: "El tamaño y el diseño de cada estudio dicen cuánto se puede concluir de él. Están en cada resultado, cuando el texto los da.",
    en: "Each study's size and design say how much can be concluded from it. They are in each result, where the text gives them.",
  },
} satisfies Record<string, Bilingual>;
