# Direction B1: Swiss Scientific

30 December 2026. A visual exploration, not the site. Open `home.html`, `catalogue.html` or `product.html` in a browser.

## The idea

**The strength is the headline.** NEOGEN sells one object in many strengths, so the number does the work that decoration did before. The manner is Swiss pharmaceutical graphics: one typeface, a strict grid, large numerals and flat colour. The colour is the vial's own cap.

| Part | Decision |
| - | - |
| Grid | Six fields of 216 px at 1440. The menu sits on the fields, and most content below starts where a menu item starts |
| Navigation | Each item says what is behind it: "Catálogo, 85 compuestos" |
| Type | Instrument Sans only, the face NEOGEN already uses, up to 290 px. No monospace. Nothing under 13 px |
| Colour | White, graphite `#1A1D21`, cobalt `#1746C6`. Cobalt marks the opening, the selected item and links |
| Shape | No rounded corners, shadows, gradients or badges |
| Photography | Cropped close and repeated in series, so differences between vials are what the eye reads |
| Recovered from the original | Poster-size type, the full logo at scale, technical lines that point at something real |

## Screens

| Page | Desktop 1440 | Mobile 390 |
| - | - | - |
| Home | [full](screens/home-1440.png), [first screen](screens/home-1440-fold.png) | [full](screens/home-390.png) |
| Catalogue | [full](screens/catalogue-1440.png), [index view](screens/catalogue-index-1440.png) | [full](screens/catalogue-390.png) |
| Product | [full](screens/product-1440.png), [first screen](screens/product-1440-fold.png) | [full](screens/product-390.png) |

## Self-evaluation

Judgement, out of 5, by the designer of this direction. B2 and B3 were not looked at.

| Criterion | Score | Why |
| - | :-: | - |
| Brand distinctiveness | 4 | The cobalt, the numerals and the seven-vial series are recognisable without the logo |
| Premium perception | 4 | Comes from proportion and photography. Less sensual than a material-led direction |
| Scientific credibility | 4 | Sources, contents and missing certificates are stated plainly. Real certificates would do more than any design |
| Commercial maturity | 5 | Five products across on the first catalogue screen; an index of all 147 presentations |
| Visual hierarchy | 5 | Name, strength, price, in that order, on every page |
| Readability | 5 | One face, high contrast, no small capitals |
| Memorability | 4 | Strong openings; the middle of the catalogue is deliberately plain |
| Product presentation | 4 | Close crops show the label well but hide the base of the vial, including GHK-Cu's blue liquid |
| Mobile experience | 4 | Same order and scale. The strength series scrolls sideways |

## Where it is weak

- It can feel cool. Everything rests on spacing, so careless implementation would look plain quickly.
- Product names set this large need size steps: "CJC-1295 without DAC + Ipamorelin" cannot be set like "Retatrutide".
- Vials look alike in a grid by design. Scanning relies on the printed name and the text below it.

## What is real and what is not

- **Data:** names, strengths and prices are exported from `src/data`; references and Spanish statements come from the site's own sourced content. Dermorphin has no price in the data and says so.
- **Photographs used as they are:** the three approved RETA sets, the closure detail and GHK-Cu 50 mg.
- **Composites, for this prototype only:** the other vials are the approved RETA 60 mg picture with an already-printed label sheet placed on it by `source/labels.py`. Nothing was rendered, and the seven draft pictures were not used. They must not go on the site.
- **Labels are not verified** against the physical products, and shortened blend names are prototype wording.
- **Works:** choosing a strength changes picture, label, price and caption; name search; photograph and index views. **Does not work:** area filters, "Mostrar más", menu, bag and other pages.

## Differences from decisions already made

- The approved effects copy (`DECISIONS.md`, Q2) is not on these cards. The strength range takes its place. If B1 is chosen, this needs an answer.
- The product page opens in cobalt, not in RETA's dark world (PP4). It would be the opening for ordinary products too.

## Rebuild

```bash
node docs/redesign/explorations/b1/source/build.mjs
```

```bash
node docs/redesign/explorations/b1/source/shoot.mjs
```
