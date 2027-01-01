import { compoundRecord, hasRecord } from "./compendium";

import type { Locale } from "@/i18n/config";

/**
 * HOW LONG THE CHAINS WE SELL ARE, and which pieces the shortest are made of.
 * The peptide article's figures use these and nothing else. Each carries the
 * words of its own published record that say it; `check:content` fails when
 * they are no longer there. A compound whose record does not say its length
 * is not listed, whatever is known of it elsewhere.
 */
export type Piece = "G" | "H" | "K" | "A" | "P" | "V";

export const PIECES: readonly Piece[] = ["G", "H", "K", "A", "P", "V"];

export interface Chain {
  slug: string;
  /** Without the copper, for the two that are sold bound to it. */
  name: string;
  length: number;
  sequence?: readonly Piece[];
  copper?: true;
  says: Readonly<Record<Locale, string>>;
}

export const CHAINS: readonly Chain[] = [
  {
    slug: "ghk-cu",
    name: "GHK",
    length: 3,
    sequence: ["G", "H", "K"],
    copper: true,
    says: {
      es: "GHK (glicil-L-histidil-L-lisina) es un tripéptido",
      en: "GHK (glycyl-L-histidyl-L-lysine) is a tripeptide",
    },
  },
  {
    slug: "ahk-cu",
    name: "AHK",
    length: 3,
    sequence: ["A", "H", "K"],
    copper: true,
    says: {
      es: "tripéptido L-alanil-L-histidil-L-lisina con cobre",
      en: "tripeptide L-alanyl-L-histidyl-L-lysine with copper",
    },
  },
  {
    slug: "kpv",
    name: "KPV",
    length: 3,
    sequence: ["K", "P", "V"],
    says: {
      es: "KPV es un tripéptido (Lys-Pro-Val)",
      en: "KPV is a tripeptide (Lys-Pro-Val)",
    },
  },
  {
    slug: "ipamorelin",
    name: "Ipamorelin",
    length: 5,
    says: { es: "es un pentapéptido", en: "is a pentapeptide" },
  },
  {
    slug: "ara-290",
    name: "ARA-290",
    length: 11,
    says: { es: "péptido de 11 aminoácidos", en: "11-amino-acid peptide" },
  },
  {
    slug: "mots-c",
    name: "MOTS-c",
    length: 16,
    says: { es: "péptido de 16 aminoácidos", en: "16-amino-acid peptide" },
  },
];

/** Whether the compound's published record still says it, in both languages. */
export const isStated = (chain: Chain): boolean =>
  hasRecord(chain.slug) &&
  (["es", "en"] as const).every((locale) =>
    JSON.stringify(compoundRecord(chain.slug, locale)).includes(chain.says[locale]),
  );

export const statedChains = (): readonly Chain[] => CHAINS.filter(isStated);
