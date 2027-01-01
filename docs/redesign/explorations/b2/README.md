# B2, Premium Editorial

30 December 2026. Exploration only: static pages, nothing in production touched. B1 and B3 belong to other sessions and are not judged here.

![Today, Direction B and B2](screens/before-after.jpg)

## The idea

**The compound's name set large, with its vial standing in front.** Today's homepage did this with the word NEOGEN, and it is the site's most memorable picture. B2 keeps the picture and changes the word: Retatrutide, Metabolismo. The brand gesture now says what is for sale.

Four things carry the identity:

| | What | Why |
| --- | --- | --- |
| **Name behind, vial in front** | Product openings and collection plates | Recognisable without the logo |
| **The margin** | Logo, navigation, the eight collections with counts, search and bag in a fixed left column. No header bar | Photographs start at the top of the window. In the catalogue the same column is the filter |
| **The shelf** | Vials stand on one continuous ground, on one baseline, with their own shadows | Replaces the grid of separate boxes. Still one card, one size |
| **The index** | All 85 names, large, on the cap's cobalt, once, at the end of the homepage | Shows the depth of the catalogue and works as navigation |

## Pages

| | 1440 px | 390 px |
| --- | --- | --- |
| Home | [first screen](screens/home-1440-first.jpg), [full](screens/home-1440.jpg) | [first screen](screens/home-390-first.jpg), [full](screens/home-390.jpg) |
| Catalogue | [first screen](screens/catalogue-1440-first.jpg), [full](screens/catalogue-1440.jpg) | [first screen](screens/catalogue-390-first.jpg), [full](screens/catalogue-390.jpg) |
| Product | [first screen](screens/product-1440-first.jpg), [full](screens/product-1440.jpg) | [first screen](screens/product-390-first.jpg), [full](screens/product-390.jpg) |

[All six side by side](screens/overview.jpg). Live pages: `home.html`, `catalogue.html`, `product.html` (they need a connection for the fonts). In the full-page pictures the left column looks empty below the first screen; in the browser it stays in view.

## System

- **Colour, taken from the vial:** plaster `#E8E4DC`, label paper `#F2EFE9`, shelf `#D8D2C7`, sand `#C9C0B2`, stopper `#232524`, cap `#1C40C4`. Cobalt marks selection and links, and fills one field per site: the index.
- **Type:** Hedvig Letters Serif for names, headings and prices. Its wedge-cut serifs hold up at 236 px and it sets codes such as GHK-Cu and BPC157 cleanly. Instrument Sans stays for everything else. No monospace, no all-capitals headings, nothing under 14 px. Both are on Google Fonts.
- **Composition:** 232 px margin, then a photograph that bleeds to the edge. Plates alternate sides and crops. The operating facts are one large sentence, not four icons.

## Self-evaluation

My judgement, 1 to 5, against the approved Direction B mock-ups.

| | B | B2 | |
| --- | :-: | :-: | --- |
| Brand distinctiveness | 2 | 5 | Name, shelf and index are its own |
| Premium perception | 3 | 5 | Ground, light and scale do the work |
| Scientific credibility | 3 | 3 | **Weakest point.** Warmth and a serif move towards skincare. Prices per mg and DOIs pull back |
| Commercial maturity | 4 | 4 | Exact price everywhere, but three pictures per row against four |
| Visual hierarchy | 3 | 5 | One dominant element per screen |
| Readability | 4 | 4 | Larger small text; the cap hides part of a few letters |
| Memorability | 2 | 5 | |
| Product presentation | 4 | 5 | Same photographs, larger and grounded |
| Mobile experience | 3 | 4 | The signature survives at 390 px. The full catalogue is long, about 13 screens |

## Recommendation

B2 is strong enough to be the base: it repairs what B lost without giving up price, strength or clarity.

Its risk is specific. The Design Bible warns against "cosmetics-counter styling", and warm neutrals with a serif are the shortest road there. If you like B2 but want it more scientific, change the ground before the layout: a cooler plaster keeps every idea above.

**What would travel to another direction:** the name behind the vial, the shelf and the index depend on neither the serif nor the warm palette. **What should not be mixed:** the left margin with a normal header, or this serif with a second display face.

## Conflicts with earlier decisions

These need your answer only if B2 goes ahead.

1. **Dark flagship openings (PP4).** The RETA page is light here, because the approved photographs are light. Your decision stands until you change it.
2. **No serif (Design Bible).** B2 breaks this on purpose.
3. **"No giant wordmark".** The logo is not enlarged. Product names are.
4. **Areas without colours (D7)** and **one card (D3)** are kept. Compounds without an approved picture appear as priced lines instead of cards.
5. **Four columns (B)** become a heading plus three.

## What is real and what is not

- Names, strengths, prices, counts, delivery, effects wording and references come from the repository. Purchasing appears off, as it is. Effects wording stays by your decision (Q2) and still needs the regulatory review.
- **Nothing was rendered.** `prep.mjs` cuts the approved vials from their background, warms the balance slightly and extends two backdrops sideways. Labels and vials are not redrawn, and remain unverified against the physical ones (Q3).
- BPC157, TB500, Selank and Epithalon use small drafts from the Direction B mock-ups, and Tirzepatide 10 mg one of the seven batch drafts. They are placeholders and look softer.
- Seller name, address and policies are marked as pending in the footer.
- Strength selection, search, sorting and menus are drawn, not working. Checkout, research and English are not designed.
- **Designed at 1440 and 390 px only.** Widths in between and above will need work, and long names such as "CJC-1295 without DAC + Ipamorelin" need a two-line version of the signature.

## Rebuild

`node prep.mjs` makes the pictures, `node build.mjs` the pages, `node shoot.mjs` the screenshots, `node board.mjs` the comparison sheets. `data.json` is a snapshot of the catalogue and prices from 30 December 2026.
