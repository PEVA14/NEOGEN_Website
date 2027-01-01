import type { Locale } from "@/i18n/config";

/** Where a result was obtained. `lab` is anything outside an organism: cells, tissue, a receptor, a model on a computer. */
export type EvidenceModel = "lab" | "animal" | "human";
export const EVIDENCE_MODELS: readonly EvidenceModel[] = ["lab", "animal", "human"];

export type Bilingual = Readonly<Record<Locale, string>>;

export interface EvidenceMark {
  /** `mention`: the text names the model and reports no result in it, so it fills no shelf. */
  seenIn?: readonly { model: EvidenceModel; quote: Bilingual; mention?: true }[];
  people?: number;
  phase?: 1 | 2 | 3;
  review?: true;
}

/** How far a compound's cited literature goes, and what it leaves open. */
export interface Reach {
  reach: Bilingual;
  open: Bilingual;
  /** An empty shelf that needs its own words. */
  empty?: Partial<Record<EvidenceModel, Bilingual>>;
}
