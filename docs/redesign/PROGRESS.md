# Redesign progress

| Phase                           | State                                                                                                                                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Research and audit           | Done, 30 December 2026                                                                                                                                                                                                                |
| 2. Creative direction           | **Direction B approved by the owner, 30 December 2026.** Being refined into **Direction B+** before implementation                                                                                                                    |
| 3. Photography proof of concept | Visual direction, materials and lighting approved. Trial pending final review; full batch **resumed by the owner on 2026-12-31**, as a production candidate (`docs/redesign/overnight/PROGRESS.md`). See "Phase 3, photography" below |
| 4. Implementation               | **Not started.** Waits for Direction B+                                                                                                                                                                                               |
| 5. Verification                 | Not started                                                                                                                                                                                                                           |

## Repository

Several sessions worked in this folder at once on 30 December 2026. Their work is now committed, locally only:

| Branch                           | Holds                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `staging`                        | Unchanged, at `31fccec`                                                                                 |
| `recovery/2026-12-30-checkpoint` | `b6bc6fc` prices, shipping, free water and product pages; `ed531a3` these documents and `scripts/photo` |
| `redesign/direction-b`           | Starts at `ed531a3`. **All redesign work goes here**                                                    |

- [AUDIT.md](AUDIT.md) describes the site as it stood at 20:41 that day. Label faults such as RETA's 70 MG were fixed afterwards.
- The product pages were built before direction B was approved, so they still have to be checked against [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md) and [DECISIONS.md](DECISIONS.md).
- Run one session at a time on the same files, or give each its own worktree.

## Order of work

1. ~~Commit the pricing work, create the redesign branch, update the Design Bible and `CLAUDE.md`.~~ Done, 30 December 2026.
2. **Refine direction B into Direction B+** (owner, 30 December 2026). The photography direction does not change during this. No frontend work starts before it is settled.
3. Write [Design_system.md](Design_system.md), which is **empty**: tokens, type, spacing, card, buttons and states.
4. Tokens and type in code, then header and footer.
5. Product card and catalogue, then product page, then homepage. Use the present pictures and trial renders as prototypes.
6. Owner answers Q3 (labels) and Q5 (10 ml vial), and gives the five-product trial its final review.
7. Photograph the catalogue, one image per presentation. **Resumed by the owner on 2026-12-31**, in a library of its own (`3d assets/photo/candidate-v2`).
8. Research, checkout and help pages.
9. Check the finished pages at the eight widths in the brief, in both languages. No check so far has covered a page built to the new direction.

## Phase 3, photography

| Item                           | Status (owner, 30 December 2026)                                                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Photography visual direction   | **Approved**                                                                                                                      |
| Blender materials and lighting | **Approved**                                                                                                                      |
| Product name typography        | **Approved for prototypes**                                                                                                       |
| Five-product trial             | Pending final review                                                                                                              |
| Physical label accuracy        | Pending verification                                                                                                              |
| 10 ml vial geometry            | Pending physical references                                                                                                       |
| Full render batch (132 of 147) | **Running.** Stopped by the owner after 7 drafts, resumed by the owner on 2026-12-31 as `candidate-v2`; labels still not approved |

- The vial was rebuilt for Blender Cycles and shot in three sets. No frontend file, nothing in `public/` and no catalogue image was touched.
- The five-product trial is shot. Its font is approved for prototypes; the pictures wait for the owner's final review.
- Before the pictures are final or go on the site: the trial review, Q3 and Q5, wording for the 15 volume and solution labels, and transparent cut-outs. The batch command is written and tested on one product; all 132 labels it can print were checked by eye.

## Not covered

- Page speed was not timed.
- EXOMA's cart, checkout and tablet layout were not examined.
- NEOGEN was captured at 390, 768, 1440 and 1728 px, not at all eight widths.
- Checkout, order pages and English were not audited visually.
- The accessibility scan covered four pages at one width.

## Product pages (separate session, 30 December 2026)

The owner asked this session directly to redesign the product pages, so it went ahead before a direction was approved. The code and pictures are committed in `b6bc6fc`, and purchasing is still off. Reasons are in [DECISIONS.md](DECISIONS.md), "Product pages".

| Part               | Now                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Labels             | RETA, GLOW, GHK-Cu and Semaglutide no longer print purity, route, lot, expiry or a flag. RETA no longer prints 70 MG                     |
| Gallery            | Front, label close-up, closure and what is included, with zoom. Flagships also have the live 3D vial. Every picture follows the strength |
| Presentation       | One card per strength, each with its price. The buy box, the pictures, the table and the documentation block are one selection           |
| Price              | Total for the quantity chosen, with "por vial, IVA incluido" and the sum beside it                                                       |
| Package            | "Incluido en tu compra": the vials, one 3 ml water per vial, and shipping, counted by the same rule as the order                         |
| Specifications     | A table of every presentation with contents and price, then the facts that hold for all of them                                          |
| Scientific summary | Same text, sources and markers. The duplicate link to the full record was removed                                                        |
| Documentation      | Same policy text. It now sits after the science, without instrument marks                                                                |
| Shipping           | New section: coverage, cost, time and the priority option, built from the confirmed facts                                                |
| Page               | Section numbers, codes such as P-01, the RETA caption over the frame, the flagship slogans and the large interlude were removed          |

### Checked

- 12 products at the eight widths in the brief: 288 combinations of width and strength. Price, heading, table row and label picture agreed in all of them, with no sideways scroll and no console errors. Spanish for ten products, English for two.
- All 147 label pictures, by eye on one sheet and by `check:media` against the catalogue. The check was tested with a wrong strength and it failed as it should.
- Bag: three Tirzepatide 40 mg arrive as three, with three free waters.
- Production build with purchasing off: the button is disabled and the regulatory message shows.
- axe, WCAG A/AA and best practice: no violations on six pages, nor in the zoom dialog.
- Lint, types, the eleven data checks, the build and `check:output` pass.

### Not done

- Not tried on a real phone or in Safari, and speed was not measured.
- The homepage and the catalogue cards still print a range such as "5 – 60 MG" on one vial.
- The per-strength pictures add 12 MB to `public/`.
- The Cycles pictures from Phase 3 are not used here. They cannot simply replace these files: the gallery needs a cut-out vial and a separate background, and the Cycles pictures are finished scenes.
