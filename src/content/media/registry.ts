import { catalogueMedia } from "./catalogueStills";

import type { SourceMedia } from "./types";

/**
 * THE MEDIA REGISTRY — every declared asset, keyed by product slug.
 *
 * A file in `public/` does nothing until it is named here. That indirection is
 * the point: it keeps alt text mandatory, keeps intrinsic dimensions next to
 * the path where a validator can check both, and means one entry lights a
 * product up across the card, the product page and its social card at once.
 *
 * SPARSE ON PURPOSE. A product with no entry is not an error and not a gap in
 * the data — it is a product that has not been photographed. `productMedia()`
 * fills in the empty shape, so no component has to know the difference.
 *
 * See `public/images/README.md` for where the files go.
 */
/*
 * THE FIFTH-GENERATION VIAL (owner, 2026-12-21: "make brand new ones"). All
 * four models below are one new container, modelled from photographs of the
 * real product by `scripts/build-vial.py` — blue flip-off top, aluminium
 * crimp, grey stopper, liquid, and the label wrapped round to a bare strip of
 * glass — each wearing the label sheet it already had. The vials hold
 * liquid, blue in GHK-Cu and clear in every other (owner, 2026-12-21). The notes further down
 * on V4 are the history of those label sheets, and still true of them.
 */
export const MEDIA: Readonly<Record<string, Partial<SourceMedia>>> = {
  /* Every product without a model of its own, shot on the shared container. */
  ...catalogueMedia(),

  /*
   * RETA — the fourth-generation vial (owner export `RETA_VIAL_V4.glb`,
   * 2026-09-21), served as `reta-v7.glb`.
   *
   * THE NUMBER COUNTS SERVED FILES, NOT BLENDER EXPORTS. Models are served
   * `immutable, max-age=31536000`, so the URL is the cache key and a name is
   * spent the moment a browser fetches it: `reta-v3.glb` went out with two
   * different labels, `reta-v4.glb` was the V3 export, and `reta-v5.glb` was
   * an earlier cut of this V4 opened in a preview, and `reta-v6.glb` the
   * cut before this one. Re-writing bytes under any
   * of those names would leave a browser on the old picture.
   *
   * A DIFFERENT CONTAINER. V4 is a crimp-top vial — shouldered body, narrow
   * neck, crimped aluminium cap — where V2 and V3 were the wide straight-sided
   * jar. The web layer normalises height and position, so it drops in; but it
   * is not the canonical container `NEUTRAL_RIG` renders generic products on
   * (`reta-v2.glb`). Since 2026-09-25 GLOW and GHK-Cu ship on it too, wearing
   * this label re-lettered, so the three flagships share one shape and one
   * label design again. Its label has UVs and a 2048² sheet;
   * the preparation step is `--jpeg 92` and nothing else.
   *
   * THE LABEL IS SET FROM THE REGISTRY (2026-12-30). Until `reta-v11.glb`
   * the three flagships wore the packaging draft: 70 MG on a product sold
   * from 5 to 60 mg, and a purity figure, a route of use, a lot, an expiry, a
   * storage line and a flag that no record supports. From v12 they wear the
   * sheet every other product wears (`studio/label.ts`, `drawSheetLabel`), and
   * the product page re-letters it to the presentation selected. The draft
   * models stay on disk, unserved.
   *
   * `reta-v2.glb` STAYS: it is the canonical container every non-flagship
   * product is rendered on, and the label geometry `studio/label.ts` is
   * measured against.
   *
   * There is no photograph and no rendered poster, so the viewer falls back to
   * the diagrammatic silhouette while it loads and for anyone without WebGL.
   *
   * TODO(assets): capture `poster.jpg` from the live scene once its lighting
   * is signed off. A poster that disagrees with the canvas is worse than none,
   * which is why this is null rather than a rough render.
   */
  reta: {
    model: "/models/reta-v12.glb",
    /*
     * THE STUDIO STILL (prototype, 2026-09-18, awaiting owner approval).
     *
     * The real GLB — its geometry and its own RETA label — rendered by the
     * studio rig (`components/experience/studio/rig.ts`, RETA_RIG) and captured
     * at 1600×2000 from `/es/estudio/reta`. A render, not a photograph: it is
     * the catalogue card's image and never the product's `primary`.
     *
     * VERSIONED FILENAME, re-captured on the third-generation vial
     * (2026-09-21). Images carry a one-year immutable cache and the optimizer
     * keys on the URL, so re-rendering into the old name leaves every visitor —
     * and the local dev server — looking at the previous picture.
     *
     * v9 (2026-09-22): the spun-aluminium cap (`capFinish.ts`). It also carries
     * the glass-depth scaling that landed after v8, which reads the V4 body
     * darker and more refractive — owner-approved with the re-capture.
     *
     * v10 (2026-09-26): clear glass (owner: "make it look clear"). The body
     * had read as black: the dark set showed through it, under a tint that
     * V4's depth had made heavy. A backlight card only the glass sees
     * (`RefractionBacklight`) and a near-clear tint fixed it for all three
     * flagship rigs; GLOW and GHK-Cu were re-captured with it (v5).
     */
    studio: {
      src: "/images/products/reta/studio-v15.jpg",
      alt: {
        es: "Vial RETA de NEOGEN: render de estudio del modelo 3D, etiqueta al frente, sobre fondo azul oscuro.",
        en: "NEOGEN RETA vial: studio render of the 3D model, label facing forward, on a dark blue background.",
      },
      width: 1600,
      height: 2000,
    },
  },

  /*
   * GHK-Cu — the V4 crimp-top wearing the RETA label design, re-lettered
   * (2026-09-25). Until then it was the owner's export on the wide jar
   * (`ghk-cu.glb`, 2026-09-19) with its own artwork.
   *
   * Since 2026-12-30 its label is set from the registry, as RETA's is (above).
   */
  "ghk-cu": {
    model: "/models/ghk-cu-v10.glb",
    /* Its own vial on the copper rig (GHK_RIG): a neutral key so the label
       stays true, and copper laid down the right edge of the glass. */
    studio: {
      src: "/images/products/ghk-cu/studio-v11.jpg",
      alt: {
        es: "Vial GHK-Cu de NEOGEN: render de estudio del modelo 3D, etiqueta al frente, sobre fondo cobre oscuro.",
        en: "NEOGEN GHK-Cu vial: studio render of the 3D model, label facing forward, on a dark copper background.",
      },
      width: 1600,
      height: 2000,
    },
  },

  /*
   * GLOW — one presentation, 70 mg. Its label is set from the registry, as
   * RETA's is (above). Inside the amber world.
   *
   * All three flagships ship a model; the rest of the catalogue is shot on the
   * shared container (`catalogueStills.ts`).
   */
  glow: {
    model: "/models/glow-v9.glb",
    /* Its own vial on the amber rig (GLOW_RIG): the pool behind the glass lights
       it from behind, and the cap takes the world's gold. */
    studio: {
      src: "/images/products/glow/studio-v10.jpg",
      alt: {
        es: "Vial GLOW de NEOGEN: render de estudio del modelo 3D, etiqueta al frente, sobre fondo ámbar oscuro.",
        en: "NEOGEN GLOW vial: studio render of the 3D model, label facing forward, on a dark amber background.",
      },
      width: 1600,
      height: 2000,
    },
  },
};

/**
 * ARTWORK THAT IS A DRAFT, AND MUST NOT GO PUBLIC AS IT IS.
 *
 * A printed label is read by a customer, so what it says is content and is
 * held to the same rule as any other public sentence. A model can nevertheless
 * be useful with draft artwork on it — the owner is designing the packaging
 * and needs to see it in place — so the file ships and the debt is DECLARED
 * rather than remembered.
 *
 * `check:media` prints every entry here on every run, and §6 of
 * `PROJECT_STATE.md` carries it as a launch blocker. An empty list is the
 * normal state; an entry is a promise to come back.
 */
export const DEMO_ARTWORK: readonly {
  /** A served model whose printed label is a draft. */
  model?: string;
  /** A published image of one — a still is as public as the model it renders. */
  image?: string;
  says: string;
  why: string;
}[] = [];
