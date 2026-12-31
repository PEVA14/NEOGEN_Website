/** The strengths each product is sold in, as a label prints them. */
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
