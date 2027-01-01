# B3, Modern Biotechnology

An isolated design prototype. Nothing here is part of the site. Open
`home.html`, `catalog.html` or `product.html` in a browser
(`product.html?p=tirzepatide` is the ordinary, light product page).

![First design, direction B and B3](screens/overview.jpg)

Screens: `screens/`. Desktop is 1440 px wide, mobile 390 px.

## The idea

The identity comes from the object. The vial already carries a navy and
cobalt band, a wide-set name and one number that matters. B3 enlarges those
three things and removes the rest.

- **The band** is the top bar and the last line of every page.
- **The name** is the real wordmark at full width. In the hero, six letters
  stand behind six vials, and every vial is a link with strength and price.
- **The number** is the strength. It is the largest thing on a card and on
  the product page, and it changes with the selection.

## Rules

| | |
| --- | --- |
| Colour | Navy `#0a1430`, cobalt `#1a46d6`, cool grey `#e6eaf1`, white. Cobalt means action or selection, plus the large figures. On navy the product figure is `#2f5cf0`, because cobalt is too dark there. |
| Type | Mona Sans only. Wide for names, figures and headings; normal width for reading. No monospace. Nothing under 13 px. |
| Light and dark | Shopping is light. Navy appears once or twice per page: the vial's parts, the label, the literature, the footer. |
| Cards | None in the boxed sense. Vials stand on one continuous shelf per row, at one size. |
| Navigation | Five links, a visible search field, language and bag. The catalogue uses its own larger search instead of the header one. |
| Product page | Name, vial, price and all strengths on the first desktop screen. RETA keeps its approved dark opening. |

Recovered from the first design: dark and light rhythm, a large wordmark,
a confident display face and annotated product detail. Left behind: codes,
section numbers, monospace labels, readouts and scroll scenes.

## Assessment

My own judgement from the screens, out of 5. No customer has seen them.

| | First design | Direction B | B3 | Why |
| --- | --- | --- | --- | --- |
| Brand distinctiveness | 4 | 2 | 5 | Remove the logo from B and it could be any good shop. B3's figures and shelf remain recognisable. |
| Premium perception | 4 | 4 | 4 | B3 is bolder than it is quiet. Its homepage is slightly less calm than B's. |
| Scientific credibility | 2 | 4 | 4 | B3 cites and annotates, but no certificate exists yet. Design cannot close that gap. |
| Commercial maturity | 2 | 4 | 5 | Six priced products in the first screen; strengths and prices always together. |
| Visual hierarchy | 3 | 4 | 5 | Strength, name, price, in that order. |
| Readability | 2 | 5 | 4 | The wide face is slower to read, so it stays out of paragraphs. |
| Memorability | 4 | 2 | 5 | "The one with the giant 60." |
| Product presentation | 3 | 4 | 5 | The vial is larger and its parts are explained. |
| Mobile | 2 | 4 | 4 | Complete, but only two hero vials show at once and the wordmark loses its one-letter-per-vial idea. |

The first design was scored from its reference images, not the live site.

**Weak points**

- The hero depends on six vials that look alike. It is strong as a brand and
  weak at telling products apart.
- On the catalogue, names on the labels are small, so the text below does
  the identifying.
- The large figure suits "60". "5" looks emptier, and "5+5" and "500" need a
  smaller size.
- Navy and blue are common in biotechnology. The composition carries the
  identity, not the palette.

## Recommendation

Use B3 as the base, softened in two places with direction B:

1. Take B3's strength figure, shelf, wide type, product stage and navy
   sections.
2. Take B's staged group photograph for quieter moments, such as research
   and help pages.
3. Use the full wordmark once per page. If the hero keeps it, make the
   footer one smaller.

The smallest useful version is B plus the strength figure, the continuous
shelf and the wide type. That gives most of the recognition with the least
rebuilding.

B1 and B2 are being made in other sessions and were not opened here, so
they are not scored and are not in the overview.

## Where this departs from recorded decisions

- `CLAUDE.md` retires giant wordmarks. B3 brings one back.
- D6 chose Instrument Sans at normal width. B3 uses Mona Sans, partly wide.
- Q2 keeps effects copy on cards and product headers. It is not shown here.

Choosing B3 means the owner accepts or reverses each of these.

## Pictures

No photography was rendered for this. `build/assets.py` cuts out and
recolours existing pictures.

- **Existing renders:** the products under `shot` in
  `assets/provenance.json`. Tirzepatide 5 and 10 mg come from the stopped
  draft batch.
- **Composites:** the products under `placed`. The existing label artwork
  was laid on the approved RETA vial. They are stand-ins, not final images.
- **Vials on navy** are a colour treatment of the light picture. A final
  version would need a real dark render.
- Labels have not been checked against the physical products. All images
  are 3D renders.

## What works and what is static

Strength selection, quantity, price and the FAQ work. Search, areas,
sorting, "Mostrar más" and the bag do not. Buying is disabled, as on the
site. Names and prices were copied from the site's data on 30 December 2026.

## Checks

Run from the project root:

```
node docs/redesign/explorations/b3/build/shoot.mjs          # the screens
node docs/redesign/explorations/b3/build/shoot.mjs widths   # 768, 1024, 1728
node docs/redesign/explorations/b3/build/check.mjs          # accessibility, strengths
python3 docs/redesign/explorations/b3/build/overview.py     # the comparison
```

Passing in Chrome: no sideways scroll at five widths, no text under 13 px,
no automated accessibility findings at 1440 and 390, and price, figure,
picture and table agree for all 14 RETA and Tirzepatide strengths.

Not tested: Safari, a real phone, loading speed, a screen reader, English,
or the checkout and research pages. Tablet has no layout of its own.
