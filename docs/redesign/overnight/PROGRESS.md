# Overnight production, 31 December 2026

Branch `noche/2026-12-31`, in `.claude/worktrees/noche`. Local only: nothing is
pushed, merged or deployed. The approved baseline is untouched in
`.claude/worktrees/evolucion-interactiva` (port 3110); the earlier scrolling
directions are in `.claude/worktrees/explora-direcciones` (port 3111).

## Rules that shaped the work

- Labels are **not** approved against the physical products. Everything here is
  a production candidate, and `manifest.json` says so (`physicalLabelsApproved:
false`).
- The 10 ml container is not modelled. Its presentations keep the old picture and
  the page says the container differs.
- Prices, checkout, payments, database and purchase restrictions were not touched.

## What exists

| Part                                   | Where                                                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Main catalogue batch                   | `node scripts/photo/produce.mjs` writes `3d assets/photo/candidate-v2/`                                     |
| Gallery passes and every label on them | `scripts/photo/scenes/gallery.py`, then `node scripts/photo/gallery.mjs`                                    |
| Explora and editorial scenes           | `scripts/photo/scenes/explora.py`, `3d assets/photo/explora-2026-12/`, `3d assets/photo/editorial-2026-12/` |
| Explora A, B, C                        | `src/components/explora/`, `/es/exploracion/explora-a`, `-b`, `-c`                                          |
| NEOGEN lettering                       | `src/components/brand/BrandLetter.tsx`, `/es/exploracion/tipografia-a` to `-d`                              |
| Catalogue motion                       | `RowScene` prop `motion`, `/es/exploracion/movimiento-a`, `-b`, `-c`                                        |
| Sort order fix                         | `src/components/catalog/arrange.ts`, tested in `scripts/check-catalog.mjs`                                  |
| Search opens the strength asked for    | `src/lib/search.ts` (`namesStrength`), `ProductCard` prop `query`                                           |
| Label reader                           | `scripts/photo/check-labels.mjs` (`--masters` for the main batch)                                           |
| Review hub                             | `bash revision/abrir.sh`, http://localhost:3100                                                             |
| Report for the owner, in Spanish       | `docs/redesign/overnight/REPORTE.md`                                                                        |

## Batch, closed 31 December 2026, 05:26

132 of 132 supported presentations photographed at 2000 × 2500 px, 0 failed. All
132 labels read back as the catalogue has them (`check-labels.mjs --masters`), and
the contact sheet was looked over whole. 15 presentations are not supported: 12 in
the 10 ml container and the three 3 ml waters.

## After the review

Chosen by the owner on 31 December 2026 and live on `/es` and `/en` of this branch:

- **Explora NEOGEN** (`src/components/explora/Explora.tsx`): "Cantera" on a computer or
  tablet, "Políptico" on a phone, upright or on its side. Both are in the HTML and CSS
  shows one; the hidden one downloads no picture.
- **Catalogue row**: "Lámpara" is the default of `RowScene`. A pointer already over the
  row when the page loads lights nothing until it moves.
- **Lettering**: the logo's, as approved earlier.

Kept as review pages: `/es/exploracion/mosaico`, `movimiento-previo`, and every
direction on its own. The baseline (port 3110) is untouched.

## Creative decisions

- **Order beats layout.** A sorted list is shown in exactly that order. Width
  gives way: a flagship takes one column where two would leave a hole.
- **One light per product picture, one print per presentation.** A single
  set-up per angle is photographed with a white and a black label, and every real
  label is set by arithmetic. 132 presentations cost seconds instead of hours.
- **The "Detalle" view is gone.** It lit the label from one side, so long names ran
  into the shadow. "Etiqueta" now shows the whole label evenly lit, and "Ángulo"
  takes the free place.
- **Nothing plays by itself in the catalogue.** The owner's rule of 31 December
  stands; "Lámpara" keeps it.

## Found and fixed on the way

- Without WebGL the homepage drew an old vial that is not NEOGEN's container. The
  hero, RETA, GLOW and GHK-Cu now keep the photograph of the real one.
- Scrolling past a 3D stage before its shaders were compiled threw an error
  nobody caught (`compiled` in `RetaCanvas.tsx` replaces three's own wait).
- At 1024 px the catalogue's front vial covered the search button and part of the
  research-only notice.
- `/investigacion` overflowed by 10 px at 1024 px.

## Known limits

- Tested in Chrome only: no Safari or Firefox, no physical phone. Speeds were
  measured on this Mac while it was rendering, so they are not field data.
- The page headings and product names on product pages keep the condensed
  typeface: replacing the site's typography was out of scope.
- `CLAUDE.md` still says not to resume the photography batch. The owner lifted
  that in writing on 31 December 2026; the file was left for them to edit.
- Motion+ needs an authorization only the owner can give (`/mcp`), so nothing here
  uses it.

## Recovery

1. `node scripts/photo/produce.mjs --status` says what is done and what is left.
2. `caffeinate -i node scripts/photo/produce.mjs --lanes 2` carries on from there. It never
   repeats a verified picture, and it waits while the disk or battery is low.
3. Never run more than two Blender processes at once: a third runs out of memory.
4. `bash revision/abrir.sh` starts whatever is off: the proposal (3120), the
   baseline (3110), the earlier directions (3111) and the hub (3100). After a
   change to the site, run `npm run build` here first.
5. `node revision/capturar.mjs` retakes the hub's screenshots and recordings.
