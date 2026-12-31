import type { SourceMedia } from "./types";

/**
 * EVERY PRODUCT SHOT ON THE NEOGEN CONTAINER (owner, 2026-12-22: "we need
 * renders for the whole catalogue") — all but the flagships, which have models
 * of their own (`registry.ts`).
 *
 * One container, one rig, one camera, turned straight on: only the label
 * differs, and it is set from the registry (`drawSheetLabel`). So one version
 * and one cut-out box serve them all, and a product is a line here rather than
 * two long entries in every visitor's download.
 *
 * Shot by `npm run capture:catalogue`, which stops if a vial does not land in
 * `BOX`. To re-shoot, raise `VERSION` (images are cached for a year by name);
 * a product renamed or given new strengths needs it too. `check:media` holds
 * this list to the catalogue and to the files.
 */
export const VERSION = "studio-v1";

export const FRAME = { width: 1600, height: 2000 };

/** The cut-out's box in the frame, in pixels, and the silhouette inside it. */
export const BOX = { left: 526, top: 295, width: 548, height: 1347 };
export const PAD = 6;

/** slug → the name printed on the label. */
export const CATALOGUE_STILLS: Readonly<Record<string, string>> = {
  semaglutide: "Semaglutide",
  tirzepatide: "Tirzepatide",
  cagrilintide: "Cagrilintide",
  survodutide: "Survodutide",
  mazdutide: "Mazdutide",
  bpc157: "BPC157",
  tb500: "TB500",
  "bpc-5mg-tb-5mg": "BPC 5mg + TB 5mg",
  "bpc-10mg-tb-10mg": "BPC 10mg + TB 10mg",
  "melanotan-1": "Melanotan 1",
  "melanotan-2": "Melanotan 2",
  mgf: "MGF",
  "peg-mgf": "PEG MGF",
  hcg: "HCG",
  hmg: "HMG",
  "hgh-fragment-176-191": "HGH Fragment 176-191",
  "follistatin-344": "Follistatin 344",
  klow: "KLOW",
  tesamorelin: "Tesamorelin",
  ipamorelin: "Ipamorelin",
  sermorelin: "Sermorelin",
  thymalin: "Thymalin",
  "cjc-1295-with-dac": "CJC-1295 with DAC",
  "cjc-1295-without-dac": "CJC-1295 without DAC",
  "cjc-1295-without-dac-ipamorelin": "CJC-1295 without DAC + Ipamorelin",
  dermorphin: "Dermorphin",
  vesugen: "Vesugen",
  aod9604: "AOD9604",
  epithalon: "Epithalon",
  "ghrp-2-acetate": "GHRP-2 Acetate",
  "ghrp-6-acetate": "GHRP-6 Acetate",
  "hexarelin-acetate": "Hexarelin Acetate",
  "ahk-cu": "AHK-CU",
  "igf-1lr3": "IGF-1LR3",
  "kisspeptin-10": "KissPeptin-10",
  nad: "NAD+",
  "mots-c": "MOTS-c",
  "thymosin-alpha-1": "Thymosin Alpha-1",
  pt141: "PT141",
  "5-amino-1mq": "5-amino-1mq",
  "pe-22-28": "PE-22-28",
  humanin: "Humanin",
  cerebrolysin: "Cerebrolysin",
  cardiogen: "Cardiogen",
  cortagen: "Cortagen",
  crystagen: "Crystagen",
  "gdf-8": "GDF-8",
  melatonin: "Melatonin",
  "gonadorelin-acetate": "Gonadorelin Acetate",
  "p21-p021": "P21 (P021)",
  "snap-8": "Snap-8",
  "adipotide-fttp": "Adipotide/FTTP",
  "ace-031": "ACE-031",
  selank: "Selank",
  semax: "Semax",
  "selank-semax": "Selank+Semax",
  "oxytocin-acetate": "Oxytocin Acetate",
  "ss-31": "SS-31",
  "slu-pp-332": "SLU-PP-332",
  "lipo-c-without-b12": "Lipo-C without B12",
  "lipo-c-with-b12": "Lipo-C with B12",
  "b12-methylcobalamin": "B12 (Methylcobalamin)",
  pinealon: "Pinealon",
  "lemon-bottle": "Lemon Bottle",
  "l-carnitine": "L-carnitine",
  kpv: "KPV",
  vip: "VIP",
  "ara-290": "ARA-290",
  "fox04-dir": "FOX04-Dir",
  glutathione: "Glutathione",
  "ll-37": "LL-37",
  dsip: "DSIP",
  dihexa: "Dihexa",
  cartalax: "Cartalax",
  "relaxation-pm": "Relaxation PM",
  "super-human-blend": "SUPER Human Blend",
  "healthy-hair-skin-nails-blend": "Healthy Hair Skin Nails Blend",
  "sterile-water": "Sterile Water",
  "bac-water": "Bac. Water",
  "aa-water": "AA. Water",
  "adamax-without-adamantane": "Adamax (without adamantane)",
  "adamax-with-adamantane": "Adamax (with adamantane)",
};

/** The one set every catalogue vial stands on: cream sweep, floor and shadow. */
export const SHELF_GROUND = "/images/products/shelf-ground-v2.webp";

const file = (slug: string, suffix: string) => `/images/products/${slug}/${VERSION}${suffix}`;

export const catalogueFiles = (slug: string) => ({
  still: file(slug, ".jpg"),
  ground: file(slug, "-ground.jpg"),
  specimen: file(slug, "-specimen.webp"),
});

export function catalogueMedia(): Record<string, Partial<SourceMedia>> {
  return Object.fromEntries(
    Object.entries(CATALOGUE_STILLS).map(([slug, name]) => [
      slug,
      {
        studio: {
          src: catalogueFiles(slug).still,
          alt: {
            es: `Vial de ${name} de NEOGEN: render de estudio del envase NEOGEN, etiqueta al frente, sobre fondo neutro.`,
            en: `NEOGEN ${name} vial: studio render of the NEOGEN container, label facing forward, on a neutral background.`,
          },
          ...FRAME,
        },
      },
    ]),
  );
}
