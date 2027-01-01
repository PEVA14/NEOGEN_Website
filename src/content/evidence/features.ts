import type { Bilingual } from "./types";

/**
 * WHAT ONLY SOME RECORDS CAN SHOW: a picture with something to approach, and a
 * result the reader guesses first. Both restate approved statements of the
 * compound's own record and name them, so a statement that stops rendering
 * takes its feature with it (`recordEvidence`).
 */
export interface ReceptorLens {
  statements: readonly string[];
  intro: Bilingual;
  receptors: readonly {
    id: string;
    short: Bilingual;
    name: Bilingual;
    text: readonly Bilingual[];
  }[];
}

export const RECEPTOR_LENSES: Readonly<Record<string, ReceptorLens>> = {
  reta: {
    statements: ["reta-mechanism-receptors", "reta-mechanism-energy"],
    intro: {
      es: "Un receptor reconoce una molécula concreta y responde al unirse a ella. Este péptido activa tres.",
      en: "A receptor recognises a particular molecule and responds when it binds. This peptide activates three.",
    },
    receptors: [
      {
        id: "gip",
        short: { es: "GIP", en: "GIP" },
        name: { es: "Receptor de GIP", en: "GIP receptor" },
        text: [
          {
            es: "En el laboratorio, fuera de un organismo, es el receptor donde su actividad fue mayor.",
            en: "In the laboratory, outside an organism, this is the receptor where its activity was greatest.",
          },
          {
            es: "En ratones con obesidad, los autores atribuyen a este receptor y al de GLP-1 que comieran menos.",
            en: "In obese mice, the authors attribute eating less to this receptor and the GLP-1 receptor.",
          },
        ],
      },
      {
        id: "glp-1",
        short: { es: "GLP-1", en: "GLP-1" },
        name: { es: "Receptor de GLP-1", en: "GLP-1 receptor" },
        text: [
          {
            es: "En el laboratorio, su actividad aquí fue equilibrada con la del receptor de glucagón.",
            en: "In the laboratory, its activity here was balanced with that at the glucagon receptor.",
          },
          {
            es: "En ratones con obesidad, los autores atribuyen a este receptor y al de GIP que comieran menos.",
            en: "In obese mice, the authors attribute eating less to this receptor and the GIP receptor.",
          },
        ],
      },
      {
        id: "glucagon",
        short: { es: "Glucagón", en: "Glucagon" },
        name: { es: "Receptor de glucagón", en: "Glucagon receptor" },
        text: [
          {
            es: "En el laboratorio, su actividad aquí fue equilibrada con la del receptor de GLP-1.",
            en: "In the laboratory, its activity here was balanced with that at the GLP-1 receptor.",
          },
          {
            es: "En ratones con obesidad, los autores atribuyen a este receptor un mayor gasto de energía.",
            en: "In obese mice, the authors attribute higher energy expenditure to this receptor.",
          },
        ],
      },
    ],
  },
};

/** Mean change in body weight, in percentage points, as the statement gives it. */
export interface PlaceboGuess {
  statement: string;
  weeks: number;
  placebo: number;
  least: number;
  most: number;
}

export const PLACEBO_GUESSES: readonly PlaceboGuess[] = [
  { statement: "reta-research-obesity-phase2", weeks: 48, placebo: 2.1, least: 8.7, most: 24.2 },
];
