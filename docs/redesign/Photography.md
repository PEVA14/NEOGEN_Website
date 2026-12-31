# Product photography — Phase 3 proof of concept

2026-12-30. RETA in three sets, then five trial products. Nothing on the site
uses these pictures yet.

| Item                           | Status (owner, 30 December 2026)                         |
| ------------------------------ | -------------------------------------------------------- |
| Photography visual direction   | **Approved**                                             |
| Blender materials and lighting | **Approved**                                             |
| Product name typography        | **Approved for prototypes**                              |
| Five-product trial             | Pending final review                                     |
| Physical label accuracy        | Pending verification                                     |
| 10 ml vial geometry            | Pending physical references                              |
| Full render batch (132 of 147) | **On hold.** Stopped by the owner after 7 draft pictures |

The labels must not be assumed to match the physical ones.

**Recommendation: A for every catalogue card and the first product picture, B for
the second picture in the gallery, C for the homepage and campaigns.** All three
are one vial and one pipeline, so this is one system, not three. It fits
direction B, "Glass Bench", in [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md),
which would put set B in the hero; either works.

|                                                    |                                                   |
| -------------------------------------------------- | ------------------------------------------------- |
| A. Clinical Studio                                 | ![A](photography/a-clinical.jpg)                  |
| B. Premium Physical Product                        | ![B](photography/b-physical.jpg)                  |
| C. Editorial Commercial                            | ![C](photography/c-editorial.jpg)                 |
| Close-up (set B, rendered at about twice the size) | ![Detail](photography/detail.jpg)                 |
| Before and after                                   | ![Before and after](photography/before-after.jpg) |

These are renders, not photographs. Keep describing them as renders in alt text,
as the site does today.

## Against the Phase 3 test

The test is in [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md).

- **Stopper, crimp, glass base and paper edge at 100%:** pass, by eye.
- **Label readable at 170 px wide:** half. In a 170-pixel copy the name reads and
  the strength does not. Phones have more pixels than that, but the card should
  crop closer to the vial and state the strength in text beside it.
- **Beside EXOMA's RETA picture:** ours has cleaner glass, a label that belongs to
  the vial, and no broken text. Theirs shows more metal and a larger strength.

In the before and after: RETA as it was when this phase began, a neutral
catalogue still, and set A.

## What was wrong

The V5 vial has the right proportions; they match the owner's photographs. The
picture was limited by the renderer. The catalogue is drawn in the browser
(three.js), where glass is an approximation: light does not really cross two
walls, a liquid and a label, or throw a shadow through them. Better lighting
could not fix that.

|          | Current stills            | EXOMA                     | New                                |
| -------- | ------------------------- | ------------------------- | ---------------------------------- |
| Glass    | Grey film, thin edges     | Thick base, dark contours | Traced through real walls          |
| Seal     | Smooth gradient           | Brushed, visible          | Spun lines, uneven tuck            |
| Stopper  | Flat grey block           | Dark, with depth          | Rubber plug seen through the neck  |
| Label    | A white shape             | Text smeared at the edges | Paper with thickness, grain, wrap  |
| Ground   | Mirror floor, wide halo   | One soft contact shadow   | Contact shadow from the lamps      |
| Strength | A range, or 70 MG on RETA | One                       | One, checked against the catalogue |

## What EXOMA does

Studied at full size: `70046.webp`, `70080.webp` (896×1200) and the GHK-Cu box
(1200×1200). Nothing of theirs is stored in this repository.

- The two catalogue pictures share one photograph or render; only the label
  changes. Same reflections, same shadow. That sameness reads as inventory.
- What convinces is physical: a tall metal seal, a dark stopper behind clear
  glass, a thick base, one short shadow, plain white.
- The label is pasted on. Side text is doubled and broken, and the web address
  is cut. The box scene has garbled side text and looks AI-generated. Ours can be
  better here, because the label is geometry.
- Their label prints a purity figure. Ours must not until a record supports one.

## The pipeline

Blender 5.2 Cycles, on this Mac's GPU. No new dependency.

| File                        | Does                                                                              |
| --------------------------- | --------------------------------------------------------------------------------- |
| `scripts/photo/label.mjs`   | Print artwork for one vial, 4096². Refuses a strength the catalogue does not sell |
| `scripts/photo/vial.py`     | The vial: geometry and materials                                                  |
| `scripts/photo/box-art.mjs` | The box's print, redrawn from the owner's photographs                             |
| `scripts/photo/box.py`      | The box: folded board, foil, tuck lid                                             |
| `scripts/photo/shoot.py`    | The studio: backdrops, lamps, flags, camera; one function per set                 |
| `scripts/photo/batch.mjs`   | The whole catalogue in set A                                                      |
| `scripts/photo/finish.mjs`  | 16-bit render to JPEG, with a trace of grain. No retouching                       |

```bash
node scripts/photo/label.mjs --strength "60 MG" --out "3d assets/photo/reta-60.png"
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
  -P scripts/photo/shoot.py -- --set clinical \
  --label "3d assets/photo/reta-60.png" --out /tmp/a.png
node scripts/photo/finish.mjs /tmp/a.png docs/redesign/photography/a-clinical.jpg
```

Set C also needs the box's print, once: `node scripts/photo/box-art.mjs`. It takes
three labels, separated by commas.

Quick look: `--width 560 --samples 64`, about 7 seconds. `--crop` renders one
part at full size. The first run after a Blender update takes about five extra
minutes while it compiles its shaders.

### What makes it look real

- **Glass, liquid and air meet at true boundaries.** Each is one surface with
  the ratio of the two materials (1.5; 1.333; 1.333/1.5). The liquid climbs the wall.
- **The glass is tubing:** its walls wander by hundredths of a millimetre.
- **The label is paper:** 0.09 mm thick, glued into the glass with no air gap,
  slightly out of level, faintly translucent, ink glossier than stock.
- **Metal:** roughness and relief follow the spinning; the tuck is uneven.
- **Cap:** matte moulded plastic, with the ring and gate mark of the real one.
- **Lamps fade toward their edges** as cloth does, and black flags draw the dark
  contours on the glass.
- **Colour** uses Khronos PBR Neutral, made for product colour, so NEOGEN blue
  stays the printed blue.

## Experiments

| Tried                         | Result                                                                              |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| Depth of field at a real f/32 | Seal edges went soft. Now set as a focus stack                                      |
| Paper 40% translucent         | The label turned grey. 13%                                                          |
| Waves along the whole glass   | The stopper pushed through the neck and showed as a dark slot. The neck is now true |
| Round pits in the cement      | Read as dots. Now irregular and shallow                                             |
| First light on B and C        | Muddy; the key was too weak against the fill                                        |
| Three vials close together    | One covered another's name. Spaced                                                  |
| Powder instead of liquid      | See below                                                                           |

### Options not taken

- **Keep the browser renderer:** right for the live 3D viewer, not for stills.
- **AI-generated pictures:** cannot be trusted with label text or repeated 147
  times; EXOMA's box shows the failure.
- **Pasting labels on one photograph:** cheap, but the label never belongs to the
  light. Cycles costs a minute and avoids it.
- **Real photography:** still the best evidence, and worth doing for packaging.
  The four phone photographs that exist are good references, not usable pictures.

## Trial: five products

Set A, 2026-12-30, after the owner approved the vial and set C. Pictures are in
`photography/trial/`. **Pending the owner's final review.**

![RETA and the five trial products](photography/trial-five.jpg)

| Product          | Strength | Name on the label                                    |
| ---------------- | -------- | ---------------------------------------------------- |
| Tirzepatide      | 40 MG    | Site font                                            |
| Semaglutide      | 10 MG    | Site font                                            |
| BPC 5mg + TB 5mg | 5 + 5 MG | Site font, shortened to "BPC + TB"                   |
| GLOW             | 70 MG    | From the owner's sheet                               |
| GHK-Cu           | 50 MG    | From the owner's sheet; `--contents blue` for liquid |

"BPC + TB" avoids printing the strength twice. The current site label prints the
full catalogue name. The owner accepts it for prototypes; final use waits for the physical labels (Q3 in [DECISIONS.md](DECISIONS.md)).

## Scaling to the catalogue

`node scripts/photo/batch.mjs` shoots one picture per presentation. It writes to
`3d assets/photo/catalogue/`, never to `public/`, and skips pictures that exist,
so it can be stopped and started. `--labels` prints the labels only; `--slug`
does one product.

**On hold.** The owner started the run on 2026-12-30 and stopped it the same day.
Do not run the command without `--labels` until they say so. Seven drafts exist:
GLOW 70 mg, Semaglutide 5, 10, 20 and 30 mg, Tirzepatide 5 and 10 mg. Nothing
goes on the site until the trial and the physical labels (Q3) are reviewed.

**Technically ready: 132 of 147 presentations, 78 of 85 products.** About 50 seconds each,
so up to 1 hour 50 minutes. Every label was printed and checked by eye:

![All 132 labels](photography/labels.jpg)

Names use the site's font, Instrument Sans, approved by the owner on 2026-12-30
for prototypes. Compare with the physical labels (Q3) before treating any picture as final.
RETATRUTIDE, GLOW and GHK-Cu keep the owner's artwork. A long name takes two
lines, never three: a third runs into the logo.

**Not ready: 15 presentations, 7 products.**

- **Twelve are 10 ml** (L-Carnitine ×6, three blends, three waters). They need
  photographs and measurements of the real vial.
- **Three are 3 ml waters.** The vial is right; the label wording is not agreed.

Putting the pictures on the site also needs a transparent cut-out, as
`capture:catalogue` makes today.

## Decisions for the owner

- **The vial, its materials and the lighting are approved** (2026-12-30).

- **Liquid or powder: liquid,** confirmed by the owner on 2026-12-30, as on 2026-12-22. The one real
  vial photographed (Tirzepatida 20 mg) holds white powder, and the catalogue
  records RETA in milligrams of solid. The brief asks for pictures of what the
  customer receives. `--contents powder` switches it. From the front the label
  hides most of the difference:

  ![Liquid, then powder](photography/liquid-powder.jpg)

- **The label.** Lot, expiry, purity, "subcutaneous use", storage and the US flag
  are off, as on the 81 catalogue stills. The photographed label still prints
  some of them. The picture and the product should agree. **Verification
  against the physical labels is pending.**
- **Name:** the artwork says RETATRUTIDE; the photographed label uses Spanish,
  TIRZEPATIDA.

## The labels on the site

When this phase began, RETA printed 70 MG, a strength it is not sold in, and other
products printed a range. The product page now has one picture per strength
(`b6bc6fc`), but RETA's main still prints 5 – 60 MG. A range on a single vial is
still something no real vial prints, so the main stills should show one strength too. GLOW's
70 MG is correct.

## The box

Set C shows the real NEOGEN box, built from four photographs the owner sent on
2026-12-30. It is a tuck-end carton for two 3 ml vials, which fits one vial and
its included water.

- **Print:** redrawn, because the print file is not in the repository. The logo is
  our own artwork; the lettering is the closest match on this Mac (Avenir Next),
  and the molecule drawing follows the photographs by eye. With the printer's file
  it would be exact.
- **Blue foil:** the logo and the band are metallic on the real box, and here too.
- **Left off:** the flag and "MADE IN USA", which the real front prints at the lower
  left. Same rule as the label: no record supports the origin.
- **Not drawn:** the other wide face and the right side. They print 99% purity,
  "sterile", "laboratory grade" and a storage line. Keep them out of the picture.
- **"Lyophilized"** is also printed on the real box. That means powder, and these
  pictures show liquid, as the owner chose.
- **Size:** 35.5 × 19 × 42.5 mm, estimated from the photographs and the vial.

## Pictures that need real objects first

The shipping parcel, the inside of the box, and the 10 ml vial. None has been
photographed or measured, so none was modelled. The brief's "10-vial
presentation" is out of date: since 2026-12-30 the shop sells single vials.

## Known limits

- Dimensions are read from photographs, not measured with a calliper.
- The grey shapes above the label are its far edges seen through the glass. Real,
  but the first thing to tune if they distract.
- The powder is a plain cake; it needs work if powder is chosen.
