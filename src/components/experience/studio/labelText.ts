/**
 * WHAT A VIAL'S LABEL SAYS — apart from how it is drawn (`label.ts`), so a
 * page can decide the words without loading three.js.
 */
export interface StudioLabel {
  /** The registry name, printed as the label's headline. */
  name: string;
  /** The secondary line — a strength, or the range: "5 mg – 30 mg". */
  line: string;
  /** Print `name` as written. "GHK-Cu" is a chemical symbol, not a word. */
  verbatim?: boolean;
}

/**
 * THE COMPOUND AS ITS VIAL PRINTS IT, where that is not the catalogue's fuller
 * name. The owner's own label artwork prints these three this way; every other
 * vial prints the registry name.
 */
const PRINTED_NAMES: Readonly<Record<string, string>> = {
  reta: "Retatrutide",
  glow: "GLOW",
  "ghk-cu": "GHK-Cu",
};

/** The label for a product and the presentation — or range — it stands for. */
export function labelFor(slug: string, name: string, line: string): StudioLabel {
  return { name: PRINTED_NAMES[slug] ?? name, line, verbatim: slug === "ghk-cu" };
}
