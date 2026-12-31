/** The strengths each product is sold in, as a label prints them. */
import { CATALOGUE_STILLS } from "../../src/content/media/catalogueStills.ts";
import { generatedProducts } from "../../src/data/catalog/generated.ts";

function printed(strength) {
  switch (strength.kind) {
    case "solid":
      return `${strength.mg} MG`;
    case "blend":
      return `${strength.componentsMg.join(" + ")} MG`;
    case "iu":
      return `${strength.iu} IU`;
    default:
      return null; // volumes and solutions: settle their wording before shooting them
  }
}

/** slug → ["5 MG", "10 MG", …] */
export function catalogProducts() {
  return new Map(
    generatedProducts.map((p) => [
      p.slug,
      p.variants.map((v) => printed(v.strength)).filter(Boolean),
    ]),
  );
}

/** Products whose name is on a sheet of the owner's. */
const SHEETS = {
  reta: "3d assets/reta-v4-label.png",
  glow: "3d assets/glow-label.png",
  "ghk-cu": "3d assets/ghk-cu-label.png",
};

/** Names that are not simply the site's label name in capitals. */
const NAMES = {
  // The strength is printed under the name, so the name does not repeat it.
  "bpc-5mg-tb-5mg": "BPC + TB",
  "bpc-10mg-tb-10mg": "BPC + TB",
  "mots-c": "MOTS-c",
  "selank-semax": "SELANK + SEMAX",
};

/** One entry for every presentation that has an agreed label. */
export function presentations() {
  return [...catalogProducts()].flatMap(([slug, strengths]) =>
    strengths.map((strength) => ({
      slug,
      strength,
      id: `${slug}--${strength.toLowerCase().replaceAll(/[^a-z0-9.]+/g, "-")}`,
      ...(SHEETS[slug]
        ? { sheet: SHEETS[slug] }
        : { name: NAMES[slug] ?? CATALOGUE_STILLS[slug].toUpperCase() }),
      // Clear in every vial but this one (owner, 2026-12-21).
      contents: slug === "ghk-cu" ? "blue" : "liquid",
    })),
  );
}
