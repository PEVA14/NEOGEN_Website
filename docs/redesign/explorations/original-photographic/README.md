# NEOGEN: original identity, new photography

30 December 2026. Exploration only: nothing in `src/`, `public/`, the shared documents or the photo pipeline was changed.

## Open these

| Page | File |
| - | - |
| Homepage | `homepage/index.html` |
| Catalogue C1, Original refined | `catalog-c1/index.html` |
| Catalogue C2, Photographic commercial | `catalog-c2/index.html` |
| RETA | `product/reta.html` |
| Tirzepatide | `product/tirzepatide.html` |
| Comparisons and photo contact sheet | `comparisons/` |
| Every page at 390, 768, 1440, 1728 | `comparisons/evolution/` |

The pages are built from the original's own markup and stylesheet. Links that lead outside these five pages do nothing. An internet connection is needed for the italic typeface only.

## Recommendation

**Use this evolution, with catalogue C2.** C2 shows the first row of products on a laptop's first screen, lets the customer change strength on the card, and gives every product the same card. C1 is the safer step: it keeps the sidebar and the coloured cards, but its header and conditions leave only the top edge of the first row visible at 1440 x 900.

If C2's light header feels too far from the original, use C1's dark photograph above C2's shop bar and cards. They share the same data and script.

## What was preserved

Logo and navigation, condensed capitals, monospace details, warm neutrals, the dark hero with its poster name and tilted vial, "Explora NEOGEN", the three worlds and their copy, the area explorer, the evidence band, the directory, the footer, all prices, shipping copy, references and the closed purchase button.

## What changed, and the problem it solves

| Change | Problem |
| - | - |
| Hero is a photograph: letters are solid, the vial casts light and floats in front | The vial looked pasted over flat type |
| Hero action is a button | It was a small underlined line |
| "Del *catálogo*" with six vials replaces "Tres mundos" and "85 compuestos. 8 áreas." | Both repeated the section above or below |
| Each world has its own set: black steel, amber sun, raw copper | One vial on three coloured gradients |
| Cards show one strength with its own picture, label and price | "Desde $799" beside a range did not say what was pictured |
| Flagships keep their dark worlds at the normal card size | Double-width cards broke the grid |
| Smallest text is 12 px | It was 11 px |
| On phones the homepage directory shows the eight areas only | The full list was about a third of the page |
| An italic serif in three headings (homepage only) | Only there; never on labels, prices, filters or navigation |

The serif works where a photograph sits beside it. I would not add it to more headings.

## Shot list and status

Every vial uses the approved crimp-top model. **No label has been checked against the physical product.**

| # | Picture | Used in | Status |
| - | - | - | - |
| 1, 2 | Dark hero, wide and phone | Homepage | Ready once the label is checked |
| 3 | Six vials before NEOGEN | Homepage | Ready once six labels are checked |
| 4 | Panorama, late sun | Homepage, Tirzepatide | Ready once labels are checked |
| 5, 6 | Row in the dark; grid from above | C1, C2 headers | Same |
| 7, 8, 9 | RETA, GLOW, GHK-Cu worlds | Homepage, cards, RETA | Same |
| 10 | Still life with glass and metal | RETA | Same |
| 11 | Macro of the closure | Homepage, products | **Ready: shows no label** |
| 12, 13 | Macro of the base; of the label | Homepage, RETA | Once labels are checked |
| 14 | Studio float | RETA | Same |
| 15 | Box with vials | No page | **Conceptual. The box is not a confirmed deliverable** |

Catalogue pictures (132 strengths) are **composites of one photograph**: the set was rendered with a white and a black label, then each existing printed label was placed by arithmetic. The production render batch was not started.

## Still open

- **Labels:** check every name and strength against the real product.
- **Seven products have no picture** (L-carnitine, three 10 ml blends, three waters). They say "Fotografía pendiente". No 10 ml vial was invented.
- **GHK-Cu colour:** blue liquid in the six, the panorama, the macro and its world; clear in the light catalogue composite. Confirm which is true.
- **Sources:** the original's bacteriostatic water picture is still the old one.
- **Live 3D:** these pages use photographs where the site has a moving 3D vial. Whether the 3D view stays in RETA's gallery is still decision D5.
- **Dermorphin** has no price in the data. It says "Precio por confirmar".
- **Swap to confirm:** on the homepage, Semaglutide takes L-carnitine's place in the area explorer, because L-carnitine has no picture.
- **References looked at:** few, and lightly. Some brand sites blocked automated visits.
- **Motion:** the original's scroll reveals still run on the homepage; the hero float and depth are new, simple CSS. I checked still frames while scrolling at 390 and 1440, not the feel of the movement.
- **Not tested:** screen readers, Safari, Firefox, real phones, loading speed.

## Checks run

- 20 screenshots (five pages, four widths): no sideways scrolling, missing pictures or script errors.
- 263 behaviour checks: picture, label, strength and price agree on all 85 cards in both catalogues and on every strength of both product pages; filters count correctly; purchase stays off.

## Rebuild

`scripts/render.sh` (Blender), `relabel.py`, `export-photos.mjs`, `export-data.mjs`, `snapshot.mjs`, `build.mjs`, `shoot.mjs`, `check.mjs`, `boards.mjs`.
