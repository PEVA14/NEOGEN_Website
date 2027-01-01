# Phase A: what makes the original NEOGEN

30 December 2026. **The original is the site in `src/`** as committed in `b6bc6fc` and unchanged since. It was run locally (production build) and captured at 1440 and 390 px: `comparisons/original/`. The images in `references/` are earlier comps, not the original.

## Identity: keep as it is

| Element | Where it lives |
| - | - |
| Near-black hero, poster NEOGEN behind a floating, tilted vial, four hairlines | `Hero`, `HeroHandoff` |
| Instrument Sans at 78% width, bold capitals, tight tracking | `--font-stretch-display` |
| IBM Plex Mono in small spaced capitals for codes, ranges and counts | `typography.css` |
| Paper `#FAF9F6`, warm stone, chalk, charcoal. Square corners, 1 px rules | `tokens.css` |
| Three dark worlds: cold blue, amber, copper | `worlds.css` |
| Explora NEOGEN: unequal doors into the site | `HomeGateway` |
| Quiet, impact, quiet, impact | page order |
| Dark footer with NEOGEN_ and the molecule | `SiteFooter` |
| Research library, eight areas with symbol and hue | `components/research` |

## Where photography is the weak point

| Place | Problem |
| - | - |
| Hero | WebGL glass looks like grey film; hard blue edge on the right; label prints "5 – 60 MG", which no vial does |
| All of the homepage | One frontal vial, repeated about 20 times. No macro, group, surface or packaging |
| Three worlds | The world is a colour gradient. The object touches nothing |
| Evidencia | Two walls of tick marks and no image |
| Catalogue cards | Mirror floor and wide halo; ranges printed on labels |
| Product page | Every view is the same light and the same angle |

## Where the experience needs work

| Place | Problem | Size |
| - | - | - |
| Hero | The action is an 11 px mono link | Small |
| Homepage | 11,400 px at 1440. Areas appear three times, the three insignia three times | Medium |
| Catalogue | First ordinary product at about 1,600 px. Eight areas offered twice before the grid | **Large** |
| Catalogue | "Desde $799" beside a range: the picture, label and price do not name one presentation | **Large** |
| Catalogue | Double-width insignia cards break the columns | Medium |
| Small type | Much 11 px mono text | Medium |
| Product page | Sound after the last session. It needs pictures, not structure | Small |

## From the explorations

- **B1:** strict column alignment; one stated strength per card; compact presentation list.
- **B2:** warm ground, side light, surfaces and groups; one serif word; asymmetric crops.
- **B3:** six vials against six letters on one continuous surface.
- **Not taken:** B1's cobalt fields and poster type, B2's sidebar and serif system, B3's giant figures and Mona Sans.
