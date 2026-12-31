/**
 * THE SPECIFICATIONS RIBBON'S BENCH — what every product's ribbon is made of.
 * Plain data (no three.js), so `check:media` can read it.
 */

/** The bench's vial: a bare container (no label), rendered on the page's paper. */
export interface BenchVial {
  src: string;
  width: number;
  height: number;
  /**
   * The model it was rendered from. `check:media` holds every bench's page
   * model to the same container — geometry and materials, all but the label's
   * picture, which the still does not show.
   */
  model: string;
  /** Its straight body, as shares of the image height — where the band sits. */
  bodyTop: number;
  bodyBottom: number;
  /** Half its width at the body, as a share of the image height. */
  radius: number;
}

export interface Bench {
  vial: BenchVial;
  /** The label's stripe, left to right: three stops of one gradient. */
  stripe: readonly [string, string, string];
  /** The label's accent ink — the presentation range. */
  ink: string;
}

/*
 * EVERY PRODUCT SHIPS IN ONE CONTAINER — the V5 vial — under one label
 * design, re-lettered per product (`content/media/registry.ts`). The flagships'
 * models differ only in the label's picture, and every other product is shot
 * on RETA's container wearing its own name. So one still of the bare
 * container is every product's bench vial, and the label's colours are every
 * product's band; the name and range on the vial are drawn per product at run
 * time (`RibbonOverlay`, `drawWords`).
 */
const V5_BARE: BenchVial = {
  src: "/images/containers/v5-traced.webp",
  width: 960,
  height: 2404,
  model: "/models/reta-v12.glb",
  bodyTop: 0.35,
  bodyBottom: 0.955,
  radius: 0.1997,
};

/** The bench product pages set section 02 on, unless `benchFor` says otherwise. */
export const BENCH: Bench = {
  vial: V5_BARE,
  // The label's stripe, ink to navy, and its navy.
  stripe: ["#010104", "#1b1a67", "#3432c8"],
  ink: "#00167a",
};

/* The one product whose contents look different: blue liquid, seen below the
   band. The same vial from the same camera, so the measurements hold. */
const GHK_BENCH: Bench = {
  ...BENCH,
  vial: {
    ...V5_BARE,
    src: "/images/containers/v5-traced-ghk-cu.webp",
    model: "/models/ghk-cu-v10.glb",
  },
};

export function benchFor(slug: string): Bench {
  return slug === "ghk-cu" ? GHK_BENCH : BENCH;
}
