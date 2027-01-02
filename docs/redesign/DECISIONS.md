# Redesign decisions

Status values: **proposed** (needs the owner), **approved**, **rejected**. **Direction B, the Glass Bench, was approved by the owner on 30 December 2026.**

## Needed from the owner

| #   | Question                                                                | Recommendation                                                                                                  | Why it matters                                                                                          |
| --- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Q1  | Which direction?                                                        | **Answered: B, the Glass Bench**                                                                                | Everything in Phase 4 follows from it                                                                   |
| Q2  | Remove effects copy from cards and product headers?                     | **Answered: keep it** (owner, 30 December 2026)                                                                 | The audit recommended removing it. Include it in the regulatory review before purchasing is switched on |
| Q3  | Is the clean label the one physically printed?                          | **Answered:** "the labels are fine like that" (owner, 31 December 2026)                                         | Decides every final image                                                                               |
| Q4  | Powder or liquid in the photographs?                                    | **Answered: liquid** (see P4)                                                                                   | Pictures must match the product                                                                         |
| Q5  | What do the 10 ml products look like?                                   | **Pending** until the owner sends references and measurements                                                   | 12 presentations are shown in the wrong vial. Nothing is modelled before then                           |
| Q6  | Can any certificate be produced, for which lot and by which laboratory? | Publish the first real ones before launch                                                                       | The largest trust gap, and design cannot fill it                                                        |
| Q7  | Seller name, address, support email, returns terms, WhatsApp?           | Supply them for the footer and help page                                                                        | Buyers cannot see who they are paying                                                                   |
| Q8  | What packaging does the customer receive?                               | **Partly answered:** the box, from photographs. Send the parcel and the inside of the box, or skip those images | We will not invent any                                                                                  |

## Part of direction B

D1 to D8 and D10 describe direction B and were approved with it, except where the owner has given a more specific answer:

- **D2:** RETA, GLOW and GHK-Cu keep their dark openings on their own product pages (PP4). Everywhere else, including the homepage and catalogue, they use the same light page and card as other products.
- **D5:** no 3D on the homepage. On the three flagship product pages the 3D vial is currently one view of the gallery (PP3); the owner has not ruled on that.

D9 and D11 depend on data that does not exist yet and stay **proposed**.

| #   | Decision                                                                                        | Replaces                                                    |
| --- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| D1  | The product leads and the interface stays neutral                                               | "The interface reacts to the product" (Design Bible)        |
| D2  | One light shop. The three flagships use the same page and card as everything else               | Three dark product worlds                                   |
| D3  | One product card, one size                                                                      | Three formats, two variants, signature tiles                |
| D4  | Offline Cycles photographs, one per presentation                                                | Real-time renders, one per product                          |
| D5  | No 3D on the homepage or product page by default. It returns only if it answers a real question | Three.js scenes in both places                              |
| D6  | Instrument Sans at normal width, 13 px minimum, mono for codes only                             | Condensed uppercase and 11 px mono                          |
| D7  | Areas are filters and headings, without their own colours                                       | Eight area palettes                                         |
| D8  | Search in the header; the catalogue grid visible on the first screen                            | Dark catalogue opening, flagships and areas before the grid |
| D9  | Public certificate register, shown only when it has entries                                     | Certificates on request after purchase                      |
| D10 | Every card states strength, "1 vial" and price                                                  | "Desde $X" with a range                                     |
| D11 | Availability and documentation filters stay hidden until real data exists                       | Forcing them on, as the brief suggests                      |

D1, D2, D5 and D7 contradicted the old Design Bible and `CLAUDE.md`. Both were updated on 30 December 2026, at the owner's request, together with PROJECT_STATE, LAUNCH_PLAN, CONVENTIONS and the MVP scope.

## Where we disagree with the brief

- **Four or five columns:** four at 1440 px. Five makes the label unreadable, and the label is the point.
- **Eleven homepage sections:** eight. Documentation and quality are one topic until certificates exist.
- **Documentation on every card:** no. Repeating "none" 85 times advertises the gap.
- **Packaging section:** wait for real packaging.

## Settled during the audit

| Decision                                     | Reason                                                            |
| -------------------------------------------- | ----------------------------------------------------------------- |
| EXOMA captures stay in `references/private/` | They are another company's assets and that folder is never pushed |
| No application code changed in this phase    | The owner's instruction                                           |

## Phase 3, photography

These detail D4. The pictures are in [Photography.md](Photography.md).

| #   | Decision                                                                                                                | Status                                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| P1  | Clinical for every card and the first product picture; Physical as the second; Editorial for the homepage and campaigns | Proposed. Direction B puts Physical in the hero instead: compare the two pictures        |
| P2  | A label prints one strength, and `label.mjs` refuses one the catalogue does not sell                                    | Proposed for the catalogue                                                               |
| P3  | Purity, lot, expiry, route, storage and flag stay off until a record supports them                                      | Existing rule, kept. See Q3                                                              |
| P4  | The vials show liquid                                                                                                   | **Approved** by the owner, 30 December, answering Q4. The photographed vial holds powder |
| P5  | The V5 dimensions stay; they match the owner's photographs                                                              | Settled                                                                                  |
| P6  | No packaging or 10 ml vial is modelled without photographs of the real one                                              | Proposed. See Q5 and Q8                                                                  |
| P7  | The vial itself (glass, seal, cap, stopper, label)                                                                      | **Approved** by the owner, 30 December                                                   |
| P8  | Set C shows the real NEOGEN box instead of the cobalt block                                                             | **Approved** by the owner, 30 December. Built from their photographs                     |
| P9  | The box is drawn without its flag and "MADE IN USA", and its purity and sterility faces stay out of the picture         | Follows P3. **The owner should confirm:** the real box prints them                       |

**Q9, answered for prototypes (owner, 30 December 2026):** the current name typeface, Instrument Sans, and shortened blend names such as "BPC + TB" are acceptable **for visual prototypes**. Final use waits for a comparison with the physical labels (Q3). The owner confirmed the font in the photography session the same day. That approval covers the font only: the five-product trial is pending final review.

**Photography status (owner, 30 December 2026):** the visual direction and the Blender materials and lighting are **approved**. The full batch is **on hold**: the owner started it and stopped it the same day, after seven draft pictures. The trial review and the label check are still pending. The complete list is in [PROGRESS.md](PROGRESS.md), "Phase 3, photography".

**Direction B+:** the owner will refine the approved website direction before implementation. The photography direction stays unchanged meanwhile.

## Homepage and catalogue opening (31 December 2026)

| #   | Decision                                                                                                                                                                                              | Status                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| E1  | "Explora NEOGEN" is Políptico on every screen: one vial cut into five panels, each in its own light. Lying across a computer, standing on a phone or an upright tablet                                | **Approved** by the owner, 31 December. An exception to D7: here each area keeps a pigment of its own |
| E2  | Cantera, the blocks of stone chosen earlier the same day for computers and tablets, is a review page only                                                                                             | Replaced by E1, by the owner, 31 December                                                             |
| E3  | The catalogue's row of vials uses Lámpara: the pointer is the only light. Nothing plays by itself                                                                                                     | **Approved** by the owner, 31 December                                                                |
| E4  | The catalogue sets five products per row from 1280 px, four beside the open filters; tablets and phones keep three and two. A flagship still takes two places                                         | **Approved** by the owner, 31 December 2026                                                           |
| E5  | In Explora, Productos has no wall: the vial stands on the page's own white. The panels open only when the pointer moves, never because the page scrolled under it, and they enter at their full width | **Approved** by the owner, 31 December. The pictures are `poly-page*`; `poly-sun*` is kept, unused    |
| E6  | The homepage closes on three rows of whole vials standing on the page's own white, with no ground of their own                                                                                        | Asked for by the owner, 31 December. `catalogue-grid.webp`, which it replaces, is kept, unused        |

They live on the local branch `noche/2026-12-31`. What they replace is kept as review pages.

### Bag and checkout (31 December 2026)

| #   | Decision                                                                                                                                                                         | Status                                             |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| C1  | Direction A, "La repisa": the bag, the order summary and the order pages show the vials bought standing on one photographed stone ledge. Direction B, "La noche", stays a mockup | **Approved** by the owner, 31 December             |
| C2  | The picture shows the exact number of vials of a product up to five, then stays at five; the number beside it is always exact                                                    | Approved with C1                                   |
| C3  | The rewritten checkout sentences, among them "Por ahora los envíos no incluyen cadena de frío"                                                                                   | In the build. **The owner should still read them** |

### Research (31 December 2026)

| #   | Decision                                                                                                                                                                                                                                                                                                           | Status                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| I1  | Design D, "the mix": it opens in sunlight, goes dark as the reader gets closer, and turns white to read. A's clear pictures and few words, B's reading depth, opening words and search, C's zoom                                                                                                                   | **Approved** by the owner, 31 December                                      |
| I2  | Research may use dark pictures on its own pages. A second exception to "One light shop", beside the three flagship openings; long text is always on white                                                                                                                                                          | Approved with I1                                                            |
| I3  | The one-sentence summary of each compound (`STUDIED_FOR`, BATCH_7)                                                                                                                                                                                                                                                 | **Approved** by the owner, 1 January 2027, in Research only (I10)           |
| I4  | Who each statement was seen in (cells, animals, people) and the 13 exact phrases that replace the mark where it would mislead                                                                                                                                                                                      | **Approved** by the owner, 1 January 2027                                   |
| I5  | The 62 compound pages on the real site, in design D, in Spanish and English. The texts of I3 and I4 stayed held until 1 January 2027; they are numbered in `docs/reviews/research-texts.md`                                                                                                                        | **Approved** by the owner, 31 December                                      |
| I6  | Research's homepage on the real site, in design D, in Spanish and English. Its new texts are section F of `docs/reviews/research-texts.md`                                                                                                                                                                         | **Approved** by the owner, 1 January 2027                                   |
| I7  | The article “¿Qué es un péptido?” on the real site: the reader builds the molecule by scrolling, then moves three figures between the blocks of the approved guide. Research's homepage leads beginners to it. New texts: section G of `docs/reviews/research-texts.md`                                            | **Approved** by the owner, 1 January 2027                                   |
| I8  | The rest of Research in design D: glossary, references with a chart by year, handling, lines and each line, start here, the short guides, the compounds index with its quick view, quality, the map, and the section's menu and trail (these two also change on the pages of I5 to I7). No scientific text changes | **Approved** by the owner, 1 January 2027                                   |
| I9  | The header's "Péptidos" opens the "¿Qué es un péptido?" guide; the old page at `/peptidos` is gone and its address redirects there                                                                                                                                                                                 | **Decided** by the owner, 1 January 2027                                    |
| I10 | Once approved, the summaries of I3 show in Research only, not on product cards or product pages (`PLAIN_SUMMARIES_IN_SHOP`, off)                                                                                                                                                                                   | **Decided** by the owner, 1 January 2027; the shop waits for a legal review |

### About (2 January 2027)

| #   | Decision                                                                                                                                                                                                                         | Status                                                                  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| N1  | "Una silla más" at `/nosotros`: the owner's text, acted out by a blue chair in a sunlit room. Two moving scenes, an exception to "no scroll scenes", because the owner asked for a dynamic, striking page with a strong identity | **Accepted:** the owner had it merged into local `main`, 2 January 2027 |

### The homepage's order (31 December 2026, at the owner's request)

"Los primeros tres bloques están bien pero lo demás puede organizarse de una mejor manera … no me refiero a cambiar cada componente."

| #   | Decision                                                                                                                                      | Reason                                                                                                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| H1  | After the hero, Del catálogo, Explora and the offer: by area, evidence, the three worlds with RETA, GLOW and GHK-Cu in turn, areas, catalogue | Each subject in one place, and the ground goes from light to dark once instead of four times. Replaces "no two Impact sections adjacent" |
| H2  | A 3D stage keeps the shared canvas until its vial leaves the window                                                                           | The worlds now follow one another; by ratio alone the outgoing vial vanished while it was still in view                                  |
| H3  | The offer is two photographs of one set: the real box with a vial, and the 3 ml water                                                         | The box is P8's. The section said "3 ml" beside a label that read "3 – 10 ML"                                                            |
| H4  | The water was not printed on a new label: the site's own 3 ml picture stands on the shadow a real vial cast in the set                        | The wording of the waters' labels is still the owner's to agree                                                                          |

## Product pages (separate session, 30 December 2026)

Taken while building, at the owner's request to redesign the product pages. All can be reversed: the replaced components, models and stills are still in the repository.

| #    | Decision                                                                                                                | Reason                                                                                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| PP1  | The draft lines came off the four labels that carried them                                                              | On 22 December the owner chose to keep them for now. This request asked for label errors to be corrected |
| PP2  | One picture per strength, and `check:media` fails if a label and the catalogue differ                                   | A range on one vial is something no real vial prints. Matches D4 and P2                                  |
| PP3  | The 3D vial stays on the three flagships, as one view of the gallery                                                    | It shows the back and sides, and its label follows the strength. D5 is still open                        |
| PP4  | **Approved by the owner, 30 December 2026:** RETA, GLOW and GHK-Cu keep their dark openings on their product pages      | Asked directly. It settles that part of D2 and of any direction that would make those openings light     |
| PP5  | No numbered sections, codes, slogans or readouts on a product page                                                      | The brief asks for less decoration. RETA's graduated frame stays because it moves with the vial          |
| PP6  | A product without a price shows no quantity, button or package list                                                     | Dermorphin cannot be bought, so nothing should offer it                                                  |
| PP7  | The 10 ml presentations say the picture uses the 3 ml vial and that theirs is different                                 | The real container has not been photographed (Q5). Their closure is not described either                 |
| PP8  | Pictures are captioned as 3D renders                                                                                    | They are not photographs                                                                                 |
| PP9  | "Rastrear mi pedido" appears in Shipping only when purchasing is on                                                     | Same rule as the footer                                                                                  |
| PP10 | The specifications come out of the vial as its label: every strength with its price, and a strength is chosen there too | **Approved** by the owner, 31 December 2026, with PP11 to PP13                                           |
| PP11 | The scientific summary stands on its area's colour, statements and sources on two plates                                | As "Explora por área" on the homepage                                                                    |
| PP12 | Quality and shipping are two photographs side by side                                                                   | As the homepage's offer                                                                                  |
| PP13 | The page closes with four catalogue cards of the same area and the area's door, not a text directory                    | As the catalogue. The next four A to Z: an order, not a recommendation                                   |

**For the owner, besides the questions above:**

- **Volume and solution labels** need agreed wording: 15 of the 147 presentations. The label script refuses them, so 132 can be made today.

- **Lemon Bottle** is listed as 10 mg. It may be a 10 ml product. The label prints what the catalogue says.
- The label says "BAC. WATER" while the page calls the gift "Agua bacteriostática".
- Effects wording such as "ayuda a perder peso" is unchanged (Q2). It is the main regulatory risk on these pages.
