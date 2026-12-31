# Phase 1: Audit of NEOGEN and EXOMA

30 December 2026. Brief: [masterbrief.md](masterbrief.md). Direction: [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md).

## Verdict

NEOGEN is the better-built site and the less believable shop. EXOMA is visually clumsy, but its product, price and paperwork are in view at once. NEOGEN puts its brand first, prints facts on its vials that no record supports, and has no documents to show.

Photography and layout can close most of the visual gap. They cannot close the documentation gap: that needs real certificates.

## Fix these first, whatever direction is chosen

| #   | Problem                                                                                                                                                                                                                  | Evidence                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Labels state things nothing supports.** RETA, GLOW, GHK-Cu and Semaglutide print "99% PURITY", "INJECTABLE PEPTIDE", "SUBCUTANEOUS USE", "LOT NUMBER 064", "EXP 12/2028" and a US flag, above "FOR RESEARCH USE ONLY". | `public/images/products/semaglutide/studio-v14.jpg`; the 81 generated labels already omit this text                                                  |
| 2   | **Product copy makes therapeutic claims.** Semaglutide: "Baja el apetito, ayuda a comer menos y favorece la pérdida de peso." The same page says research use only.                                                      | `src/content/effects/simple-effects.json:1191`, shown on cards and product pages. Approved by the owner without a claims review (CONVENTIONS §20.14) |
| 3   | **No multi-strength product has a picture of a vial it sells.** RETA shows 70 MG and its range is 5–60 mg. Another 40 products print a range such as "5 – 30 MG" on one vial.                                            | Table below                                                                                                                                          |
| 4   | **Certificates are described as available on request, but none is on file.**                                                                                                                                             | FAQ `coa-availability` against `src/content/certifications.ts:10`                                                                                    |
| 5   | **The buyer cannot see who is selling.** Legal name, address, returns terms and support email are all empty. One phone number is the only contact.                                                                       | `src/config/site.ts:97-131`                                                                                                                          |

Item 2 carries regulatory risk as well as a credibility cost. EXOMA makes the same kind of claims, and its testimonials mention dosing and kilos lost. That is a reason to stand apart from it.

## How it was examined

- **NEOGEN:** a production build of the working tree as it stood at 20:41, captured at 390, 768, 1440 and 1728 px. The public domain could not be used: `www.neogenpeptides.mx` redirects signed-out visitors to a Vercel login.
- **EXOMA:** a normal browser at 1440 and 390 px: home, catalogue, two product pages, certificates, footer and the three reference photos. No account, cart or checkout was tested.
- **Measured** means counted by script. Scores and causes are judgement. Speed was not timed, because the machine was busy rendering.

## Where the brief is out of date

- **Ten-vial packs are gone.** Uncommitted work changes all 147 presentations to one vial, IVA and shipping included. The remaining problem is smaller: the card never says "por vial".
- **Labels are already being corrected** in another session, with one image per strength.

## Scorecard

1 is poor, 5 is excellent.

| Area                   | NEOGEN | EXOMA | Why                                                                                                                        |
| ---------------------- | :----: | :---: | -------------------------------------------------------------------------------------------------------------------------- |
| Homepage               |   2    |   3   | NEOGEN is 12.7 screens long on desktop and 19.4 on mobile. Its first product card starts at 2,019 px                       |
| Header and navigation  |   3    |   3   | NEOGEN is calm but has no search or help, and its homepage logo is missing until you scroll. EXOMA is crowded but complete |
| Catalogue              |   2    |   4   | NEOGEN's full grid starts at about 1,575 px on desktop, against about 790 px on EXOMA                                      |
| Product cards          |   2    |   4   | NEOGEN mixes standard, double-width and dark cards. EXOMA repeats one card with strength, price and stock                  |
| Product pages          |   3    |   4   | NEOGEN's price panel is good. The tilted vial runs off the first screen                                                    |
| Photography            |   2    |   4   | See below                                                                                                                  |
| Typography             |   2    |   2   | NEOGEN is too small, too uppercase and too monospaced. EXOMA's wide face tires the eye                                     |
| Colour                 |   2    |   3   | NEOGEN has 5 neutrals, 3 dark worlds and 8 area palettes. EXOMA mostly holds to navy and white                             |
| Spacing                |   3    |   3   | Voids on NEOGEN's homepage, crowding on EXOMA's                                                                            |
| Microinteractions      |   4    |   2   | NEOGEN is careful and respects reduced motion. EXOMA has confetti, a carousel and a ticker                                 |
| Mobile                 |   3    |   3   | NEOGEN's grid starts about 3 screens down. EXOMA's starts within the first                                                 |
| Commercial information |   3    |   5   | EXOMA gives stock, quantity price, delivery and lot beside the button                                                      |
| Scientific credibility |   4    |   3   | NEOGEN cites authors, journals and DOIs, and undercuts them with item 2. EXOMA has reports but outcome claims              |
| Footer                 |   2    |   4   | NEOGEN has no identity, policies or payment information                                                                    |
| Consistency            |   3    |   3   | NEOGEN's flagships look like a different shop. EXOMA's vials match, its imagery does not                                   |

## Why EXOMA feels established

1. **One vial photograph, many labels.** Glass, metal and shadow repeat, so the grid reads as stock.
2. **The product appears in different places:** in a hand, in its box, in a row, beside a report.
3. **Proof can be followed.** The certificates page lists compound, lot and a link to the outside laboratory. Its page reports 150 results. We did not verify the reports.
4. **Operations are specific:** opening hours, dispatch cut-off, delivery days, returns, tracking.
5. **The grid is dull on purpose.** Five equal columns, the same facts in the same place.

**Do not take:** syringes and lab coats, molecule props, DNA backgrounds, "SYS.EXOMA / REV" decoration, the holiday pop-up, stacked discount prompts, or testimonials about personal results. Several of its product reviews are near-duplicates, which weakens them.

## Why NEOGEN feels like a concept

- **The brand arrives before the shop.** The hero is a 416 px wordmark, a floating vial and an 11 px text link. It never says "85 products, sold by the vial, shipped in Mexico".
- **The interface performs science.** Rulers, corner brackets, dot grids, section numbers and "F-01 / 04" carry little a buyer needs.
- **Text is styled as technical data.** Under 12 px: 26% of text elements on the homepage, 50% in the catalogue, 53% on the RETA page. In the catalogue 71% is monospaced and 46% uppercase.
- **The same content returns.** The three flagships appear three times on the homepage and the areas at least three times.
- **Slogans replace information.** "El entorno se vuelve precisión" tells a buyer nothing.

## Photography

![Current render and Cycles draft](mockups/vial-before-after.jpg)

| What the eye notices                      | Cause in the current pipeline                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| Cloudy, flat glass and no visible stopper | A real-time renderer bends a flat picture of the background; there is no traced light |
| Floating vial                             | The shadow is a painted disc and the reflection is a mirrored copy                    |
| Plastic metal and cap                     | Flat light panels, one uniform roughness per material                                 |
| Label looks pasted on                     | It is excluded from the glass refraction and has no paper texture or edge             |
| Every image identical                     | One camera, perfectly round geometry, no small imperfections                          |

**The pipeline is the limit, so change it.** Blender Cycles is already installed and the vial geometry can be reused. A 1440×720 test frame took 36 seconds on this Mac, which makes 147 presentations practical.

**Content questions the photographs raise:**

- The photographed product contains powder, while the web images show liquid by owner decision.
- The model is a 3 ml vial, but 12 presentations across 7 products are 10 ml.

## Label check

| Problem                                         | Products                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Wrong strength                                  | RETA: 70 MG printed; sold at 5, 10, 15, 20, 30, 40, 60 mg. GLOW's 70 MG is correct                                                                                                                                                                                                                                                                           |
| Range on one vial, flagship artwork             | Semaglutide 5–30, GHK-Cu 50–100                                                                                                                                                                                                                                                                                                                              |
| Range on one vial, mg                           | Mazdutide, BPC157, TB500, HGH Fragment, Ipamorelin, Sermorelin, CJC-1295 without DAC, AOD9604, GHRP-2, GHRP-6, KissPeptin, Thymosin Alpha-1, Adipotide, Selank, Semax, Oxytocin, VIP, DSIP, Adamax with adamantane, Tirzepatide, Cagrilintide, Tesamorelin, Vesugen, Epithalon, AHK-Cu, IGF-1LR3, NAD+, MOTS-c, 5-amino-1mq, Gonadorelin, SS-31, Glutathione |
| Range on one vial, other units                  | HCG, CJC-1295 + Ipamorelin, L-carnitine, Sterile, Bac. and AA. Water                                                                                                                                                                                                                                                                                         |
| 10 ml product shown in a 3 ml vial              | L-carnitine, Relaxation PM, SUPER Human, Healthy Hair, and the 10 ml size of the three waters                                                                                                                                                                                                                                                                |
| Gift described as 3 ml, label reads "3 – 10 ML" | Bac. Water                                                                                                                                                                                                                                                                                                                                                   |

The cause is one line: the label receives the product's range instead of the chosen strength (`src/app/[locale]/estudio/[slug]/page.tsx:40`). The other 43 catalogue labels match.

## Trust: what NEOGEN can say today

| Topic                                                | State                                                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Coverage and cost                                    | Mexico only, shipping included, no minimum                                                             |
| Delivery                                             | Estimate only: 1 business day in Guadalajara and Durango, up to 7 elsewhere, up to 14 if made to order |
| Order tracking                                       | Built                                                                                                  |
| Sources                                              | 101 references; 62 compounds with a plain summary                                                      |
| Contact                                              | Phone only; WhatsApp unconfirmed                                                                       |
| Certificates, lots, laboratory                       | None on file                                                                                           |
| Returns, seller identity, privacy and other policies | No published text; terms await approval                                                                |
| Stock                                                | Not counted, so "available" cannot be claimed                                                          |
| Regulatory review                                    | Open; purchasing stays off                                                                             |

**Certificates only after purchase is backwards.** The buyer needs the document in order to decide. The replacement is a public register by compound, strength and lot, shown only where a file exists. Until then, say "Ninguno publicado aún" once on the product page, not on every card.

## Technical baseline

- **Keep:** the token layer, translations, filters, search, bag, checkout, citations, security and reduced-motion support.
- **Accessibility:** 0 automated WCAG A/AA violations on four pages at 390 px. Automated checks do not judge legibility, and 11 px text passes them.
- **Layout shift:** 0 on the same pages.
- **Download on mobile:** 1.0–1.5 MB, of which 470–745 KB is script. The 3D scenes add to it.
- **Too specialised to keep evolving:** about 9 separate product presentations and 121 CSS modules. `HomeGateway` alone has 951 lines of CSS.
- **Checks that will fail by design:** `check:media` ties every image to one container version, `check:catalog` pins filters and one vial per presentation, and `check:output` pins area-page sections. Update them alongside the redesign; do not bypass them.

## Evidence

- [All directions beside today's site](mockups/directions-overview.jpg)
- EXOMA captures and the three-way comparison are in `references/private/exoma-2026-12-30/`, which git ignores so competitor images are never pushed.
