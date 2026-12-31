# Redesign progress

| Phase                           | State                                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Research and audit           | Done, 30 December 2026                                                                                                                |
| 2. Creative direction           | Done; **direction B approved by the owner, 30 December 2026**                                                                         |
| 3. Photography proof of concept | Vial approved, 30 December 2026; set C approved with the real box; five-product trial shot, **waiting for approval**. See [Photography.md](Photography.md) |
| 4. Implementation               | Direction settled. Prerequisites below are still open                                                                                 |
| 5. Verification                 | Not started                                                                                                                           |

## Other sessions are editing this checkout

While this audit ran, other sessions in the same folder changed application code: the product stage and gallery, the purchase panel, the product card, label text, new per-strength images and new 3D models. This audit made none of those changes.

- The audit describes the tree as it stood at 20:41. Some faults, such as RETA's 70 MG, are already being fixed.
- Direction B is now the reference for all page work. Anything built before the approval should be checked against [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md) and the exceptions in [DECISIONS.md](DECISIONS.md).
- The photography and label corrections are useful in all three directions and can continue.
- All of it sits on `staging` with the uncommitted pricing change. The brief asks for a separate redesign branch, so commit the pricing work first.

## Order of work

1. Owner answers Q3 and Q5 in [DECISIONS.md](DECISIONS.md).
2. Commit pricing, create the redesign branch, update the Design Bible and `CLAUDE.md`.
3. Finish the RETA photographs and pass the Phase 3 test.
4. Tokens and type, then header and footer.
5. Product card and catalogue, then product page, then homepage.
6. Photograph the catalogue, one image per presentation.
7. Research, checkout and help pages.
8. Check at the eight widths in the brief, in both languages.

## Phase 3, photography

- The vial was rebuilt for Blender Cycles and shot in three sets. No frontend file, nothing in `public/` and no catalogue image was touched.
- Next, once approved: the owner's answers to Q3 to Q5 and Q9, then a trial of about five products before all 147.

## Not covered

- Page speed was not timed.
- EXOMA's cart, checkout and tablet layout were not examined.
- NEOGEN was captured at 390, 768, 1440 and 1728 px, not at all eight widths.
- Checkout, order pages and English were not audited visually.
- The accessibility scan covered four pages at one width.

## Product pages (separate session, 30 December 2026)

The owner asked this session directly to redesign the product pages, so it went ahead before a direction was approved. The code and pictures are in the working tree on `staging`, uncommitted, and purchasing is still off. Reasons are in [DECISIONS.md](DECISIONS.md), "Product pages".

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
- The Cycles pictures from Phase 3 are not used here. They can replace these files without touching the page.
