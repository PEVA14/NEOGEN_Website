# Redesign decisions

Status values: **proposed** (needs the owner), **approved**, **rejected**. **Direction B, the Glass Bench, was approved by the owner on 30 December 2026.**

## Needed from the owner

| #   | Question                                                                | Recommendation                                             | Why it matters                                                                                          |
| --- | ----------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Q1  | Which direction?                                                        | **Answered: B, the Glass Bench**                           | Everything in Phase 4 follows from it                                                                   |
| Q2  | Remove effects copy from cards and product headers?                     | **Answered: keep it** (owner, 30 December 2026)            | The audit recommended removing it. Include it in the regulatory review before purchasing is switched on |
| Q3  | Is the clean label the one physically printed?                          | Photograph only what is printed                            | Decides every image                                                                                     |
| Q4  | Powder or liquid in the photographs?                                    | **Answered: liquid** (see P4)                              | Pictures must match the product                                                                         |
| Q5  | What do the 10 ml products look like?                                   | Send photographs and dimensions                            | 12 presentations are shown in the wrong vial                                                            |
| Q6  | Can any certificate be produced, for which lot and by which laboratory? | Publish the first real ones before launch                  | The largest trust gap, and design cannot fill it                                                        |
| Q7  | Seller name, address, support email, returns terms, WhatsApp?           | Supply them for the footer and help page                   | Buyers cannot see who they are paying                                                                   |
| Q8  | What packaging does the customer receive?                               | Send photographs of the real box, or skip packaging images | We will not invent any                                                                                  |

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

D1, D2, D5 and D7 contradict the Design Bible and `CLAUDE.md`. Those documents must be updated before Phase 4, or later sessions will restore the old design. They are the owner's documents and have not been changed yet.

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

## Phase 3, photography (proposed)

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

**Q9, for the owner:** which typeface sets the other 84 names? RETATRUTIDE is drawn artwork and its typeface is not in the repository. Supply the font, or accept Instrument Sans, which the site's current label images already use.

## Product pages (separate session, 30 December 2026)

Taken while building, at the owner's request to redesign the product pages. All can be reversed: the replaced components, models and stills are still in the repository.

| #   | Decision                                                                                                           | Reason                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| PP1 | The draft lines came off the four labels that carried them                                                         | On 22 December the owner chose to keep them for now. This request asked for label errors to be corrected |
| PP2 | One picture per strength, and `check:media` fails if a label and the catalogue differ                              | A range on one vial is something no real vial prints. Matches D4 and P2                                  |
| PP3 | The 3D vial stays on the three flagships, as one view of the gallery                                               | It shows the back and sides, and its label follows the strength. D5 is still open                        |
| PP4 | **Approved by the owner, 30 December 2026:** RETA, GLOW and GHK-Cu keep their dark openings on their product pages | Asked directly. It settles that part of D2 and of any direction that would make those openings light     |
| PP5 | No numbered sections, codes, slogans or readouts on a product page                                                 | The brief asks for less decoration. RETA's graduated frame stays because it moves with the vial          |
| PP6 | A product without a price shows no quantity, button or package list                                                | Dermorphin cannot be bought, so nothing should offer it                                                  |
| PP7 | The 10 ml presentations say the picture uses the 3 ml vial and that theirs is different                            | The real container has not been photographed (Q5). Their closure is not described either                 |
| PP8 | Pictures are captioned as 3D renders                                                                               | They are not photographs                                                                                 |
| PP9 | "Rastrear mi pedido" appears in Shipping only when purchasing is on                                                | Same rule as the footer                                                                                  |

**For the owner, besides Q1 to Q9:**

- **Lemon Bottle** is listed as 10 mg. It may be a 10 ml product. The label prints what the catalogue says.
- The label says "BAC. WATER" while the page calls the gift "Agua bacteriostática".
- Effects wording such as "ayuda a perder peso" is unchanged (Q2). It is the main regulatory risk on these pages.
