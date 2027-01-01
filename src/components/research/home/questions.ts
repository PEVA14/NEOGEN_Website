export const QUESTION_KINDS = ["guide", "compound", "line", "word"] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

/** One question of the search, as `/api/preguntas/<locale>` serves it. */
export interface Question {
  id: string;
  kind: QuestionKind;
  question: string;
  /** Runs of text; one with a definition is a word that opens. */
  answer: readonly { text: string; definition?: string; href?: string }[];
  /** Words it is also found by, never shown. */
  also: string;
  href: string;
}
