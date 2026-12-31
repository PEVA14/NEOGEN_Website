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
  stands; the three motion experiments are separate previews.

## Recovery

1. `node scripts/photo/produce.mjs --status` says what is done and what is left.
2. `caffeinate -i node scripts/photo/produce.mjs` carries on from there. It never
   repeats a verified picture, and it waits while the disk or battery is low.
3. Never run more than two Blender processes at once: a third runs out of memory.
4. `npm run build && npx next start -p 3120` serves the site;
   `node revision/server.mjs` serves the review hub on port 3100.
