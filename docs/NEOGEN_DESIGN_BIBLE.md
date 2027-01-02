# NEOGEN Design Bible --- v2

Direction **B, "Glass Bench"**, approved by the owner on 2026-12-30. It
replaces v1 ("Living Laboratory"), which stays in git history (`b6bc6fc`).

- The reasoning and mock-ups: `docs/redesign/CREATIVE_DIRECTION.md`
- Exceptions and open points: `docs/redesign/DECISIONS.md`. Where the two
  differ, `DECISIONS.md` wins.
- Exact tokens, spacing, corners and component states:
  `docs/redesign/Design_system.md`, **not written yet**. Until it is, do not
  treat a value missing here as decided.

The site as built does not follow this document yet.

## Creative North Star --- Glass Bench

Show the product as a photographed object, on light, with the price and exact
contents beside it. The vial is the only physical proof the site can offer
today: give it a surface, a shadow and a readable label, and keep the
interface quiet.

**Primary rule:** the product leads and the interface stays neutral.

## Brand Character

Scientific, precise, premium, contemporary, confident and restrained. It
should feel like an established product company, not a concept piece.

Avoid generic biotech gradients, AI-startup clichés, neon, glassmorphism,
black-luxury ecommerce, gym-bro supplement aesthetics, hospital sterility,
cosmetics-counter styling and decorative animation.

## Colour

  Token        Value       Use
  ------------ ----------- --------------------------------------------
  Soft white   `#F7F7F5`   Page ground
  Ink          `#17191C`   Text
  Cobalt       `#1D3FBF`   Actions and selection
  Navy         `#14213F`   One band per page

Photographic greys complete the set. The blue cap and the label's band supply
the rest. Areas and products have no interface colour of their own.

## Typography

-   **Everything:** Instrument Sans at normal width, sentence case. Headings
    34--56 px, body 16 px, **nothing under 13 px**.
-   **IBM Plex Mono:** lot numbers, CAS and codes only.
-   No condensed or all-capitals headings, and no serif.

## The Three Flagships

RETA, GLOW and GHK-Cu use the same card, size and light ground as every other
product in the homepage, catalogue, related products and bag.

**Exception (owner, 2026-12-30):** each keeps its dark opening on its own
product page. Below the opening the page is light.

**Exception (owner, 2026-12-31):** Research shows its pictures on a dark
ground, as an instrument would. Its homepage begins in sunlight and ends on
white, and text longer than a few lines is always on white (`DECISIONS.md`, I1
and I2).

The palettes for the flagship openings:

  Product   Palette
  --------- ---------------------------------
  RETA      `#07090D`, `#2459D3`, `#C9E4FF`
  GLOW      `#160D06`, `#C88722`, `#FFD78A`
  GHK-Cu    `#1A100C`, `#B5683C`, `#3F756D`

## Commerce Principles

-   **Exact, not a range.** Every card states one strength, "1 vial" and its
    price. The photograph shows that same strength.
-   **Commerce is visible.** Price, presentation and action are never hidden,
    muted or shown only on hover.
-   **Science elevates commerce.** Research supports the decision and does not
    stand in front of it. An absence is stated once, in one sentence.
-   **Effects copy stays** on cards and product headers (owner, 2026-12-30)
    and goes into the regulatory review before purchasing is switched on.
-   **Never:** fake badges, reviews, discounts, scarcity, popularity or
    availability; gradient calls to action; invented photography; or
    "documentation: none" repeated on every card. Real popularity may be told
    only by the small notices (owner, 2027-01-02): paid orders, above a
    minimum, rounded down (`OPERATIONS.md` §3.4).

## Homepage

About six screens on desktop: product hero, operating facts, featured
products, one photographic band on labelling, areas, research library,
questions, full footer. No 3D, no scroll scenes, no giant wordmark.

## Catalogue

Title, search and areas in one short block, then the grid, visible on the
first screen. Four columns at 1440 px, five above 1600 px, two on a phone.
Search is also in the header. Areas are filters and headings.

**One card, one size, for all 85 products:** photograph, name, area, effects
line, strength with "1 vial", price and number of presentations. No fact
appears only on hover.

Availability and documentation filters stay hidden until real data exists.

## Product Page

Choosing a strength changes the photograph, label and price together. Price
per mg, contents, delivery and document status sit beside the button.

Order: opening with gallery and buy box, presentations and specifications,
(composition, for a blend), science, documentation, shipping, related
products. No section numbers, codes, slogans or readouts.

Empty documentation is stated once. Never build placeholder document cards or
filenames, and never fabricate values.

## Research Hub

Research/Learn is core brand infrastructure, not a dead blog. It should
support structured educational/research content, connect research to
products without unsupported claims, and use excellent editorial reading
typography.

## Commerce

Required surfaces: Cart Drawer, Cart, Checkout, guest checkout and
optional-account path. Commerce stays mostly Quiet Mode.

Payment provider/final transaction behavior is TBD pending
product/regulatory and processor review.

## Product Images

-   Offline Blender Cycles renders, one per presentation, captioned as
    renders. They are not photographs.
-   One camera, lens and light direction across the catalogue. No glow, mirror
    floor or coloured light.
-   The label shows the exact strength sold, and nothing the real product does
    not carry. Purity, lot, expiry, route, storage and origin stay off until a
    record supports them.
-   Vials show liquid (owner, 2026-12-30). The vial and the set with the real
    box are approved.
-   **Pending:** labels have not been checked against the physical ones. The
    name typeface and shortened blend names are accepted for prototypes only.
-   **Pending:** the 10 ml vial, until the owner supplies references and
    measurements. Packaging appears only where the real one was photographed.

Avoid cliché doctors, stock laboratories, random molecules and
fitness-influencer imagery.

## Motion & 3D

Motion is for changing pictures, feedback and state. No autoplay spectacle and
no scroll scenes. Respect `prefers-reduced-motion`: reduced motion preserves
hierarchy, content, navigation and commerce.

3D returns only where it answers a real question. Today it is one gallery view
on the three flagship product pages, pending the owner's decision (D5). It is
lazy-loaded and always has a still as fallback.

## Mobile

Mobile is **not shrunken desktop**. The catalogue is a two-column shelf. The
product page brings name, price and picture into the first screen, with a slim
buy bar once the buy box has scrolled away. Prioritise touch and readability.

## Accessibility

Semantic structure, keyboard controls, visible focus, sufficient
contrast, alt-text strategy, reduced-motion support, no essential
information available only via 3D/animation, and fully usable commerce
without experiential effects.

## Visual Acceptance

The site reads as one light shop with one card. Any label, price and strength
shown together agree. The product is recognisable and its label readable on a
phone. The catalogue grid is on the first screen. No text is under 13 px.
Research feels first-class. The three dark openings feel related and stay on
their own pages.
