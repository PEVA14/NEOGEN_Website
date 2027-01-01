import type { ResearchFunctionGroup } from "@/content/functions";

/**
 * THE SIX DISTANCES, from a vial to three amino acids (design D, approved
 * 2026-12-31). Each picture holds the next one at its centre, `zoom` times
 * smaller, and each group of research lines is filed at the depth of what it
 * studies. The ids are the page's anchors.
 *
 * Sizes in the copy (`research.hub.zoom.levels`): a cell in a dish about 20 µm,
 * a membrane about 4 nm, an amino acid 0.4 to 1 nm, «Cell Biology by the
 * Numbers»; the limit of a light microscope, 0.2 µm, Molecular Expressions
 * (Florida State University). The page names both.
 */
export const LEVELS = [
  { id: "vial", src: "/images/research/vial-and-dish-v1.webp", zoom: 1, groups: [] },
  {
    id: "tejido",
    src: "/images/research/tissue-v1.webp",
    zoom: 8,
    groups: ["tissue-repair"],
  },
  {
    id: "celula",
    src: "/images/research/cells-v1.webp",
    zoom: 1.9,
    groups: ["immune", "cellular"],
  },
  {
    id: "membrana",
    src: "/images/research/membrane-v1.webp",
    zoom: 8,
    groups: ["neuro-endocrine"],
  },
  { id: "receptor", src: "/images/research/receptor-v1.webp", zoom: 2.4, groups: ["metabolic"] },
  { id: "aminoacidos", src: "/images/research/tripeptide-v1.webp", zoom: 5.1, groups: [] },
] as const satisfies readonly {
  id: string;
  src: string;
  zoom: number;
  groups: readonly ResearchFunctionGroup[];
}[];

/** The chains as short as the one in the last picture that have a record. */
export const SHORT_CHAINS = ["ghk-cu", "ahk-cu", "kpv"] as const;

/** Between which two levels a light microscope stops: after the cell. */
export const LIGHT_LIMIT = 2.5;

/** `#grupo-metabolic`: the same anchor the research lines page gives a group. */
export const groupAnchor = (id: ResearchFunctionGroup) => `grupo-${id}`;
