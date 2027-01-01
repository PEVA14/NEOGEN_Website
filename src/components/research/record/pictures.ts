import type { ResearchFunctionGroup } from "@/content/functions";

/**
 * THE PICTURE A COMPOUND IS SEEN IN: the depth of what its first research line
 * studies. Illustrations rendered in Blender (`scripts/investigacion-lab`),
 * never micrographs, and captioned so. The peptide is the blue one.
 */
export type RecordPicture = "tissue" | "cells" | "membrane" | "receptor" | "three" | "tripeptide";

export const PICTURE_FILE: Readonly<Record<RecordPicture, string>> = {
  tissue: "/images/research/tissue-v1.webp",
  cells: "/images/research/cells-v1.webp",
  membrane: "/images/research/membrane-v1.webp",
  receptor: "/images/research/receptor-v1.webp",
  three: "/images/research/receptors-three-v1.webp",
  tripeptide: "/images/research/tripeptide-v1.webp",
};

/** Where each receptor stands across `three`, as a fraction of its width. */
export const RECEPTOR_AT: readonly number[] = [0.235, 0.497, 0.767];

const BY_GROUP: Readonly<Record<ResearchFunctionGroup, RecordPicture>> = {
  "tissue-repair": "tissue",
  immune: "cells",
  cellular: "cells",
  "neuro-endocrine": "membrane",
  metabolic: "receptor",
};

/** Retatrutide acts on three receptors; GHK is the peptide drawn atom by atom. */
const OWN: Readonly<Record<string, RecordPicture>> = { reta: "three", "ghk-cu": "tripeptide" };

export const recordPicture = (slug: string, group: ResearchFunctionGroup | undefined) =>
  OWN[slug] ?? BY_GROUP[group ?? "cellular"];
