# NEOGEN — Project state and handoff

Last updated **2026-12-30**: **direction B, "Glass Bench", is approved and
replaces "Living Laboratory"; the work of 30 December is committed and the
redesign has its own branch. The site does not follow direction B yet** (§8cd).
The same day: **product pages redesigned — a picture per
strength, prices on every presentation, package contents, shipping; the draft
label lines are gone** (§8cc). 2026-12-21: **a brand-new 3D vial (V5), built from photographs
of the real product by `scripts/build-vial.py`, on RETA, GLOW, GHK-Cu and
Semaglutide; it holds liquid — blue in GHK-Cu, clear in the rest — and the
glass's shader traces light through it and sloshes its surface as the vial
moves, after the owner found a tinted version fake (`studio/liquid.ts`); every still re-rendered;
the owner found it smooth on 2026-12-22 (§8bz). Liquid
confirmed by the owner (2026-12-22)** (`public/models/README.md`). The same day: **Terms and conditions written and required at
purchase and at "Rastrear mi pedido"; live on Preview, waiting on the owner's
facts and approval for Production** (§8by). 2026-12-19: **the operations panel
redesigned for a first-day operator, same actions** (§8bx). 2026-12-05: **the domain is unblocked — canonical `https://www.neogenpeptides.mx` — and transactional email is live on Preview; Skydropx sandbox token and quotation verified live** (§8bt–§8bv). 2026-10-18: **free-shipping subsidy, and the Skydropx
adapter verified and corrected against its official contract** (§8bs).
2026-10-16: **D1 — Skydropx shipping built**: quoted
rates at checkout, one label per paid order, tracking webhooks, labels and
cancellations in `/ops`, ES/EN customer states (§8br). 2026-10-15: **D12 — an unresolved payment is cancelled at
Mercado Pago after an hour, and only an accepted cancellation releases its
stock**; the webhook test on Preview passed; the owner states the legal
review is done; the domains are held up at NIC México / Cloudflare (§8bm).
2026-10-13: **Mercado Pago quality checklist read (D8);
no customer or order details are shared with Mercado Pago, by owner
decision** (§8bl). The same day: **the ready items D7, D10 and D11 are done** — the
inventory double-apply fixed, a health route, migration tracking (§8bk).
2026-10-12: **the launch audit and plan** —
`docs/LAUNCH_PLAN.md` is now the authoritative list of what is left before
NEOGEN takes real orders, and the order to do it in (§8bj). The same day:
**"Rastrear mi pedido" and signed order cookies** (§8bi; a forgeable
ownership cookie fixed). 2026-10-09 to 10-11: **security hardening** —
shared rate limits, security headers, a Content-Security-Policy enforced after
a Preview card payment (§8bh) — and **the operations console redesign**
(§8bg). 2026-10-08: **staging validated end to end on Mercado Pago's
sandbox, the first fix batch and the stuck-payment reconcile** (§8bf). Before
that, the same day: **the
first Vercel Preview candidate — the
UX/UI polish pass (homepage travel between sections and seams, a larger
Section 05, catalogue search that shows its results, documentation stated as
"available on request after purchase", the spec ribbon's lockup fixed), the
owner's rewrite of all 75 Simple Effects descriptions, and the `.gitignore`
cleanup that keeps every `.env*` file out while tracking `.env.example`**
(§8be; prepared on a `staging` branch, not merged to `main`, awaiting the
owner's review). Before that, 2026-10-06:
**Simple Effects — an owner-authored
comprehension layer with its own editor at `/ops/contenido/efectos`; the
owner's 75 drafts imported, bulk approval added** (§8bd; committed). Before
that, the same day: **comprehension pass — every compound with an
approved profile now says, in one plain sentence, what it is studied for**
(§8bc; committed with §8bd). Before that, the same day: **NEOGEN V1 UX/UI —
consolidated and FROZEN**
(§8bb): the approved experience unchanged, its rules written as one contract
(CONVENTIONS §20), dead code removed, two offscreen loops paused, landmarks
fixed, every gate and journey re-verified. Commerce has not started. Before
that, the same day: **Research reorganised — simple on the surface,
deep on demand — permanent** (owner: "Love it, commit everything, permanent
feature") (§8ba): compound-centred hub (search first, three intentions,
Profundizar), Research-local navigation, hierarchical breadcrumbs, the
compound as anchor, Resumen científico on product pages, one beginner door;
no depth removed. Before that, 2026-10-05: **the Areas are sub-identities — permanent**
(owner: "Love it, commit everything, permanent feature") (§8az): each area's
existing symbol and colour as one system (signet, tag, scope, badge) across
the explorer, the catalogue and its filters, store cards, the area pages,
product pages and Research, every symbol answering touch with a gesture of
its own; committed with the catalogue masthead's Living Ink. Before
that, the same day: **the catalogue masthead is Living Ink too**
(owner: "apply the same living ink to the catalogue masthead") — the same
material as the homepage's area field, defined once as `READABLE_INK`
(§8ay). Before that, the same day: **Living Ink and the mark at macro scale are
permanent** (owner: "Love it, commit everything, permanent feature") — the
footer signature and the homepage's "Explora por área" field are the mark as
a slow living material: a readable living rest of slow local episodes, a
continuous lean toward the pointer, and disturbances that ripple and settle
(§8ay); six architectural compositions and a page-scale signature at every
footer, on a re-traced vector that holds at a metre tall (§8ax); and the
phone buy dock rendered at the body (§8ax). Before that, the same day:
**everything prototyped since 2026-10-01 is
permanent** (owner: "integrate EVERYTHING into permanent features") — the
flagship worlds (RETA #3 and #4, GLOW, GHK-Cu), the bench, the everyday motion
system, the colour grammar, Research colour and the NEOGEN mark — and the
consolidation pass is done (§8aw). Before that, the same day: **the NEOGEN mark brand pass was prototyped —
the mark traced from the owner's artwork into one geometry, one component and
a small motion vocabulary (points → connection → structure), placed with a
brand-presence map — uncommitted, awaiting the owner's review; consolidation
not started** (§8av). Before that, 2026-10-04: **Research colour completion is prototyped —
the hub's first screen, its documentation model and references, and the
colour rhythm through the whole Research journey — uncommitted, awaiting the
owner's review; consolidation not started** (§8au). Before that, the same
day: **the colour system + editorial pass is prototyped — area colour as navigation across Research, records, the
glossary, the homepage evidence and the standard PDP — uncommitted, awaiting
the owner's review; consolidation not started** (§8at). Before that, the same
day: **the final surgical finishing pass is done —
Semaglutide's quality record, its catalogue directory (related + materials),
the Research Hub's area grid, profiling and the full walks — uncommitted,
awaiting the owner's review; consolidation not started** (§8as). Before that,
the same day: **everyday motion pass 2 (meso) is prototyped —
the homepage's narrative, Semaglutide below the hero and Research as one
instrument — uncommitted, awaiting the owner's review** (§8ar; the language is
in `src/components/motion/README.md`). `motion` is now a dependency. Before
that, the same day: **the everyday motion baseline is prototyped —
homepage, Semaglutide and Research — committed as a checkpoint, not
pushed, awaiting the owner's review** (§8aq; the language and its rejected concepts are in
`src/components/motion/README.md`). The planned consolidation pass is paused
by the owner until this baseline is approved. Before that, 2026-10-03: **flagship idea #6 — GHK-Cu, "matter responds
to its specimen" — is committed, GHK-Cu only, after the owner's review** (§8ap): a copper plate the vial burnishes in flight, a turned
lustre round the landing, the name etched into the plate. Before that, the
same day: **flagship idea #5 — GLOW, "the blend as light" — is committed,
GLOW only, after the owner's review** (§8an, brief recorded there): the light
paths removed, a halo behind the vial, a shine round the composition, and the
name in gold with a sweep of light every 7 s. With it (§8ao): product-page
cards are vial-transition origins, and `loading.tsx` sits only over checkout
and the order pages. Before that, the same day: **every non-flagship product now opens on "the
bench"** — the Living Laboratory baseline, approved by the owner after the
overnight prototype on Semaglutide and rolled out the same day; `ProductPlate`
is retired (§8am: the grammar, the tiers, the asset audit, the owner's four
decisions). Committed locally as
checkpoints, not pushed. RETA #3 and #4 (§8ak, §8al) are committed as a
checkpoint too (`9e3fcfa`); #3 is approved directionally, #4 (always on, no
button) awaits review. GLOW and GHK-Cu: not started, by instruction. Before that, the same day: **the specifications ribbon runs on phones too**
— upright, the vial whole across the top, its label's name and range rolling
off as the band unrolls down into the panel (§8ai). **Flagship idea #2 ("the
label unrolls into the data sheet") is done and permanent; #3 is next — not
started, and its brief is not yet recorded in the repo.** Before that, the
same day: **the homepage's vials are there from the first paint, and its 3D
no longer works while you scroll** (§8aj); **the specifications ribbon is
permanent**
(§8ai) — on the flagships' product pages a band unwinds off a vial into
the panel that holds section 02. Before that, 2026-09-30: **the flagship stand-in is
the live vial's own first frame** (§8ah), and the product page sees the
vial straight on. Before that, the same day: **the vial transition is permanent** (§8ag) —
from the catalogue, the tapped vial flies into its product page. Before that,
2026-09-29/30: **the live 3D wears the stills' glass, one shared homepage
canvas, phone performance** (§8af). Before that, 2026-09-26: **the recordless audit** (§8ae) — ten sourced
profiles drafted behind an owner-review batch and corrected after an
independent audit; thirteen products without one by decision. Before that, 2026-09-25: **the compendium's Quick Record** (§8ad) —
the drawer became a four-view research interface on the existing evidence.
Before that, 2026-09-24: **design and UX audit pass** (§8ac) — checkout,
post-purchase, console and responsive fixes. Before that, 2026-09-23: **the operational layer around orders exists**
— fulfilment, shipments recorded by hand, inventory, lots, refunds,
notifications, customer order status and the `/ops` console (§8ab,
`docs/OPERATIONS.md`). Before that, 2026-09-22: **NEOGEN Research is now a knowledge system** —
compendium, compound records, research lines, glossary, handling reference and
Start Here (§8aa). Before that, 2026-09-20: **all three flagships ship a real vial, live on
their own homepage sections** (§8u, §8v), **the brand mark is applied across
the site and the rendered labels** (§8x) and
**the checkout pays through Mercado Pago in test mode** (§8t, `docs/PAYMENTS.md`). Production payment is blocked on merchant
eligibility, credentials and the launch blockers in §6 — not on code.
**Atlas is frozen and deferred to V2** (§8m).
The priority is a complete, commercially effective V1 built from what already
exists. The commerce pass (§8n) and the PDP record pass (§8o) are done, and
the V1 audit ledger is in §8p.

This file is the memory of the project for a new session. It records what is
not derivable from the code: where the phases stand, how the owner runs the
work, rules that were only ever given in conversation, confirmed business
facts, and what is still undecided. Architecture lives in
`docs/CONVENTIONS.md`; this file does not repeat it.

**Visual rules in the dated sections below** ("permanent", "frozen", "do not
redesign") were true when written. Direction B replaces them (§8cd). Business,
claims, security and engineering rules are unaffected.

Read order for a fresh session: `CLAUDE.md` → this file →
`docs/NEOGEN_DESIGN_BIBLE.md` → `docs/redesign/DECISIONS.md` → `docs/NEOGEN_MVP_SCOPE.md` →
`docs/CONVENTIONS.md`.

### Start here: handoff of 2026-09-20

- **Latest (2026-10-12): read `docs/LAUNCH_PLAN.md` first.** It holds what is
  done, every open item with an id (A1–A3 gate, B owner decisions, C
  configuration, D development, E testing), and the five-stage plan the owner
  follows. Work since 2026-10-07 is on the `staging` branch (pushed to
  `origin/staging`, deployed as Vercel Preview against Neon `staging` and
  Mercado Pago's sandbox). **Since 2026-12-31 `main` holds everything,
  redesign included (§8ce)**; the owner pushes.
  The development items that needed no decision (D7, D10, D11) are done
  (§8bk); everything else in Part 2 waits on an owner decision.
- **Latest (2026-09-23, overnight brief): commerce + operations pass
  (§8ab).** Committed in logical commits, not pushed, not deployed. The
  NEOGEN order now has separate payment / fulfilment / shipment axes, an
  extended audit trail, a protected operations console at `/ops`, opt-in
  inventory with race-safe holds before any charge, lot assignment (registry
  still empty), manual shipments behind a `ShippingProvider` boundary, full
  refunds through Mercado Pago (confirmed only by its state), a durable
  outbox with ES/EN email templates (nothing sent: no provider), signed
  customer order-status links, a funnel analytics taxonomy (no vendor) and
  redacted operational signals. What is blocked and why is in §8ab.
- **2026-09-22/23: the research/education pass (§8aa), committed on
  the owner's request, not pushed.** Six new routes
  under `/investigacion` (compendium with quick view, 62 compound records, 35
  research lines, a 63-term glossary, laboratory handling, Start Here), a
  rebuilt hub, a structure diagram on `/peptidos`, and cross-links from the
  product page, notes, FAQ and footer. Every gate passed. What was refused
  and why (reconstitution guide, stacks, molecular data) is in §8aa.
- **Latest (2026-09-21, later): RETA V4 is live, served as `reta-v7.glb`.**
  A different container — a crimp-top vial, not the wide jar — brought through
  the owner's Blender from a third-party shape, with glass, metal and a UV'd
  2048² label already set up. It ships with its draft label (declared in
  `DEMO_ARTWORK`, blocker §6.6a). GLOW and GHK-Cu are still on the jar until
  the owner re-exports them. `reta-v2.glb` stays the canonical container for
  generic products. `public/models/vial-trial.glb` (the raw Sketchfab shape,
  retagged for comparison) is untracked and can be deleted.
- **RETA V3 (§8z), now superseded by V4.** The new export is live on the product
  page, the homepage and the catalogue card, WITH ITS DRAFT LABEL — the owner
  is designing the packaging and asked to see it in place. That strip reads
  "10 ML · INJECTABLE PEPTIDE ● 99% PURITY · SUBCUTANEOUS USE" and is NOT
  publishable: it is declared in `DEMO_ARTWORK`, printed by `check:media` on
  every run, and listed as launch blocker §6.6a. The replacement path is built
  and tested — two commands in `public/models/README.md`.
- **Education, editorial, FAQ and the research-use gate (§8y).** `/peptidos`, `/investigacion/notas`, `/preguntas`, the RUO notice
  across the journey, and a REQUIRED research-use declaration that blocks order
  creation. Two requested claims were refused for want of evidence —
  certification and 24-hour nationwide delivery; §8y lists what the owner must
  supply for either.
- **The brand mark (§8x) and the studio rigs for GLOW
  and GHK-Cu with the cap at 92% (§8w), committed together as `1fd202d`.** The
  owner's logo files are in `public/branding/`; the mark is now on the header,
  the footer, the favicon, the drawn `SpecimenPlate` and the rendered label of
  every product without artwork of its own. The three flagships' labels are
  printed in Blender and are an export away, not a code change. All four studio
  stills were re-captured under versioned names; what shipped is
  `reta/studio-v3.jpg`, `semaglutide/studio-v5.jpg`, `glow/studio-v2.jpg` and
  `ghk-cu/studio-v2.jpg`. The cap was judged only in headless software
  rendering — see §8w before changing the factor.
- **Flagship vials in their homepage moments (§8v).** GLOW
  and GHK-Cu now show their own vial where the drawn plate was, and both
  catalogue cards were re-captured from the new model. Committed.
- **Second-generation 3D vials (§8u).** RETA V2, GHK-Cu and GLOW are live on
  their product pages and the homepage; the caps read as metal. Committed. One
  thing waits on the owner: the RETA export carries TWO lids and the build
  keeps the narrow one — see §8u.
- **Mercado Pago checkout (§8t).** Committed; STOPPED for
  the owner. Next step is the owner's: create the Mercado Pago application and
  put its TEST credentials in `.env.local` (`docs/PAYMENTS.md` §9–§11), then
  run one test purchase. Homepage review round 2 (§8s) is committed separately
  just before it.
- **Tree.** `main`, clean, at `1fd202d`. Everything through §8x is committed,
  and the owner has PUSHED: `origin/main` is at the same commit. Check
  `git status -sb` rather than trusting this line. Every gate passed; axe and
  overflow were clean on the catalogue, the area pages and the homepage at 375
  and 1440.
- **Where the owner left it (2026-09-18).**
  - The `/productos` storefront (§8q) is **approved and frozen**. Do not
    redesign its layout, hierarchy, filters, area strip, cards or composition.
  - The RETA studio still (§8r) is **approved**. The canonical physical
    container is now `reta-v2.glb` (§8u), which superseded and replaced
    `reta.glb`.
  - The neutral studio prototype (Semaglutide only, §8r) is **"good for now"**.
    It is still not propagated across the catalogue — but GLOW and GHK-Cu now
    have their own studio rigs (§8w), so every flagship can be photographed.
  - The owner moved on to other work. Ask before resuming product media.
- **Homepage pass (§8s) is permanent** (2026-10-05, §8aw), with everything
  built on it since.
- **Nothing else is approved to start.** The V1 audit ledger (§8p) lists open
  items. Ask before picking one up.
- **Figma** (claude.ai connector, the owner's account): file
  `QRvGMkkoFPfhEsjQAyPBq4` ("NEOGEN — Web Design"):
  - page `0:1` "01 — Design Exploration": directions A–E, comps, world studies;
  - page `2022:2` "02 — NEOGEN Design System V1": foundations, type, colour,
    tokens, components, world boards.

  The site is now ahead of Figma: the product-object vial and the commerce
  pass are not in the file. Nothing has been written to Figma. Load the
  `figma:figma-use` skill before any `use_figma` call.

- **Design references** live in `references/*.png` (home, catalogue, PDP,
  RETA flagship PDP, cart, checkout, research hub, system status). The owner
  points at them by filename.
- **Dev server.** The owner runs `next dev` on :3000 themselves. Never start a
  second one or kill theirs.
- **Visual QA without the browser pane.** When the pane is hidden its
  screenshots break. Use headless Playwright with system Chrome instead
  (`playwright-core`, `chromium.launch({ channel: "chrome" })`). Full-page
  shots need a scroll walk first so reveal-on-scroll content settles. Axe
  loads from cdnjs. The scripts were session scratch and are gone (§10); they
  are a few lines each to recreate.

---

## 1. Where the project is

| Commit      | Phase                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `1ce9a77`   | Phase 1 — Foundation                                                                                                            |
| … `5daa05b` | Hero + RETA 3D, homepage, catalogue, V1 quality pass, Phase 6 (product media), Phase 7 (launch readiness + owner questionnaire) |
| `34eda89`   | Phase 8 — two-axis taxonomy (product type / discovery areas)                                                                    |
| `0a63800`   | Phase 9 — commerce core (bag, order model, payment domain with `none` adapter) + commercial creative overhaul                   |
| `2281321`   | Phase 10 — checkout, order persistence boundary, payment-event idempotency, policy architecture                                 |
| `b6032c3`   | Phase 11 — trust architecture, content foundation, research integration                                                         |
| `fb3b7aa`   | Phase 12 — creative overhaul: specimen plate, card formats, area identity, homepage rail, area mastheads                        |
| `4ab9b9a`   | Phase 12.1 — discovery area depth: data-derived sections after the masthead                                                     |
| `541c61b`   | Catalogue filtering, area index, search field, area design preview (§8c)                                                        |
| `b080cf3`   | Card reveal and homepage commerce layer, first version (§8d)                                                                    |
| `2b80dc7`   | Owner review of §8d: register becomes the presentation matrix; homepage trimmed                                                 |
| `3fe1f7e`   | Flagship shop moved onto the flagship product pages                                                                             |
| _this_      | Homepage hub: the gateway section under the hero (§8e)                                                                          |
| `d1300b1`   | NEOGEN Atlas: questionnaire → retrieval → AI adapter → validated map (§8h)                                                      |
| `d3a9e46`   | Atlas part 1 + homepage index                                                                                                   |
| _this_      | Sourced compound profiles, the research-function axis, and the data-driven questionnaire system (§8i)                           |
| `f6b3249`   | Atlas understands the owner's questionnaire v4: field map, transmission boundary, pins, evidence, relevance (§8k)               |
| `d4b7028`   | Atlas layers: complete typed profile → privacy → advisor policy over projections → engine (§8l)                                 |
| `df4e64f`   | V1 commerce and art-direction pass: product objects, visible commerce, commercial homepage rhythm (§8n)                         |
| `87b0b5d`   | Atlas hidden for V1 by one feature flag: nav, footer and sitemap entries removed (§8m)                                          |
| `5e76e06`   | PDP record pass: record rhythm, alternating grounds, research folded into the profile, swiped related shelves (§8o)             |
| `81ff312`   | The /productos storefront: masthead, area shelf, store card, paging (§8q)                                                       |
| `1ebbc21`   | Storefront follow-ups (§8q) and the product-media studio: RETA still, neutral prototype (§8r)                                   |
| `53ced06` … | Homepage pass and owner review rounds: gateway, RETA, GLOW, GHK-Cu, catalogue directory, area caps, performance (§8s)           |
| `eef099d`   | Mercado Pago checkout: Orders API + Card Payment Brick, webhook HMAC, Postgres adapters, review-before-payment (§8t)            |
| `0bcbaf7`   | Second-generation vials: RETA V2, GHK-Cu, GLOW; model prep and inspection tooling; satin cap metal (§8u)                        |
| `d29af23`   | Flagship vials in their homepage moments; the capture script; the dedup regression (§8v)                                        |
| `1ca7620`   | Product page copy: purchasing waits on the regulatory review, not on a payment processor (§8t, §6)                              |
| `1fd202d`   | Studio rigs for GLOW and GHK-Cu, the cap at 92%, and the brand mark applied across the site and the drawn labels (§8w, §8x)     |
| `2d650d1`   | Documentation caught up with the 3D and product-media work                                                                      |
| `ae3c8af`   | Peptide guide, editorial notes, FAQ, shipping facts, and the blocking research-use declaration (§8y)                            |
| _this_      | RETA V3, with its mock-up label replaced at build time (§8z)                                                                    |
| `48ce261`   | StudiedFor summaries and Simple Effects: the owner-authored layer, its editor, bulk status, the owner's 75 entries (§8bc, §8bd) |
| `9042109`   | Simple Effects documented end to end — **`origin/main` is here**                                                                |
| `67f4977` … | On `staging`: `.gitignore` for env files, Simple Effects copy, the UX polish pass (§8be)                                        |
| `4cec72b`   | Fix batch after the sandbox walk-through: receipt time zone, ops wording, tracking URL and stock hints (§8bf)                   |
| `e8d8828`   | Stuck-payment reconcile: scheduled job, operator button, listing filters (§8bf)                                                 |
| `fcccc3e`   | Operations console redesign (§8bg)                                                                                              |
| `f89e1e6`   | Security hardening: shared rate limits, headers, CSP report-only, violation reports, migration 003 (§8bh)                       |
| `3047100`   | Storefront CSP enforced after the Preview card payment — **`origin/staging` is here** (§8bh)                                    |
| `b8ae3e0`   | "Rastrear mi pedido", signed order cookies (§8bi)                                                                               |
| `e9ba311`   | The launch audit and plan, `docs/LAUNCH_PLAN.md`; documentation brought up to date for hand-off (§8bj)                          |
| _this_      | The ready items: inventory double-apply, health route, migration tracking (§8bk)                                                |

**Current priority (owner, 2026-12-30): the redesign to direction B** (§8cd),
next to the launch items in `LAUNCH_PLAN.md`. The paragraph below is the
earlier priority.

**Earlier priority (owner, 2026-09-17): V1 completion.** Make NEOGEN V1 as
complete, polished and commercially effective as possible with the
functionality that already exists. Atlas and further Living Laboratory work
are **V2 — frozen, not deleted** (§8m). The V1 audit and completion sequence
were reported in conversation on 2026-09-17. They are recorded in §8p with
the status of each item. The commerce pass (§8n) and the PDP pass (§8o)
closed several P1 items. Everything still open waits for the owner's go.

Pushing is the owner's job — see §3. Check `git status -sb` for what is
still unpushed rather than trusting this file.

## 2. How the work is run

- The owner (Pablo) sends a written brief per phase, usually with numbered
  sections, a **DO NOT START** list and a numbered final-report outline.
- Implement **only** that phase. Do not silently expand scope, and do not
  revisit an approved phase unless you find a concrete regression — then say
  so explicitly.
- Before committing, every gate must pass: `npm run check` (lint → typecheck →
  catalog → media → commerce → checkout → quality → content → build → output),
  plus Prettier. Build with `NEXT_PUBLIC_SITE_URL=https://www.neogenpeptides.mx` for the
  output check.
- Browser QA on the touched surfaces: 0 axe A/AA violations, 44px targets, no
  horizontal overflow, at 375px and 1280px. Verify gated routes return a real
  404 in a production build (`next start`), not a soft 200.
- Prove new invariants with a negative control: break the rule, confirm the
  check fails on the right assertion, restore.
- Deliver the report in exactly the sections the brief lists, then commit once
  and **stop**.

## 3. Git and GitHub rules

These override any default attribution instruction a session is given.

- **Never push to GitHub.** No `git push`, no PRs, no `gh` writes against
  `origin` (`PEVA14/NEOGEN_Website`). The owner reviews and pushes, so that
  Claude never appears as a contributor on the repository.
- **Commits are authored by the owner.** Let git use the repo's configured
  `user.name` / `user.email` (`PEVA14`). Never commit as
  `Claude <noreply@anthropic.com>` — GitHub's Contributors graph keys off the
  author field.
- **No attribution trailers.** No `Co-Authored-By: Claude …`, no
  `Claude-Session: …`, in any commit message.
- **Cloud sessions** default to a Claude author plus both trailers. Anything
  produced there must be re-authored (`git reset --soft <parent>`, re-commit)
  before it reaches `main`.
- Commit only when a brief or the owner asks. One clean commit per phase.
- Do not amend or rewrite earlier commits for attribution. Note that `34eda89`
  and `0a63800` already carry a `Co-Authored-By` trailer and are on
  `origin/main`; removing it would need a force-push, which is the owner's
  decision alone.

## 4. Standing rules that are not all enforced by code

Many of these are also guarded by `check:*` scripts (see `CONVENTIONS.md`
§8, §12, §13). The ones below were given in conversation and must be followed
whether or not a check catches them.

**Supplier document — private internal reference.**

- It lives in the gitignored `references/private/`. Never copy it into
  `public/`, expose it through the app, link to it, or commit anything that
  identifies the supplier.
- Never expose supplier identity, contacts, emails, WhatsApp/Telegram, ordering
  sites, wholesale or volume pricing, shipping terms or payment methods — not
  in client bundles, public JSON, metadata, browser-shipped comments or
  `public/`.
- **Supplier prices are cost data, never NEOGEN retail prices.**
- `scripts/import-supplier-catalog.mjs` is a one-way drafting tool, never a
  build step.

**Claims and content.**

- Never invent scientific claims, clinical outcomes, therapeutic, efficacy or
  safety claims, certifications, COAs, lot numbers, purity, testing results,
  availability, shipping promises, legal copy or payment-provider capabilities.
- No human dosing instructions or administration protocols. **No
  reconstitution calculator or protocol system**, in any phase.
- Never represent Janoshik verification without an actual report, and never
  imply that testing one strength verifies every variant.
- "Research use only" is not a loophole and not proof a transaction is lawful.
- **RUO label (owner, Q32; SUPERSEDED IN PART, 2026-09-20):** Q32 said the
  research line should be small and not prominent. The later brief asks for the
  condition to be emphasised and for an explicit acknowledgement before
  purchase. Both are satisfied the same way: PRESENCE AND REPETITION AT
  DECISION POINTS, not volume — one wording (`dict.researchUse`), the mono
  register, on the catalogue, the product page, the bag, the footer and every
  editorial page, and a required checkbox at review (§8y). It is never a
  banner, a modal, an error colour or a wall of disclaimer text.
- No "pending", "coming soon" or placeholder language on a trust surface. A
  fact we do not have is absent.

**Payments and data.**

- Do not activate production payments, use production credentials or
  integrate a real processor until the owner asks in a brief.
- Do not integrate a production database or a notification provider until the
  owner approves one.

## 5. Confirmed business facts

From the owner's answers to the Phase 7 questionnaire. Fulfilment facts are
also encoded in `src/config/site.ts`; anything undecided there is `null`.

- **V1 is transactional:** product → variant → bag → checkout → payment →
  confirmation. A browsable build may be staged earlier, but it is not V1.
  Processor approval is therefore a launch blocker.
- **Catalogue:** 85 published products. Botulinum toxin and HGH (High Quality)
  are withheld by owner decision. **Prices are the owner's list of
  2026-12-30, per vial, IVA included** (§8cb); before that they were provisional until
  the owner confirms them.
- **Tax:** IVA is included in the displayed price (owner, 2026-12-30);
  no tax line at checkout.
- **Fulfilment:** ships nationally. Guadalajara and Durango are next-day
  (explicitly **not** same-day). National within 7 business days. **Anything can
  be ordered without stock (owner, 2027-01-01):** it then takes about 2 weeks
  (§8cu; before that, "made-to-order within 14 business days"). Shipping is always included, with no minimum (owner, 2026-12-30;
  before that, only from MX$10,000). No pickup.
- **Quantity:** capped at 99 per line.
- **Contact:** one phone number only (in `site.ts`), rendered as `tel:`. Do
  not label it WhatsApp — that was never confirmed. No support email yet.
- **Certificates and validation documentation (owner, 2026-10-07):**
  "available on request after purchase." Not publicly downloadable before
  purchase. Never say documentation does not exist; say it is provided on
  request after purchase. HOW a customer requests it (channel, timing, what
  exactly is sent) has not been stated — do not invent it.
  **Clarified 2026-10-07:** the documents are the supplier's certificates,
  associated with an ORDER after purchase — never published per product
  before. The architecture for attaching one to a paid order and serving it to
  that customer only is in §8bj; whether a certificate is shown as received
  (lab named) or only redacted is open (`LAUNCH_PLAN.md` B9).
- **Environments (2026-10-08):** Vercel Preview builds the `staging` branch,
  against Neon branch `staging`, with Mercado Pago TEST credentials, the
  commerce flag on, and the console configured; it is behind Vercel
  Authentication. Production builds `main`, against Neon `main`, with no
  Mercado Pago credentials and commerce off.
- **Age:** a simple 18+ statement, probably inside the Terms.
- **Photography priority:** P0 is the three flagships (RETA, GLOW, GHK-Cu).
- **Language (Q34):** "Spanish only for now". The English locale exists in
  code; confirm with the owner whether it ships at launch.

## 6. Open decisions and blockers

**Superseded as the working list by `docs/LAUNCH_PLAN.md` (2026-10-12)**, which
gives every open item an id, an owner and a dependency. This section keeps the
background behind each blocker; where the two differ, the plan is current.
Since this list was written: Neon is provisioned and isolated per environment
(item 7), the console and `ORDER_ACCESS_SECRET` are configured on Preview
(8b), and the sandbox checkout has run end to end (§8bf).

**Launch blockers**

1. **Classification review** (regulatory). Gates the payment processor and is
   what any underwriter will ask for.
2. **Payment processor — merchant eligibility.** The Mercado Pago integration
   is built and works in test mode (§8t), but that says nothing about whether
   Mercado Pago will ACCEPT this catalogue in production. Research done after the Phase 7 questionnaire found
   no mainstream processor that accepts this catalogue: Stripe, PayPal, Square
   and Shopify Payments prohibit it; Mercado Pago prohibits medicamentos
   without registro sanitario; Conekta prohibits prescription/regulated
   substances and supplements. Recommendation given: do the classification
   review first, which decides between (a) a cosmetic/topical route for what
   qualifies, (b) a high-risk acquirer, or (c) non-card rails (SPEI, cash) via
   a direct bank arrangement. Briefs name Mercado Pago and Clip as future
   candidates; Clip was not in that research. **Re-verify all of this before
   relying on it.**
3. ✅ **Final prices** loaded 2026-12-30 (§8cb). The accountant's confirmation
   of the IVA-included display is still open.
4. ✅ **Resolved 2026-12-30:** shipping is always included (§8cb). Was:
   **Shipping below MX$10,000:** no rate model and no national courier. The
   checkout refuses to quote rather than guess.
5. **Cold chain:** the owner's answer was "shouldn't need it, unsure", which is
   not a determination.
6. **Legal policies:** the Terms are written, with the 18+ line, and wait on
   four facts and approval (§8by). Privacy and returns do not exist. None are
   approved, so none render in Production.
   6a. ✅ **Resolved 2026-12-30** (§8cc): no served model or still carries it.
   Was: **Draft label artwork on a served model.** `reta-v7.glb` (the V4
   crimp-top) carries a mock-up strip reading "70 MG · INJECTABLE PEPTIDE •
   99% PURITY · SUBCUTANEOUS USE", with a lot number, an expiry, a storage
   instruction and a US flag — routes of administration, evidence nothing
   supports, a strength the catalogue does not sell, an origin nobody stated. Shipped deliberately
   while the owner designs the packaging (§8z) and declared in `DEMO_ARTWORK`,
   which `check:media` prints on every run. Replace before the site is public.
7. **Persistence:** the Postgres adapters are built (§8t); approve and
   provision Neon (see `docs/PERSISTENCE_RECOMMENDATION.md`), and
   get counsel's answer on the privacy notice and international transfer under
   the 2025 LFPDPPP — no vendor offers a Mexico region. Without a
   `DATABASE_URL`, orders and drafts are in memory (test mode only — live
   Mercado Pago refuses to run on it); the notification outbox is in memory
   regardless.
8. **Email provider** and the internal operations destination (inbox or chat).
   Every owed message waits in the outbox as `pending` (§8ab).
   8b. **Operations console access:** set `OPS_ACCOUNTS` / `OPS_SESSION_SECRET`
   (and `ORDER_ACCESS_SECRET` for customer links) per `docs/OPERATIONS.md`;
   decide who operates and whether host-level protection is added.
   8c. **Refunds policy** (legal) before any live refund; live refunds also
   need `OPS_LIVE_REFUNDS=enabled`.
   8d. **National courier / shipping provider**, rates, and whether lot
   assignment is mandatory before dispatch. **Invoicing (CFDI):** PAC and
   the accountant's SAT keys (`docs/INVOICING_READINESS.md`).
   8a. **Atlas questionnaire v4 asks for sensitive data** (§8k). None of it leaves
   the browser and none of it is used, but asking still needs counsel on the
   privacy notice and consent for datos sensibles (health, sexual health), and
   the classification review should see the public administration wording
   ("vía de administración", "subcutánea", "tolerancia a inyecciones",
   "duración del protocolo").

**Evidence and content**

9. First real COA or Janoshik report (with its report id), and who checks each
   document against the physical report before approval.
10. Lot receiving process, which lots become public, and whether lot ids are
    printed on labels.
11. Who writes and sources product overviews **and area context**
    (`AREA_OVERVIEWS`, Phase 12.1), and who approves references.
12. P0 photography for RETA, GLOW and GHK-Cu, plus a rendered RETA still.
    0 of 85 products have photographs.
13. Three unlabelled blends (Relaxation PM, SUPER Human Blend, Healthy Hair)
    publish with only name, volume and price.
14. Optional short subtitles for twelve products.
15. ~~Design Bible vs Phase 11 PDP order.~~ Resolved in §8n. The Bible and
    the build agree: Experience → Commerce → Specifications → Research
    (profile) → Documentation → Related → Materials.

Visual polish deferred on purpose is tracked in `docs/DEFERRED_POLISH.md`.

## 7. Phase 11 in brief

- **Registries exist and are all empty:** `DOCUMENTS`, `LOTS`, `REFERENCES`,
  `OVERVIEWS`. That is the correct output until real evidence and sources
  arrive — the site shows one deliberate no-evidence statement per product.
- One resolver (`domain/quality`) produces every quality state; evidence never
  widens beyond its presentation or lot; Janoshik needs all five conditions.
- The documentation explorer (`/investigacion/calidad`) 404s in production
  until a public document exists; it renders in development with a notice.
- Content lifecycle classes A–E and statuses; scientific statements cannot
  render without an approved public reference; a forbidden-vocabulary guard
  scans dictionaries.
- Research Hub rebuilt (areas, compound finder, evidence model, reference
  index); area pages gained research and related areas; flagship PDPs gained
  world material studies and an interlude.
- Notifications write to an outbox with a `none` channel; they cannot fail an
  order.
- Gates at commit: `check:quality` 169 assertions, `check:content` 184; build
  214 pages; 0 axe violations on audited surfaces; PDP initial JS ≈193 KB gzip,
  three.js absent from every initial payload.

## 8. Phase 12 in brief

A creative overhaul. Nothing about the trust, commerce or content architecture
changed; what changed is what a customer sees.

- **The specimen plate became a composition.** It was an outlined vial on a
  near-white ground — a wireframe, 85 times. The compound's own name is now set
  oversized and cropped behind the silhouette (the Hero's move at product
  scale), sized from the name's own length so every plate crops alike. One
  component, so cards, the catalogue, area pages and the generic PDP all
  changed at once. A photograph still replaces it entirely.
- **Area tones were raised from 5–8% to 14–20%** and gained `--area-deep`, an
  inverted ground. The eight areas were, in practice, eight identical panels.
- **Three card formats:** `standard`, `feature` (wide, leads a composition) and
  `flagship` (the world's dark ground, neutral action).
- **The homepage's three-row register is gone**, replaced by a horizontal
  compound rail — one product per area, running off the right edge, with a tail
  card carrying the catalogue's real size. Quiet sections renumbered 01–05.
- **Areas are named commercially** (`short`: "Metabolismo") with the research
  framing beside them in mono, and got full mastheads on their own material.
- The catalogue gained an area strip; the generic PDP gained the real plate.
- **Gates at commit:** `check:quality` 169 assertions, `check:content` 184;
  build 214 pages; 0 axe A/AA violations on six audited surfaces at 375–1728;
  no horizontal overflow at 375/768/1280/1440/1728; PDP initial JS 193.1 KB
  gzip (unchanged from Phase 11), three.js absent from every initial payload.

**Two bugs found and fixed during QA, both worth remembering:**

1. `role="group"` on a `<ul>` replaces its implicit list role and orphans every
   `<li>` — a serious axe `listitem` violation. A scroll region and a list must
   be two elements.
2. Inside `[data-world]`, the "inverse" tokens point INTO the dark:
   `--ink-inverse` is `--world-void`. Re-pinning card text to it rendered the
   whole flagship card black on black. A world already re-points
   `--ink-primary`/`-secondary`/`-muted` at measured, AA-clearing mixes, so
   components inside a world should override no text colour at all. Only the
   ACTION needs pinning, to raw paper/charcoal — CONVENTIONS §11.

## 8b. Phase 12.1 in brief — discovery area depth

A targeted extension, not a redesign. The Phase 12 masthead is unchanged; the
depth is added after it. Every area page is now masthead → up to seven
sections, and **each conditional section is the output of a pure function;
a section whose function returns nothing is not rendered, numbered or
announced.**

| Section   | Renders when                                      | Today                             |
| --------- | ------------------------------------------------- | --------------------------------- |
| entry     | `featuredCount(n)` > 0 (≥ 5 compounds)            | 7 of 8 (not Materials)            |
| context   | `publicAreaOverview` resolves a sourced statement | never — `AREA_OVERVIEWS` is empty |
| compounds | always                                            | 8 of 8                            |
| research  | `areaResearch` returns a public reference         | never — `REFERENCES` is empty     |
| evidence  | `publicEvidenceIndex` accepts a record            | never — `DOCUMENTS` is empty      |
| related   | `relatedAreas` finds a shared compound            | 6 of 8 (not Hormonal, Materials)  |
| continue  | always                                            | 8 of 8                            |

- **Entry order is "flagship first, then catalogue order"** (`entryOrder`), and
  the masthead's "Punto de entrada" line now reads the same order — Metabolism
  lists Retatrutide Research · Semaglutide · Tirzepatide (same three names as
  before; RETA now first). No popularity, recommendation or sales language
  exists, and `check:content` bans it from both dictionaries.
- **Evidence may be counted, never aggregated into a verdict.**
  `evidenceCoverage` returns exactly `{records, compounds, presentations}`;
  every ledger row keeps its own presentation or lot and its own states.
  `check:quality` fails if the type gains any other field.
- **Areas may carry sourced context** (`content/areas`) under the product
  overview's own validators; a summary with no sourced statement is not a
  context section.
- Large areas (≥ 8) reuse the catalogue's browser scoped to the area; small
  areas get a plain grid.
- **Gates at commit:** `check:quality` 176 assertions (was 169),
  `check:content` 196 (was 184), new area-derivation block in
  `check:catalog`, new area-section block in `check:output`, each
  negative-controlled. Build 214 pages. 48 area audits (8 areas × 375 / 768 /
  1280 / 1440 / 1728, plus English at 1440): 0 axe A/AA, 0 horizontal
  overflow, 0 sub-44px targets. Area initial JS 190.4 KB gzip (Phase 12: 193.3);
  three.js absent from every initial payload.
- One accessibility bug found and fixed in QA: RETA's seven-step presentation
  ladder overflowed the five-column entry spread into a scroll region no
  keyboard could reach (`scrollable-region-focusable`). In that context the
  ladder now wraps.

## 8c. After Phase 12.1 — filters, catalogue entrance and area preview

Owner request (2026-09-15), not a numbered phase:

- **Faceted filtering on the catalogue and every area page** — search (incl.
  Spanish INNs), area / "also in", classification, product type, format,
  pack size, price range, flagship; sort by index, name A–Z / Z–A, price ↑ / ↓,
  most presentations; grid or register view. State lives in the URL. The
  sidebar can be hidden on desktop ("Ocultar filtros"). The presentation-count
  facet was removed at the owner's request. Availability, documentation and
  photography filters appear automatically once that data exists. All eight
  areas now use the browser.
- **Catalogue entrance** — the one-line area strip became a compact area index
  (swatch, name, count, size gauge; hover wash), and search became a refined
  hairline field with result count, clear and a `/` shortcut. A first, louder
  version (display-size tiles, charcoal search slab with suggestions) was
  rejected by the owner as too big; direction is "elegant first, simplicity
  that shines".
- **Area design preview** at `…/area/<slug>/vista-previa`, development only, so
  the owner can see context, research and evidence before real sources
  exist. Sample data is visibly marked and cannot ship (CONVENTIONS §15).
- Area section surfaces now alternate by rendered position.
- Gates: `check:content` 201 assertions; new filter-engine block in
  `check:catalog`; new preview block in `check:output`; all negative-controlled.
  QA 0 axe / 0 overflow / 0 sub-44px at 375, 768, 1440 on catalogue and area
  pages; preview is a real 404 in production. Initial JS: catalogue 189.8 KB
  gzip (was 186.8), area 193.5 KB (was 190.4).

## 8d. Card reveal and the homepage commerce layer

Owner request (2026-09-15, overnight, autonomous): make catalogue browsing
reveal more per product, and give the homepage "more ecommerce show" without
removing any section. Not a numbered phase.

**Product cards — the reveal.**

- Every standard and flagship card (catalogue, area pages, homepage rail and
  flagships, PDP related/materials) carries a panel that rises over the plate:
  on hover with a fine pointer (120 ms intent delay), on keyboard focus, and on
  touch through a 44 px "+" toggle on the plate's top-right corner (coarse
  pointers only; it is a sibling of the card link, never inside it). Clicks on
  the panel still open the product.
- Content, in priority order, all registry facts built on the server
  (`server/catalog#cardDetails`): an approved overview **summary** (none exist —
  the slot is live, and `publicCopy` refuses scientific or unapproved copy); the
  verbatim **composition** where the source printed one; the full
  **presentation ladder** with each pack's price (capped 5/4/3 rows depending
  on what sits above it); **pack size** and **price per vial** of the cheapest
  pack; **product type** and every public **area**.
- The panel is toned like its plate (`data-area` / `data-world`). The design
  preview (`…/area/metabolica/vista-previa`) now includes a marked sample
  summary so the description variant can be reviewed.

**Homepage commerce layer — trialled, then trimmed by the owner the same day.**
Four moments were added overnight (catalogue ticker, presentation matrix,
price spectrum, flagship shop). Owner review:

- **Ticker** — disliked; hidden. Component parked in `components/storefront`.
- **Presentation matrix** — liked, but belongs in the catalogue: it **replaced
  the register view** (`?vista=registro`) on the catalogue and every area page.
  Aligned by strength when the results hold ≤ 10 solid strengths (every single
  area does), sequential P-01…P-07 otherwise; non-solids in a second table.
  The old `CompoundRow` register list was deleted.
- **Price spectrum** — "cool but not that useful"; removed entirely (component,
  builder, copy, log-axis derivations and their checks).
- **Flagship shop** — not for the homepage; it now renders on the three
  flagship product pages, showing the OTHER two worlds (the page's own
  commerce panel already sells the product it is about). Copy moved to
  `pdp.shop`; the section is numbered with the rest of the PDP spine.
- The homepage is back to its original sections, numbered 01–05. The owner
  called out the research rail (03) and flagship cards (05), both now carrying
  the card reveal, as working well, and liked the dev-only area preview.

Figures go through `domain/storefront` (pure; `check:catalog` drives it with
fixtures and the real registries — negative-controlled). Nothing ranks by
popularity, discounts, estimates stock or states a use.

**Also:** the PDP presentation ladder now wraps on phones instead of scrolling
(axe `scrollable-region-focusable` at 375 px — pre-existing).

**Open:** phone behaviour of the card reveal (the "+" toggle) has not been
tested by the owner yet.

**Gates (after the owner review):** all `npm run check` gates pass; the new
register assertions were negative-controlled. Production QA: 0 axe WCAG 2.2
A/AA violations and no horizontal overflow on `/es` at 375/1440 and on the
register view unfiltered (375/1440), filtered to Metabolismo (1440) and on the
Neurología and Metabolismo area pages (375/1440), with the tables rendered.
Initial JS gzip: home 198.4 KB, catalogue 192.4, area 196.1, PDP 194.2;
three.js absent from every initial payload.

**Flagship shop on the PDPs:** 0 axe violations and no overflow on `/es/productos/reta`
at 375 and 1440 and on the GLOW and GHK-Cu pages at 1440; each page's tabs offer only
the other two worlds; a non-flagship page (Semaglutide) is unchanged. Flagship PDP
initial JS 196.1 KB gzip (was 194.2), three.js still absent.

**Not built, flagged:** the owner's "for research purposes only" line (§4) is
still not rendered anywhere a product is sold, including the parked shop counter.

## 8e. The homepage hub

Owner request (2026-09-15): one new major homepage section under the hero — a
gateway that makes a first visitor understand NEOGEN is more than a catalogue,
without being a grid of nav cards or a mega-menu. Nothing else removed.

- **`components/home/NeogenHub`** — five destinations (Catálogo, Áreas, Mundos,
  Investigación, Calidad) as a switchboard on the hero's own charcoal, with the
  hero's hairline register continued behind it. On a wide screen the five run
  across as a strip of switches with the preview panel beneath them at full
  width (owner feedback, same day — it was first built as a left column with
  the panel beside it); the active switch carries a 2px ink rule and its
  descriptor reads in the panel head. Each switch is the link; hovering or
  focusing one swaps the panel. Header carries the section
  numeral, the title and four counted figures (85 / 147 / 08 / 03).
- **Previews are real data**: four specimen plates (cheapest compound per area,
  in the dark register), the eight areas with counts in their own tones, the
  three world plates with entry prices, the Research Hub's live anchors
  (`#indice`, `#calidad`), and the evidence rule as three numbered columns.
- **A preview fills its frame by composition, not by inflation** (owner
  feedback, same day — the research and quality columns "look like a lot of
  empty space"). A short label cannot fill a 17rem-tall cell by growing: a
  53-character sentence would need display size to wrap five lines. So each
  column is anchored at both edges instead — the research doors are numbered at
  the head, named in the body and signed with an arrow at the foot, and the
  evidence rule hangs its sentence at the floor under an index-scale numeral,
  which is the only honest material available there (its three sentences are
  the whole of its content). Type rose with it over two passes, the owner
  asking for bigger each time: a door's name is ~38px and a rule's sentence
  ~27px at 1440. That is near the ceiling — the panel's body is a fixed 17rem
  and type large enough to overflow it brings back the height jump between
  destinations that §8e exists to prevent, so both sizes are clamped and were
  measured at 1024 (the breakpoint's first pixel) as well as at 1440. Presence
  past that ceiling comes from weight instead: doors and area names at 600 (a
  heading), rule sentences at 500 (the house's supporting weight), area counts
  at 500. Instrument Sans is loaded variable with only `wdth` pinned, so its
  weights are real rather than synthesised; Plex Mono is loaded at 400 and 500
  only, which is the ceiling for anything in the technical register. Area names
  keep `white-space: nowrap` with an ellipsis from the base rule, so the
  heavier setting was checked for truncation at 1440 and 1024, not eyeballed.
  A door's
  hover is a wash rising out of its floor with the arrow stepping forward; the
  underline would fight the wash, so it is dropped at this width.
- **Columns are padded symmetrically and their list pulled back out by that
  padding** (`margin-inline: calc(-1 * var(--space-md))`), so the first
  column's text lands on the panel's content edge and every column is indented
  identically inside its own cell. Padding only `li + li` — the obvious way to
  keep later columns off their separators — leaves the first flush and the rest
  indented, the same text at two different indents. The owner caught it in the
  research doors; the evidence rule had it too.
- **Phone is its own layout**, not the desktop collapsed: no hover exists, so
  each destination is a block with its preview already open, read top to
  bottom; counters become a 2×2 block; areas run full width.
- **Gated destinations**: `server/hub` returns `explorer: null` until a public
  document exists, and a new `check:output` assertion (negative-controlled)
  fails the build if any page links the documentation explorer while it 404s.
- **Each switch carries a drawn mark** (owner, 2026-09-16: "let's make the
  webpage not so minimalistic, add some icons/symbols that react to the hover
  as well"). `components/home/HubMark` — five inline SVGs in the geometric
  language the specimen plate and area board already use, since there is no
  icon system here and the Design Bible never mentions one. They rest at
  opacity 0.16 and go to FULL opacity with a 1.12 scale when the row is
  hovered, focused or active (owner, same day: "make them bigger, and react to
  the hover in a more dramatic way" — they were 2.25rem and 0.14→0.6 before):
  the same recessive-to-present behaviour the section's planned background
  imagery will use, so the two read as one system. Each mark draws the STRUCTURE of its
  destination — the presentation ladder, the eight area dots, three world
  rings, an index spine, and a document tied to one presentation — and each
  animates a part of itself on hover (rungs extend, dots come up in sequence,
  rings draw apart, entries extend, the document-to-presentation link draws).
- **The quality mark is deliberately not a seal, badge, shield or checkmark.**
  That section's own copy is "donde no existe un documento, no aparece un
  sello", and a tick there would manufacture exactly the certification signal
  the site refuses to imply. It draws the RELATIONSHIP instead: one document,
  one presentation, joined.
- **The mark is absolutely positioned, never a grid child.** `.rowLink` is a
  grid whose children are placed by column; a sixth child pushes the index out
  of its cell in every row. It sits in the empty bottom-right corner on the
  desktop strip and moves to the row's head on a phone, where the descriptor
  wraps across that corner and the action line is permanently visible.
  Verified by measuring TEXT ink (a Range), not element boxes: a `.rowName`
  box spans its whole column and reports a false overlap at every width.
- **Two bugs the owner caught in the enlarged marks, both fixed.**
  - _Áreas clipped._ The dots swell to 1.55 on hover and the STROKE scales with
    them, so a dot centred at 29 reached 32.95 against a 32-unit viewBox and
    was cut against the edge. The grid is now inset to cx 7/13.5/20/26.5,
    peaking at 30.45. The other four marks were checked the same way and clear
    it: catalog 29.35, worlds 31.75, research 30.55, quality 29.11.
  - _The research action collided with its mark._ "Ir a NEOGEN Research →" was
    182px of ink where every other label is 95–127px; with the row's padding it
    ended 198px in, and at 1280 the row is 240px wide. No mark above ~26px fits
    beside it, and no corner escapes it either — a 56px mark occupies half of a
    120px row whatever its anchor. The owner chose to shorten the label over
    wrapping it or shrinking the mark, so the action is now "NEOGEN Research"
    in both dictionaries (143px). **Measured clearance, rows lit: +33px at 1440,
    +2px at 1280.** That is clearance, not comfort — a longer action label on
    ANY row reopens this, so check the gap before lengthening one.
- **Two phone constraints that are easy to re-break.** The mark does NOT scale
  there: the scale is a pointer affordance, there is no pointer on touch, and
  the first row is active by default — so the growth applied anyway and pushed
  a full-opacity mark into the descriptor's first line. And `.rowDescriptor`
  is padded clear of the mark's COLUMN (6rem), not merely of its current
  height; padding sized to the mark's width alone still leaves a band where a
  wrapped line runs underneath it. Measured clearance after the fix: 10–32px
  between the descriptor's ink and the mark's left edge, active row included.
- Homepage sections renumbered 01–06; the hub is 01.

**Gates:** all `npm run check` gates pass. Production QA: 0 axe WCAG 2.2 A/AA
violations, no horizontal overflow, no sub-44 px targets on `/es` at 375, 768
and 1440 and `/en` at 1440; the preview panel follows keyboard focus through
all five rows. Homepage initial JS 192.2 KB gzip (198.4 before this pass — the
price spectrum's removal outweighs the hub), catalogue 193.8; three.js still
absent from every initial payload.

**A cascade trap worth remembering:** the wide-screen rules were first written
above the base rules they modify. A media query does not raise specificity, so
the base `.rowLink` won and every option name broke one letter per line. The
`min-width: 64rem` blocks now sit at the end of the stylesheet (CONVENTIONS
§16).

**One bug found and fixed in QA:** the preview panel was `aria-hidden` with
focusable links inside it (axe `aria-hidden-focus`). The panel is the wide
screen's real preview, so the fix was to remove the attribute — the phone's
inline copies are `display: none` at that width, so nothing is announced twice.

## 8f. The RETA vial became a turntable

Owner request (2026-09-16), about the homepage RETA section: "my idea has
always been for the vial to be small and rotating in the middle, with it being
FULLY responsive to the mouse — if the mouse hovers on the left and goes to the
right, the bottle spins a full circle." Reference: the framed, contained vial
in `references/neogen-home-v1.png`.

- **The four-state camera move is gone.** `choreography.ts`'s `FULL` and
  `COMPACT` tracks used to travel: a reveal, a hard crop into the shoulder and
  neck, a reframe, a resolve. Both are now a single held pose repeated across
  every stop — centred, `scale 0.66` (desktop) / `0.52` (compact), the ~-15°
  diagonal preserved. **The two are mutually exclusive:** an object that
  travels and crops cannot also be one the cursor turns, because scroll and
  pointer end up fighting for the same axis.
- **The cursor drives an accumulated turn**, not an angle. `PointerState` gained
  `turn`, summed from horizontal travel in `RetaStage` at 2π per stage width;
  `VialModel`'s new `sequence` branch damps it in (`TURN_SETTLE 6`) on top of
  the passive spin. Accumulating rather than mapping position is what lets the
  vial KEEP the angle it reached — an absolute mapping unwinds the object
  backwards the moment the cursor leaves, which is not what was asked for.
- **Listeners sit on the pinned viewport, not the track** (the track is three
  viewports tall, so most of it is nowhere near the object), and are gated on
  `useFinePointer` and `!reducedMotion`. Touch keeps the passive turn only.
- **The backdrop's light pool was re-centred** (`GLOW_CENTRE`), since it existed
  to sit behind a subject that used to travel. Only the `full` scope reads it,
  and only this sequence uses that scope, so the hero and PDP are untouched.
- Scroll still drives the copy beats and the rim's breathing. Nothing was
  removed from the copy.

**Measured, not assumed** (1440×900, dev): one traverse of the stage = **0.998
turns**; passive spin **0.0852 rad/s** against the 0.085 constant; **0.009 rad**
residual two seconds after the cursor leaves, i.e. the angle is kept and does
not unwind; vial occupies **38.6% of canvas height / 21.5% of width**, centred
at **50.2% × 49.6%**. Regression: the hero holds its own track (68.9% height,
centred 68.2%) and the PDP presenter still answers a full-stage sweep with
**0.138 rad** — its ~8° cap — versus the sequence's 6.27.

**Then the PDP was brought to parity** (owner, same day): "I really like the
responsiveness of the reta showcase in the home page now, make it so the
/productos/reta one behaves the same way." `ProductStage` now accumulates
`turn` exactly as `RetaStage` does, and the presenter branch damps it in where
the ±8° absolute yaw used to be — `POINTER_YAW` is deleted. Pitch and parallax
stay at vitrine amplitude and still release on exit: they are depth cues on
other axes and never compete with the turn. **The 0.138 rad figure above is
therefore historical**, kept because it is the measurement that proved the
stages were independent before they were deliberately joined.

**Verification note.** R3F keeps its store in React context, so the scene
cannot be read from outside the Canvas. These numbers came from a temporary
dev-only handle that published the R3F state on `window`; **it was removed
before committing.** Re-add it the same way if this ever needs measuring again
— screenshots cannot show rotation over time.

## 8g. Area information — built, rejected, removed

Owner request (2026-09-16): "add some info about each category… make the
investigation yourself", with a competitor page as the example of the info
(purity %, published-COA counts, mechanism lines incl. weight loss).

- **What cannot be written, and was not:** purity figures and COA counts are
  fabricated evidence, not a sourcing gap. Mechanism/pathway claims about
  regulated products are exactly what `content/areas` gates — `AreaOverview`
  themes and pathways are `SourcedStatement`s needing approved reference ids.
  `AREA_OVERVIEWS` stays `{}` and the `context` section stays absent until real
  sources exist. The owner agreed ("skip the pharmacology").
- **What was built instead** (`c22cea3`): a "What this area holds" section
  above the entry compounds — six registry-counted figures (compounds,
  presentations, dosing forms, flagships, shared, sellable) with fixtures and
  a negative control in `check:catalog`.
- **The owner disliked it on sight and it was reverted** ("I don't like this,
  remove it"). The revert is a separate commit, so the implementation is
  recoverable from `c22cea3` if a different presentation is ever wanted.

**Takeaway for next time:** a register of counted figures is not what the owner
means by "info about each category" — the reference shows editorial,
explanatory content. That content needs approved sources first; propose the
sourcing route rather than a figures substitute.

## 8h. NEOGEN Atlas — the personal advisor

Owner request (2026-09-16): NEOGEN's version of EXOMA's "Asesor-IA". First
version committed at `d1300b1`. Second pass the same day, on owner feedback:
a personal, consumer-facing questionnaire and result, with the recommendation
policy isolated from the rest of the system (uncommitted at time of writing).

**Routes.** `/[locale]/atlas`, `POST /api/atlas`. Linked from the primary nav,
the footer, the sitemap and a band in the homepage hub.

**Architecture.**

    questionnaire config → answers → profileFromAnswers (by ROLE) →
    applyAtlasPolicy → selection signals, constraints, narrative signals,
    presentation signals → retrieval → (model | deterministic plan) →
    validation against the constraints → AtlasResultView → UI

- The questionnaire itself is CONTENT, not code — see §8i.
- `domain/atlas/policy.ts` — THE ONLY PLACE that decides what an answer may
  influence (`ATLAS_POLICY`: selection / ranking / explanation / presentation),
  keyed by ROLE rather than by question, and turns answers into weights, sizes
  and rules. `check:atlas` fails if
  retrieval, plan, composer, validator, prompt, assembly or the result UI read
  the profile, or if the UI imports a recommendation module.
- `retrieval.ts` reads selection signals; `plan.ts` is the no-model plan and
  the budget-feasibility rule; `validate.ts` enforces the constraints (start
  count, start set inside the cap when feasible, named products present, topics
  covered, supplies only in "more") plus the content screens; `compose.ts`
  writes the fallback from narrative signals.
- Result: personal header (name, returning customer), "what we understood
  about you", Start here / Also for you / Supplies with the suggested
  presentation and add-to-bag (behind `bagEnabled()`), budget meters, map and
  topics (open by default for "detailed"), next steps, tips, documentation, and
  a ledger showing every answer and what Atlas did with it.

**The boundary (policy.ts).** Health, body, medication and dosing are not
asked. The free note invites goals in the visitor's words; if it carries
health detail it is discarded whole before retrieval or any model call, the
ledger says so, and every other answer keeps its full influence (asserted in
`check:atlas`). The name is presentation-only and never sent to the model. No
answer selects a product by what it does to a body; selection uses registry
facts only (areas, overlap, signature line, documentation, presentations,
prices, availability). The model cannot state effects, suitability to a
person, figures or dosing; the validator refuses them.

**Environment.** `ANTHROPIC_API_KEY` enables generation; optional
`NEOGEN_ADVISOR_MODEL` (default `claude-opus-5`) and `NEOGEN_ADVISOR_EFFORT`
(default `medium`). No key: labelled development composition in development,
labelled catalogue selection in production.

**Cost.** ≈2–2.5k input tokens (≈1.1k cacheable system) and ≈1.5–3.5k output
including thinking — roughly US$0.06–0.10 per selection at Opus 5 list price; a
correction retry can double it. Rate limit 8 / 10 min per IP, in memory.

**Not verified:** a live generation — no key exists locally. The adapter is
proven offline only. Availability data is empty (`AVAILABILITY = {}`), so the
timing answer has no effect on ranking until the owner records stock.

## 8i. Sourced compound profiles, research functions, and the questionnaire system

Three connected pieces, 2026-09-16/17, all uncommitted-then-committed together.

### Sourced compound profiles — awaiting owner review

The owner asked for specific, researcher-facing descriptions of what each
compound does. Written for RETA (retatrutide), GHK-Cu, BPC-157, TB-500 and the
GLOW blend, with **10 references** whose metadata and every quoted figure were
read from the source's abstract via Europe PMC (NEJM, Lancet, Cell Metabolism,
a 2025 systematic review, a 2026 rat tendon study, and reviews for GHK and
thymosin β4).

- Content: `src/content/overview/registry.ts`, `src/content/references/registry.ts`.
- **Nothing renders yet.** Both registries are gated by one switch:
  `BATCH_1_FLAGSHIP_PROFILES` in `src/content/review.ts`, set to
  `"owner-review"`. Flipping it to `"approved"` publishes the batch — the PDP
  overview section, the citation rails, the Research Hub index, the Atlas
  result cards and the research-function question all light up together.
  **That approval is the owner's, not Claude's** (a permission prompt blocked
  even a temporary local flip, correctly).
- Statements report mechanism, model (cell / animal / human trial), published
  figures, reported adverse events AND the evidence limits the sources state
  (e.g. a 2026 review finding musculoskeletal claims unsubstantiated in
  humans). No dosing; `check:content` enforces the vocabulary.

### The research-function axis

`src/content/functions.ts` is a vocabulary of nine research functions
(receptors, pathways, tissue processes). A product is tagged with one only from
inside its own overview, pointing at a sourced statement: `publicFunctions()`
returns a tag **only while that statement is public**, so a function can never
appear before its source. Atlas offers the function question only when at
least one compound carries an approved tag, and a chosen function retrieves its
compounds regardless of the visitor's chosen areas.

**Boundary, raised three times and held:** the owner asked for goal-shaped
options ("losing weight", "gaining muscle", "less appetite", "better sleep") on
the grounds that visitors do not know what to research. Declined each time —
matching a person's desired outcome to an unapproved compound is individual
drug selection. What was built instead names what the literature studied.
`check:content` fails on personal-outcome wording anywhere in the questionnaire
content. See also the `atlas-no-health-intake` memory.

### The questionnaire is data now (owner request)

Owner brief (2026-09-17): build the questionnaire SYSTEM, keep the questionnaire
CONTENT separate and editable by the owner, without touching Atlas components.

- **Edit questions here:** `src/content/atlas/questionnaire.ts`. Full guide:
  **`docs/ATLAS_QUESTIONNAIRE.md`**.
- **System:** `src/domain/atlas/questionnaire/` — `types.ts` (schema),
  `view.ts` (resolved, localised, registries read), `index.ts` (engine: view
  building, conditional visibility, validation, answers → roles by
  `ROLE_DEFAULTS`). `src/components/atlas/QuestionField.tsx` renders one
  question per kind; `AtlasExperience.tsx` renders groups as steps and knows no
  question.
- **Kinds:** single-select, multi-select (cards / pills / ranked tiles /
  registry search), toggle, number, range, short text, long text, with
  conditional questions and conditional groups, required/optional, and
  per-question `role`, `recap` and `shortLabel`.
- **Ids vs labels:** answers are `{ questionId: value }` with option ids;
  labels are bilingual content. Rewriting a label is free; changing an id is a
  data change and `version` should be bumped (it keys the session draft).
- **Policy is now keyed by ROLE, not by question** (`ATLAS_POLICY`), so the
  questionnaire can change shape without touching the advisor. `profileFromAnswers`
  maps answers by role; a role no question fills falls back to a documented
  default. The budget role reads an option's numeric `value` OR a number
  answer, so tiers can become a slider with no code change.
- **Result UI is structured-data-driven:** `recap` and `ledger` entries carry
  their own label, answer, uses and withholding, so a new question appears in
  both with no component change.
- **The dictionaries no longer hold questions** — only chrome (`atlas.field`,
  controls, progress, generating, error, result). The homepage Atlas band reads
  its step names from the questionnaire's groups.
- **Verified:** all gates pass; both locales; 375px and 1280px with 0 axe A/AA
  violations, no overflow and no undersized targets on all four steps and the
  result; the API rejects unknown questions, unknown options, over-limit text,
  too many selections and answers to hidden questions (400); a health note is
  still discarded whole with the ledger saying so. Negative control: a
  duplicate role plus a forward-referencing condition fails `check:atlas`.
- **Not verified:** a live model generation (no key locally), and the `number`
  and `range` kinds are proven by fixtures rather than by a shipped question.

## 8j. Sourced profiles across the catalogue (batches 1-5)

The owner asked for compound profiles area by area. Five batches, each drafted
the same way — every reference's metadata and every quoted figure read from the
source's own abstract via Europe PMC — and each gated by one switch in
`src/content/review.ts`:

| Batch | Scope                                                            | Status           |
| ----- | ---------------------------------------------------------------- | ---------------- |
| 1     | RETA, GHK-Cu, BPC-157, TB-500, GLOW                              | approved         |
| 2     | tirzepatide, semaglutide                                         | approved         |
| 3     | the rest of the metabolic line (10 compounds)                    | approved         |
| 4     | the recovery area (9 compounds)                                  | approved         |
| 5     | growth, hormonal, longevity, neuro, skin, unfiled (36 compounds) | approved         |
| 6     | the recordless audit (10 compounds, §8ae)                        | **owner-review** |

**72 of 85 products** have a profile written — 62 approved and rendering, 10
drafted in batch 6 and waiting for the owner; **101 references** in the
registry (27 of them batch 6's); **35 research functions**, each one grouped.

**What has no profile, and why** — re-investigated product by product in
§8ae (2026-09-26). No qualifying evidence was established in that audit's
searches; a search that finds nothing is not proof that nothing exists:

- **No primary study of the molecule on its own found**: SNAP-8 (the clinical
  studies found test multi-ingredient formulations).
- **No study found, or no identity to search for**: Adamax (both — the
  searches returned no study of it; Semax evidence is not Adamax evidence);
  Crystagen (one Russian-language abstract, and no source found for its
  sequence).
- **Blends with no study of the formulation found**: Lipo-C (both), Lemon
  Bottle; and with no declared composition at all, so no identity to search
  for: Relaxation PM, SUPER Human Blend, Healthy Hair Skin Nails Blend.
- **Supplies, not compounds**: the three waters.

The earlier list also held HMG, Follistatin 344, Gonadorelin, DSIP, PE 22-28
and five other bioregulator peptides (the tripeptides Pinealon, Vesugen and
Cartalax, the tetrapeptides Cortagen and Cardiogen). Literature was found
for them under the product name or its sequence, and batch 6 drafts their
profiles.

**House style for a profile.** Mechanism, then what the source found, then the
model it came from, then the limits the source itself states. Four of the
metabolic compounds and most of the neuro line are preclinical only and each
says so in a technical note. Unflattering findings stay in: ETASS's confidence
interval crosses 1; adipotide's monkey study reports reversible kidney tubule
changes; AHK-Cu's apoptosis result missed significance; Melanotan II's only
source is a case report of an adverse finding.

**The vocabulary guard gained a second mode** while writing batch 4: stems that
match inside a word (so "inyec" catches inyectar and inyección) and words that
match only whole (so sarcoidosis, ciclosporina and "al día siguiente" pass).
`check:content` proves both directions. It still refuses real dosing language,
and three batch-5 sentences were reworded rather than the guard loosened —
"frecuencia de pulsos" became "número de pulsos por hora", "ciclo día-noche"
became "ritmo día-noche".

**The reference index has its own route.** Approving batches 4 and 5 put all
74 records on the Research Hub and made it 24,000px tall on desktop, 43,500px
on a phone. The hub now shows the six most recent and links
`/investigacion/referencias`, which lists every source grouped by year with the
compounds that cite it — the derivation read from the other end. The route is
gated the same way the documentation explorer is: `generateStaticParams` emits
it only while a public reference is cited, so with an empty registry it is a
real 404 and nothing links it. `check:output` asserts both directions.

**The Atlas function question is grouped** (metabolism, tissue and repair,
nervous and endocrine, immunity, cell biology) because 35 flat checkboxes had
stopped being readable. Content declares the groups; the renderer partitions on
them in arrival order.

## 8k. Atlas understands the owner's questionnaire (v4)

**Architecture superseded by §8l** (complete profile + policy projections).
The classification and transmission outcomes below still hold.

**The owner rewrote the questionnaire** (`src/content/atlas/questionnaire.ts`,
version 4, from their Questionnaire.docx) and asked that it be treated as
owner-authored: **do not rewrite, sanitize, rename or remove its questions or
answers.** It now asks a goal and a goal-specific follow-up, body data, peptide
experience, route/duration/injection tolerance, health conditions and
medications, lifestyle, and free-text frustrations, 90-day goal and injuries.
The owner asked for the policy boundary to be kept for inputs Atlas will not
use, with those inputs represented and marked, not removed.

**What was built.**

- `src/domain/atlas/fields.ts` — the one file that names question ids. Binds
  each question to a profile field, gives each field its permitted uses
  (discovery / research-context / personalization / filtering / recap /
  presentation) or its withholding reason, and translates option ids
  (`GOAL_AREAS`, `EXPERIENCE_LEVELS`). Per-question `role` is gone from the
  schema; the owner's file never needs one.
- `src/domain/atlas/profile.ts` — answers → `AtlasProfile` in the pipeline's
  own terms. Withheld fields appear by name and reason with **no value slot**.
  Defaults are marked `default`, and neither the prompt nor the composer
  describes a default as the visitor's choice.
- **Withheld means never sent.** The browser posts only transmittable answers,
  the route strips again and validates `transmittedView`; the ledger and recap
  are built in the browser, which is the only place the withheld answers are.
- Result products carry `source`, structured `reasons`, `evidence` (approved
  statement ids resolved to text and references from `content/overview`) and
  a deterministic `relevance`. `policyPins()` is the seam for a future policy
  that names specific products; pins travel through retrieval, the prompt, the
  validator (`missing_pinned`) and the card. The model may cite a product's own
  statement ids (`unknown_evidence` otherwise) and writes no fact.

**The classification, and why.**

| Used                 | As                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `goal`               | its catalogue area (the menu's own section); the model gets the area id, never the goal's words. `daily-wellbeing` has no single area → whole catalogue |
| `peptide-experience` | catalogue complexity: how many to start with, single compounds first                                                                                    |
| `additional-notes`   | model context, after the health screen                                                                                                                  |

Everything else is withheld: the goal follow-ups (personal outcome — recap
only), body data, route/duration/injection tolerance (administration), health
conditions/medications/injuries (health), lifestyle, frustrations/90-day
goal/main priority (personal outcome), previous compounds (use history). The
line is the one `atlas-no-health-intake` recorded: Atlas does not select a
compound from a person's health, body or a specific personal outcome. Mapping
the goal to its catalogue section is the same granularity the old topic
question had.

**The two questionnaire checks changed meaning, not strength.** `check:content`
used to fail if the questionnaire ASKED about outcomes or used dosing words;
the owner now asks, so it fails if such a question is BOUND to a decision field
(the goal is allowed only as a translated option id). `check:atlas` sweeps
every withheld question through every option and canary text and proves the
policy, retrieval, plan and the model's exact prompt do not change. Three
deliberate mutations (a health field made a discovery input, a follow-up leaked
into the profile, the browser sending everything) each failed the gates.

**Left for the owner.**

- The owner's file has a TODO for a derived BMI display; not built (it is a
  body-data computation, and the schema has no derived kind).
- `goal` has no `shortLabel`, so its recap chip reads the full question.
- The owner's file is not Prettier-formatted; left exactly as authored.
  `format:check` is not part of `npm run check`.
- Privacy/regulatory item 8a in §6.

## 8l. Atlas layers: complete profile, privacy, policy, engine

**Owner correction to §8k.** The USE/HOLD reading was not the intended final
architecture. Atlas is a configurable questionnaire and advisor platform:
`AtlasProfile` must represent the COMPLETE answered questionnaire, typed,
including fields the current advisor does not use; policy decides what a
particular advisor receives. The current restricted behaviour stays, as one
policy implementation. No new medical rule, no production AI provider.

**The layers.**

1. Collection — `content/atlas/questionnaire.ts` (owner; untouched).
2. Representation — `domain/atlas/fields.ts` declares every field's kind,
   category and **sensitivity** (standard / personal / sensitive), with no
   permission in it; `profile.ts` builds `AtlasProfile` with an entry per field
   (`answer` / `unanswered` / `not-asked` / `not-received`) and keeps answers to
   unbound questions in `unbound`.
3. Transmission — `domain/atlas/privacy.ts`, per field: device-only, or sent
   with a written basis. Unchanged in effect: only `goal`, `experience` and the
   note leave the browser. The server builds the same profile type with
   device-only fields marked `not-received`.
   4–7. Permissions — `policy.ts` defines `AtlasAdvisorPolicy` and five
   independent permissions (candidate-selection, retrieval, ai-context, recap,
   presentation). `applyAtlasPolicy` hands a policy one projection per
   permission, never the profile, and refuses an AI context with an ungranted
   field. `policies/restricted.ts` is today's advisor; `ACTIVE_ATLAS_POLICY`
   in `policies/index.ts` selects it.
4. Engine — `engine.ts` defines `AtlasAdvisorEngine`; the composer and the
   model (`server/atlas/engines/model.ts`) implement it. Input: the AI-context
   projection (with category and sensitivity per field), the policy's signals,
   constraints, and specific candidate product ids with approved facts and
   evidence ids.

**Behaviour change, deliberate:** under the restricted policy the goal now
selects candidates but is no longer in the model's context (previously the
model got the derived area id labelled as the visitor's answer); the model is
told the selection's catalogue areas as a fact about the candidates. Retrieval
results are identical to §8k in every test profile. The result records the
policy (with its permission table) and the engine; the browser's ledger
describes that recorded policy. The discarded-note notice no longer claims
"all your other answers were used".

**To add a policy later:** a new object in `policies/`, one line in
`ACTIVE_ATLAS_POLICY`. If it needs a device-only (sensitive) field on the
server, `privacy.ts` changes too, with a basis — `check:atlas` flags the gap
(`unreachableGrants`) until it does, and §6 item 8a applies. The
questionnaire, profile, retrieval, engines and result UI do not change.

**Checks:** `check:atlas` proves the complete profile (every answer typed,
sensitive included), projection purity, the leak sweep from the COMPLETE device
profile (so it tests the policy alone), separate selection/AI-context grants,
and two fixture policies (a wider context grant; a policy that smuggles a
field, refused). Three mutations (granting conditions to the model, a
projection that ignores permissions, transmitting conditions) each fail it.

## 8m. V1 scope: what is frozen and deferred to V2

**Owner decision, 2026-09-17.** Atlas is deferred to V2. Freeze it in its
current state (`d4b7028`) and take it off the V1 critical path. Do not delete
or redesign it.

**Frozen for V2 — keep the code, do not extend it:**

- **NEOGEN Atlas**, whole: questionnaire v4 (owner content), profile / privacy /
  policy / engine layers, `/atlas`, `/api/atlas`, `check:atlas`, and the
  advisor adapter (no production AI provider connected). Open items that travel
  with it: §6 item 8a (sensitive-data consent, public administration wording),
  the sexual-health → Hormonal mapping, the owner's BMI TODO.
- **Advanced Living Laboratory work beyond what ships today**: 3D models for
  GLOW and GHK-Cu, macro visuals, new scroll-driven storytelling, new
  Experience-mode moments. The existing RETA 3D vial, the world moments and the
  flagship pages ship as they are.

**Done (2026-09-18):** `src/config/features.ts` holds `atlas: false`. With it
off, Atlas has no header link, no footer link and no sitemap entry, and its
page is `noindex`; the homepage hub card was already removed in §8n. `/atlas`
still renders for anyone who types the URL, so the frozen work can be
reviewed, and `check:atlas` keeps proving it. Re-enabling it is that one
line.

## 8n. V1 commerce and art-direction pass

**Owner direction (2026-09-18):** "The UI stays quiet. The products get loud."
Keep the Design Bible identity (black/cream, zero radius, Instrument Sans /
IBM Plex Mono, Quiet/Experience, the three worlds), but make NEOGEN
unmistakably a premium store: products as physical objects, visible price and
presentation, abundant catalogue, flagship colour as interruptions,
Experience moments resolving into commerce, science supporting rather than
dominating, and mobile designed for shopping. EXOMA is a functional benchmark
only. The Bible now has a **Commerce Principles** section; follow it.

**What changed**

- **The product object** (`components/ui/SpecimenPlate`) replaces the
  specimen diagram everywhere: cards, product pages, bag lines, area entries
  and the 3D fallbacks.
  - It is the NEOGEN vial drawn from `reta.glb`'s proportions on a studio
    sweep, with the packaging identity on the label (mark, registry name,
    presentation range).
  - Contents come from the data: powder for mg/IU, liquid for ml.
  - The area colour appears as the label stripe.
  - Flagships get dark world stages: RETA blue, a GLOW amber bloom, a GHK-Cu
    copper cap and collar.
  - It is vector art direction, not photography. A registered photo still
    replaces it.
  - `VialSilhouette` was deleted.
- **Cards** are full-bleed with a larger name and price. On phones they
  compact themselves by container query.
- **Homepage** order:
  1. Hero
  2. Flagships (a swipe row on phones)
  3. Catalogue shelf (count, shop by area, entry product per area)
  4. RETA → commerce
  5. Areas
  6. GLOW → commerce
  7. Evidence band (counted)
  8. GHK-Cu → commerce

  Removed from the homepage: the hub (including its Atlas card), "Evolución
  creativa", and the four-row documentation wall. The components remain.

- **Experience moments** end in `MomentCommerce`: name, range, price and one
  paper-on-dark action. GLOW and GHK-Cu show their own vials where "Medio /
  Muestra pendiente" used to be.
- **RETA scene fix:** the overlay rows are now `minmax(0,1fr)`. With plain
  `1fr` rows the overlay grew to 974px in a 900px pin.
- **Product page**
  - Order: product → specs → profile → research → documentation → related.
  - Documentation with no public document is one statement, not the chain.
  - The buy box shows the pack ("5 mg × 10 viales"), and the bag line
    carries it.
  - The "Medio de producto" captions are gone.
  - Flagship pages pass their own world and name to the fallback. GLOW had
    been showing a RETA label.
  - On mobile: a square plate, and a sticky buy dock once the buy box
    scrolls away (only while the bag is enabled).
- **Catalogue on mobile:** a two-up grid, and a one-line toolbar (the
  register view toggle is desktop only).

**Measured.** axe WCAG A/AA: 0 violations, and horizontal overflow: 0, on 10
routes × 375/1440, ES and EN. Heights: mobile catalogue 55,900 → 20,900px;
homepage 12,600 → 10,900px on desktop and 16,000 → 11,400px on mobile; RETA
product page 15,800 → 9,800px on desktop.

**Deliberately not done here:** Atlas nav/footer links (V2 flag, §8m) and all
P0 backend (payments, persistence, shipping, policies). The research-use line
is still unrendered pending approval. Real photography remains the owner's
item; drop files per `public/images/README.md` and they win automatically.

## 8o. PDP record pass (from `references/neogen-pdp-v1-desktop.png`)

The owner pointed at the reference's lower half: everything below the buy
box. What was taken, and what was deliberately not:

- **Record rhythm.** Below the buy box, the page reads as one document.
  `Section rhythm="record"` uses the new `--section-pad-record` token, and
  `SectionHeader scale="record"` gives a 3xl title and a closer gap. The spine
  stays: rule, index, condensed caps.
- **Alternating grounds.** The page alternates stone and paper by rendered
  position (`ground()` in the PDP), so every section boundary is visible with
  no rule or box. `SpecTable` gets its own paper ground so the stripe reads on
  stone.
- **Research folded into the profile.** With a sourced profile (most
  products), the citation rail and the "continue by area" routes sit inside
  it, and the hub link becomes its header action. The standalone research
  section now renders only for products without a profile. It had been one
  area link under a display heading.
- **Documentation at full measure.** The empty quality plate spans the
  section, with the statement beside its explanation.
- **Related before materials; no stagger.** The cards sit in one even row. On
  a phone both shelves are swiped rows, the homepage flagship pattern with
  `scroll-px` so snapping keeps the gutter; the homepage row got the same fix.

**Not taken.** The reference's placeholder document cards (a COA, lot report
and storage protocol with dummy filenames), and its stock research imagery.
Both would present documents and imagery that do not exist.

**Measured.** Mobile BPC-157: about 10,300 → 7,300px.

## 8p. V1 audit ledger (audit of 2026-09-17, status as of 2026-09-18)

This is the audit reported in conversation after Atlas was deferred. It walks
the full customer path on desktop and phone in the production build, in ES
and EN. Headline: **V1 cannot take a paid order yet.** Every blocker is a
missing business decision or an unbuilt backend piece, not the storefront.
File paths are where each fix lands.

### P0: required for a working V1 (mostly owner decisions)

| #   | Finding                                                                                                                                                                                                                     | Smallest fix                                                                                                                                                                                       | Status                                                                                                                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1   | No way to get paid. The only provider is `none`, so checkout ends with "no se realizó ningún cargo" (`src/payments/index.ts`, `checkout/pago`).                                                                             | Manual SPEI transfer, using the payment-instructions display that already exists. The order waits in "awaiting payment" until the owner confirms. Needs the owner's OK plus CLABE and beneficiary. | Open, needs a decision                                                                                                         |
| 2   | Orders are in memory and lost on restart. Emails are queued and never sent, although the customer is promised a receipt (`server/persistence.ts`, `server/notifications.ts`).                                               | Approve Neon (`PERSISTENCE_RECOMMENDATION.md`) and an email provider, then plug them into the existing slots. The owner's inbox is the V1 back office.                                             | Open, needs a decision                                                                                                         |
| 3   | Orders under MX$10,000 outside Guadalajara and Durango stop at delivery with "no hay tarifa de envío definida", after the customer has typed their address (`siteConfig.tbd.shippingRates`, `domain/checkout/delivery.ts`). | The owner sets a national rate and a priority-city rate: a config value plus a small change to the delivery step.                                                                                  | Open, needs a decision                                                                                                         |
| 4   | No terms, privacy notice or returns policy. All 7 policies are drafts that 404, and checkout collects personal data with no notice (`content/policies.ts`).                                                                 | Counsel's text, then set each policy to approved. The routes and the acceptance step switch on automatically.                                                                                      | Open, needs counsel                                                                                                            |
| 5   | The research-use line appears nowhere (owner rule Q32). It is tied to the unapproved `research-use` policy.                                                                                                                 | Approve the wording, then render it in the buy box, bag and footer.                                                                                                                                | Open, needs a decision                                                                                                         |
| 6   | Tax copy contradicts itself: the bag says "IVA incluido", checkout says it will be included once confirmed. Prices are still provisional.                                                                                   | Final prices including IVA, then one line everywhere.                                                                                                                                              | Open, needs a decision                                                                                                         |
| 7   | Cold chain undecided, and the delivery step says so publicly.                                                                                                                                                               | The owner decides; remove the line either way.                                                                                                                                                     | Open, needs a decision                                                                                                         |
| 8   | Classification review still open. PDPs show human trial results next to Add to bag: sourced, but on a shop it reads as efficacy marketing.                                                                                  | No code change. The reviewer must see it.                                                                                                                                                          | Open, regulatory                                                                                                               |
| 9   | Atlas was public.                                                                                                                                                                                                           | V1 flag, `src/config/features.ts`.                                                                                                                                                                 | **Done** `87b0b5d`. `/atlas` still renders (noindex) for review. The audit had proposed a real 404; the owner chose hide-only. |
| 10  | Production config: the commerce switch, site URL and domain are build-time.                                                                                                                                                 | A deploy checklist.                                                                                                                                                                                | Open                                                                                                                           |

### P1: code-only improvements

| #   | Finding                                                                                                                                                                              | Status                                                                                                                                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Placeholder or internal wording on public pages.                                                                                                                                     | **Mostly done** (§8n): the moment media labels and product-image captions are gone. Remaining: the checkout lede "Cada importe se calcula en el servidor…" (`es.ts` ~l.1218) and the colonia explanation. The `home.evolution` ("Evolución creativa") dictionary entry is no longer rendered and could be deleted. |
| 2   | The price did not say it was for 10 vials.                                                                                                                                           | **Done** (§8n): the pack shows in the buy box and on bag lines.                                                                                                                                                                                                                                                    |
| 3   | The quality block was a wall of absence.                                                                                                                                             | **Done** (§8n, §8o): one full-width statement, after the specification and profile.                                                                                                                                                                                                                                |
| 4   | Add to bag leads nowhere: the button flashes "Añadido" and resets.                                                                                                                   | Open. Needs an inline confirmation with a "Ver bag" link.                                                                                                                                                                                                                                                          |
| 5   | Mobile PDP: the empty image filled the first screen, and there was no sticky buy bar.                                                                                                | **Done** (§8n): a 1:1 plate and the mobile buy dock (only while the bag is enabled).                                                                                                                                                                                                                               |
| 6   | Mobile catalogue was 55,900px tall.                                                                                                                                                  | **Done** (§8n): a two-up grid and a one-line toolbar, now 20,900px.                                                                                                                                                                                                                                                |
| 7   | The bag has no cross-sell at the "Faltan $X para envío gratis" moment.                                                                                                               | Open. Reuse the materials/related row.                                                                                                                                                                                                                                                                             |
| 8   | Unknown product URLs show Next's unstyled 404. Still true: seen on `/es/productos/bpc-157` on 2026-09-18. `[locale]/not-found.tsx` exists, but there is no root `app/not-found.tsx`. | Open                                                                                                                                                                                                                                                                                                               |
| 9   | Opening checkout directly says the bag is empty while it has items.                                                                                                                  | Open                                                                                                                                                                                                                                                                                                               |
| 10  | The homepage was 12,600px and previewed the catalogue four times.                                                                                                                    | **Done** (§8n): hub, editorial and chain removed, now about 10,900px.                                                                                                                                                                                                                                              |
| 11  | Trust basics are thin: phone only, no About page, no legal links.                                                                                                                    | Open. Needs owner content (the Nosotros/Contacto route is reserved).                                                                                                                                                                                                                                               |

### P2: polish (all open)

- "Bag" in the Spanish UI. This is the owner's call; the reference nav uses it.
- The card label slot mixes world names with product classes: GHK-Cu shows
  "MATERIAL" beside the "MATERIALES" area.
- Catalogue filters overlap: Clasificación, Tipo and Formato. "Viales por
  empaque" splits the catalogue 84 to 1.
- The chosen presentation is not in the URL.
- A `metadataBase` warning in the server log, and a 404 on `favicon.ico`.
- No product structured data.
- The Research hub is about 12,700px long.
- The mobile header takes about 140px.
- Three unlabelled blends (§6 item 13).

### Recommended sequence (owner has not approved)

1. **Owner decisions, in parallel:** payment method and bank details,
   shipping rates under MX$10,000, final prices and IVA, cold chain, counsel's
   policies and the research-use line, Neon and an email provider, the
   domain, and starting the classification review.
2. **Truth pass** (code only): the remaining P1-1 copy and P1-8's branded
   root 404.
3. **Commercial UX** (code only): P1-4, P1-7, P1-9.
4. **Order infrastructure, as decisions land:** durable orders, email, rates,
   SPEI, and policies with the research-use line.
5. **Launch:** production env and domain, commerce on, then a full
   walk-through in both languages on desktop and mobile, and all gates.

## 8q. The /productos storefront (V1 creative reference)

**Owner direction (2026-09-18):** redesign `/productos` first, as the visual
and commercial reference for the rest of V1, from an owner-supplied catalogue
concept used as art direction (not reproduced). Homepage, Atlas, payments and
backend were explicitly out of scope. **Awaiting the owner's visual review;
nothing here is to be propagated to other pages until approved.**

**Composition**

1. **Masthead** (charcoal, the hero/hub token remap): the store's counted
   facts (products, presentations, areas), the one search field, and the three
   signature products on their world grounds with range and entry price.
2. **Compra por área**: eight tiles, each shown by the area's entry product
   (its cheapest priced one) on the area's studio tone, with count and "from"
   price. One row at ≥80rem, four at ≥48rem, a swipe shelf on phones.
3. **Todo el catálogo**: the existing `CatalogBrowser` (facets, sort, register
   view, URL state) with `variant="store"`: 4 across beside the facets and
   5 with them hidden; the store card; and paging in 24s. Every product stays in
   the server HTML, so paged cards are `hidden` rather than absent.

**Behaviour**

- The masthead search is the page's only search field. It writes `?q=` through
  the shared `useUrlFilters` hook and is also a GET form. While a query is
  typed, the area shelf is hidden so results sit under the field; facets never
  move the layout.
- **Softness:** `--radius-object` (6px) is new and applies only to product
  surfaces: signature and area tiles, and store cards. Chrome stays square.
  The Design Bible still says zero radius; update it only if the owner approves.
- **Store card** (`ProductCard variant="store"`): paper body, price at xl, and
  a compact charcoal square action in place of the full-width bar. The action
  text stays in the link. No catalogue index on the plate. On phones: a square
  stage and no category line.

**Follow-up (owner, same day):** the store card now also runs on the area
pages, in the area's lead compounds and its browser. Area tiles are
colour-coded: a tinted band under a rule in the new `--area-hue`, plus one
abstract symbol per area (`components/ui/AreaIcon`). The symbols are
catalogue signs (cycle, link, cell, steps, layers, network, ring, flask),
never bodies or effects.
Desarrollo (was graphite) is now teal `#2e7f86`, and Materiales (was
neutral) is olive `#7c7f3a`, across their whole area palette, owner request.

**Polish pass (owner, same day; structure unchanged):**

- **Handoff.** The area heading sits on a charcoal band that continues from
  the masthead. The tiles rise out of it onto the paper (`--shelf-rise`).
- **Grid rhythm and worlds.** In the store grid RETA, GLOW and GHK-Cu are
  double-width cards (`format="flagship"`, `data-feature`):
  - the world stage sits beside the record;
  - the world's atmosphere shows in the record's ground;
  - an accent seam runs along the top, the same device as the Experience
    sections.

  `grid-auto-flow: dense` prevents holes; checked at 2 to 5 columns, filtered
  and unfiltered.

- **Audit.**
  - One-line toolbar: its captions are screen-reader only, and the controls
    wrap as a group.
  - The count reads "shown / matched" while paged.
  - Compact cards keep an xl name at three across.
  - World-card names are sized by container.
  - Hover borders take the card's area hue.
  - No touch reveal toggle on world cards.

**Also fixed:** the header's dark state mixed `--ink-muted` at 52% paper, and
the inactive locale measured 3.5:1 over dark sections. It is now 70%. This
header change affects every page.

**Measured.** Page height: desktop 21,300 → 5,660px; phone 21,260 → about
6,800px. axe WCAG A/AA: 0 violations at 375 and 1440 on `/es/productos`,
`/en/productos`, search mode, an area page and the homepage. Horizontal
overflow: 0 on all of them. Area pages and the homepage keep the default card.

## 8r. Product media: the RETA studio (approved; container now `reta-v2.glb`)

**Status.** The owner approved this direction on 2026-09-18. The `reta.glb`
named below was replaced by `reta-v2.glb` in §8u, and the rig set grew to one
per flagship in §8w; the pipeline itself is written up in `CONVENTIONS.md`
§17b.

**Owner direction (2026-09-18).** The catalogue is frozen. Next is product
media, starting with RETA only:

- a premium, studio-quality presentation of the existing `reta.glb` and its
  real label;
- no remodelling and no new packaging;
- no propagation until approved.

GLOW, GHK-Cu, generic product media, the homepage and backend are untouched.

**What exists**

- `components/experience/studio/rig.ts`: the shot described as data
  (`StudioRig`, `RETA_RIG`):
  - lens, camera height and turn;
  - six softboxes, each with a diffuse `intensity` and a separate `reflection`
    brightness;
  - the sweep, the floor, and material overrides.
- `components/experience/studio/StudioScene.tsx`: an R3F scene that executes a
  rig on the unmodified GLB:
  - a PMREM reflection map built from the rig's softboxes;
  - rect-area lights;
  - a screen-space sweep (no horizon line), a mirrored floor reflection, and a
    radial contact shadow;
  - Khronos Neutral tone mapping (label white stays true);
  - 2× supersampling, `frameloop="demand"`, and a capture hook.
- `/[locale]/estudio/[slug]`: development only (404 and no static params in
  production, noindex). It is the viewfinder, with `?yaw= ?exp= ?fov= ?cy=
?cz=` overrides and a "Capture still" button (1600×2000 PNG).
- `public/images/products/reta/studio.jpg`: the captured still, registered as
  the new `studio` media role. It is a render of the model:
  - never `primary`;
  - never counted as photography (the media check still reports 0);
  - rejected by `check:media` without a `model`.
- `commerceStill(slug)` (photograph, else studio still) feeds only the
  catalogue's store card and the storefront masthead's RETA tile. The homepage
  and PDP keep their current media.

**Rig decisions that made the difference**

- An 18° tele lens and a camera just above label height give a near-front
  photographic perspective.
- Dark-field edges: tall strips behind the object, close to the axis. A
  cylinder's silhouette reflects what is directly behind it. Left is white,
  right is RETA blue.
- A reflection-only streak panel draws the long highlight down the glass.
- The glass takes a raised reflection level (front-facing glass reflects about
  4%). Attenuation is neutral: a blue attenuation had turned the clear glass
  cobalt, which misrepresents the packaging.
- The white key keeps the label accurate. The blue lives in an off-centre pool
  behind the right shoulder and the right kicker, never in the key.

**Approved (owner, 2026-09-18).** RETA's studio direction is approved, and the
RETA GLB is NEOGEN's real physical container, canonical for every product in
the same packaging. The file named here was `reta.glb`; the canonical file is
now `reta-v2.glb` (§8u), and GHK-Cu and GLOW ship the same container with their
own printed labels.

**Neutral prototype (awaiting review; not propagated).** Semaglutide, one
generic product, is rendered on the canonical container by `NEUTRAL_RIG`:

- a cream sweep and soft white softboxes;
- bright-field glass: black flags behind the sides draw its edges;
- a light contact shadow and a faint floor reflection;
- no world colour.

Its label is drawn from registry data (name and presentation range) in the
real RETA label's measured layout (`studio/label.ts`), with a graphite rule
where RETA's is blue and no LOT/ID placeholders. The still sits at
`public/images/products/semaglutide/studio.jpg` as its `studio` media. The
media check now requires a studio still to live in its own product's folder,
and no longer requires the product's own model. The other generic products
keep the drawn object until approval.

Also fixed: glTF materials without extensions (the label and the black top)
load as MeshStandardMaterial, and the studio's physical-only filter had
skipped them. The approved RETA still was captured before this fix and is
unchanged.

**Open for the owner**

- **Shape mismatch** (resolved: the GLB is canonical). The catalogue's vector
  product object is drawn as a narrow vial, but the GLB is a wide jar. The
  studio shows the real asset. Decide which shape NEOGEN's packaging is before
  propagating.
- **Label placeholders.** The label texture's side panels carry the asset's own
  "[LOT] [PRODUCT ID] [FORMAT]" placeholders. They are invisible at the front
  view; any turned view would show them.

## 8s. Homepage pass: the store opening up (permanent since 2026-10-05)

**Owner direction (2026-09-18).** Redesign the homepage in the /productos
commerce language, and keep the giant black NEOGEN opening. The visitor
should understand early how much there is to explore: the EXOMA idea
functionally, not visually. Stronger ecommerce presence throughout;
predominantly black and cream; colour in stages (neutral UI → area
atmosphere → flagship world). Out of scope: /productos (except safe shared
fixes), Atlas, 3D and modelling, backend. **Stop for visual review; do not
propagate.**

**Composition** (`src/app/[locale]/page.tsx`, data in `src/server/home.ts`):

1. **Hero**, unchanged except for the condense. On scroll, from 48rem and
   with motion allowed, the poster mark shrinks toward the header's corner
   and fades (`Hero.module.css`), while the header's wordmark lands
   (`motion.css`, `body:has([data-hero-condense]) [data-brand-mark]`). Both
   use CSS scroll timelines only; without support, the static poster and the
   normal header stay.
2. **01 Explora NEOGEN** (`HomeGateway`):
   - The catalogue door is shown by `catalogFace`, the first non-flagship
     product with a real still (today Semaglutide's studio still), with counts
     and the lowest price.
   - The research door is charcoal, with the profile and reference counts and
     the three latest citations.
   - The areas door shows the eight `AreaIcon` signs in their hues.
   - Search is a plain GET form to `/productos?q=`.
   - The worlds door has three world chips with prices.
   - A documentation door renders only once `publicEvidenceIndex` is
     non-empty. A separate references door was tried and removed: it repeated
     the research door's count.
3. **02 Tres mundos** (`WorldBand`), on charcoal. Each flagship sits on its
   world palette with its brand name at poster scale, the world tagline, the
   object, and name, range, price and action. RETA uses its approved studio
   still; GLOW and GHK-Cu use the drawn object (no still exists). On phones,
   a swiped row.
4. **03 Colección:** the storefront's `AreaShelf`, reused. It gained optional
   `allHref` and `id` props; /productos keeps its defaults. The tiles rise out
   of the charcoal band.
5. **RETA**, unchanged.
6. **04 Explora por área** (`AreaExplorer`, client tabs). The section takes
   the selected area's `--area-wash` with its hue pooled in one corner. Each
   area shows its title, body, count, entry price and "Ver el área", plus the
   next four products by entry price as store cards and a count door on
   `--area-deep`. Every panel is in the server HTML, and inactive panels are
   `hidden`.
7. **GLOW**, unchanged.
8. **05 Evidencia**, the existing `ScienceBand`, now fed from `homeData`.
9. **GHK-Cu**, unchanged.
10. **06 Más del catálogo** (`ClosingShelf`): ten store cards, one area per
    round by entry price, skipping everything shown above; then a charcoal
    "Todo el catálogo" block. Phones show six (2-up), tablets nine.

**Selection rules** (all in `server/home.ts`):

- The flagships are excluded from the shelves.
- An area's entry is its cheapest priced product.
- An area's shelf is its next four, excluding worlds.
- The closing shelf is round-robin across areas, never repeating anything
  shown above.

**Removed from the homepage:** the flagship `ProductCard` row (replaced by
the world band), `ShelfAreas` (deleted), `CompoundRail`, `DiscoveryGrid` and
the `CatalogIndex` fallback. The last three still exist in `components/ui`,
unused. `NeogenHub` and `server/hub.ts` are still unused too, as before.

**Assets.** No molecular mark exists anywhere in the repo, so none is used
and none was invented. The only real product images are the RETA and
Semaglutide studio stills; everything else is the drawn product object.

**Verified.** Every gate passes. axe WCAG A/AA shows 0 violations, and
horizontal overflow is 0, on `/es`, `/en`, `/es/productos` and an area page,
at 375 and 1440. The explorer tabs were tested by click, arrow keys and End:
focus follows, and the ground changes per area. Heights: desktop 10,900 →
11,500px, phone about 11,400 → 11,500px, with far more product on the page.

**Owner review round 1 (2026-09-18)**

- **Gateway doors reworked.** At wider viewports the four small doors had
  looked cramped and empty. Each door now composes by its own width
  (`container-type: inline-size`):
  - Research is a charcoal reading room: bold condensed counts (profiles,
    references, areas) and the three latest citations, split into two
    columns when the door is wide.
  - By area is a directory: eight hue-coded tiles (sign, name, count), each
    linking to its area page.
  - Search has a single-line rail of real compounds to try (each area's
    entry product) and a joined scale of the catalogue's most common strengths
    (`homeData().strengths`, counted from the variants), each linking to its
    `?q=` results, closed by an index line.
  - Signature is three small stages with each flagship standing in its world.

  On tablets the order is Search before Areas and Signature, so the grid has
  no holes.

- **RETA scene, unpinned.** The 300vh sticky track with swapping beats is
  gone. `RetaExperience` is now an ordinary section: the head (RETA,
  Retatrutide Research, one line), four labelled facts either side of the
  vial, and the commerce at its foot.
  - The facts are what it is (area and pack from the registry), the
    packaging, the seven presentations with their real prices, and the
    documentation rule.
  - The vial's pose follows "through" progress (`choreography.ts`: it
    arrives low, far and turned away, is presented at mid-scene, then eases
    back). The light blooms and the columns slide in on CSS view timelines.
  - Reduced motion holds the presented pose (`restingProgress("sequence")`).
  - On phones it stacks, with the canvas as a feathered full-bleed band.
  - The old beats copy was replaced by `home.reta.facts`. The product page's
    world line now reads `home.reta.statement`.
- **GLOW, clarified (2026-09-19).** The section led with prose about light.
  It now says what GLOW is: a blend. `homeData` parses the flagship's
  printed composition into parts (`HomeComponent`), matching each to the
  product that sells it alone (by slug or name, never a blend). It also
  reads the pack's price per vial from `perVial`.
  - `GlowMoment` (`GlowMomentCopy`) shows "3 peptides in a single 70 mg
    vial", then a spectrum bar with each part proportional to its
    milligrams.
  - Each part lists its share (largest-remainder rounding, so the shares
    total 100) and its amount, with an "also sold alone · from $X" link.
  - Then the presentation (70 mg × 10 vials, $1,790 per vial) and the
    price.
  - The light bloom and its view-timeline ignition stay, and the bands
    fill with it. On phones the vial comes first.
  - `MaterialMoment` keeps `WorldMomentCopy`, and the product page reads
    `home.glow.statement`.
- **GHK-Cu, clarified (2026-09-19).** The section led with prose about
  verdigris and texture. It now sets out the record as strata
  (`MaterialMoment`, `MaterialMomentCopy`), each slab one fact:
  - the presentations drawn as weights to scale (each block's height is its
    mg against the heaviest), with pack, price and price per vial;
  - its areas as hue-coded links;
  - "also in" GLOW: `homeData` reverse-parses blend compositions into
    `usedIn`, here 50 mg in each 70 mg vial;
  - its sourced profile and reference count, linking to `#overview-title` on
    its page.

  The parallax strata and the copper plinth stay. The slabs settle and the
  weights load on view timelines, and on phones the plinth comes first. The
  shared `WorldMomentCopy` type is gone, and the product page reads
  `home.ghkcu.statement`.

- **Closing section → catalogue directory (2026-09-19).** The ten
  round-robin cards read as a random handful and repeated the card grid
  shown above.
  - The close is now `ClosingShelf` as a directory: every publishable product
    per area (`homeData().directory`), A to Z with its entry price on a
    dotted leader, and each area opened by its hue rule, sign and count.
    Flagships carry their world dot.
  - On phones each area shows its first five, then "all {n} in {area}".
  - It ends in a slim charcoal bar with the counts, a GET search and "View
    the full catalogue".
  - The closing selection (`closing`, `CLOSING_SIZE`) is removed from
    `server/home.ts`.
- **Area tiles made compact (2026-09-19).** This change is to the shared
  `AreaShelf`, so it affects both /productos and the homepage's collection.
  Following an owner reference, each tile is now its number, sign, name and
  count over a paper-to-area-tint ground, with the top of a NEOGEN vial rising
  from its foot. The new `ui/AreaCap` draws the cap in the area's
  `--area-hue`.
  - The full drawn vial and the "From" price are gone. `StoreArea` no longer
    carries `entry` or `price`, and the unused `from` keys are removed.
  - Phones show two across (no swipe), tablets four, wide screens eight.
- **Homepage performance audit (2026-09-19).** Measured on the production
  build (`neogen-prod`, :3100) with Playwright: desktop unthrottled, and a
  phone profile (390 px, 4× CPU).

  The dev server is ~18× slower to load `/es` (1.8 s against 0.1 s), so judge
  speed on a production build.

  Found and fixed:
  - **Explorer:** it rendered all eight panels (56 % of the DOM, 180 of 246
    SVG gradients, ~180 KB of HTML). Now only opened panels render.
  - **Prefetch:** every one of 217 links prefetched its route, 695 KB across
    150 requests. `prefetch={false}` now covers the dense lists (directory,
    area tiles, gateway directory, suggestions and world chips, GLOW parts,
    GHK-Cu chips and links). Primary CTAs keep it.
  - **Canvas density:** it was capped at 2×. Now 1.5× for the full-bleed hero
    and RETA scene; the product page presenter keeps 2×.
  - **3D start:** it began during hydration. `useVialStage` now waits for
    `requestIdleCallback` (1.5 s at most); the poster paints first.
  - **CSS repaints:** GLOW's scaling bloom used `filter: blur()` and GHK-Cu's
    slabs used `backdrop-filter` over moving strata; both removed.
  - **Header:** `HeaderSurfaceSync` wrote its attribute every scroll frame; it
    now writes only on change.

  |                  | Before           | After           |
  | ---------------- | ---------------- | --------------- |
  | DOM nodes        | 4,046            | 2,142           |
  | SVG gradients    | 246              | 90              |
  | HTML (decoded)   | 527 KB           | 380 KB          |
  | Prefetch traffic | 695 KB / 150 req | 153 KB / 66 req |
  | Phone TBT        | 362 ms           | 231 ms          |
  | Phone LCP        | 1.15 s           | 0.95 s          |

  CLS stays 0.

  Not changed:
  - three.js is 238 KB; it now loads after idle.
  - The inline RSC payload is ~190 KB decoded (38 KB gzipped for the whole
    document), normal for a server-rendered tree.
  - Fonts are 113 KB.
  - Whether phones should get the static poster instead of the hero's live 3D
    is a design decision, left to the owner.

- **Accessibility fix (pre-existing).** `PresentationLadder` scrolls
  sideways at tablet width and was not keyboard-reachable (axe
  `scrollable-region-focusable`). It now scrolls inside a focusable,
  labelled wrapper.

**Open for the owner**

- Whether the header wordmark should be absent at the very top of the
  homepage on desktop (the condense), or present from the start.
- Whether the area tiles (03) and the explorer (04) are both wanted, or one
  should absorb the other.
- The molecular mark, if one exists outside the repo.

## 8t. Mercado Pago checkout (test mode)

Owner brief of 2026-09-19 (given while away): make the V1 checkout genuinely
functional with Mercado Pago's Checkout API / Orders API, behind the existing
adapter boundary, test credentials first; no homepage, catalogue, Atlas or 3D
work. Full technical reference: **`docs/PAYMENTS.md`**.

**What exists now**

- `src/payments/adapters/mercadopago/`: config (4 env vars, explicit
  `MERCADOPAGO_MODE`), the Orders API vocabulary (every documented
  status → NEOGEN state / decline reason), webhook HMAC, and the adapter
  (`charge` → `POST /v1/orders` with `X-Idempotency-Key`, `fetchStatus`,
  `verifyWebhook`, `refund`). Registered ahead of `none`.
- The `PaymentProvider` contract was rewritten around what an embedded card
  flow needs: `prepare`, `charge`, `fetchStatus`, `verifyWebhook`, `refund`.
- `src/payments/reconcile.ts`: the one path to every payment state. Checks the
  external reference and, for `paid`, the exact amount.
- `src/server/payments.ts`: `submitPayment` (claim under the version lock →
  charge → reconcile), `refreshPayment` (revisits re-fetch in-flight orders,
  release stalled attempts after 15 min), `settleFromProvider` (webhooks).
- Order domain: new `disputed` state; widened transitions (`created → paid`,
  `payment_failed → payment_processing/paid`, `payment_processing →
pending_payment`); attempts carry an outcome lifecycle and a stable
  idempotency key; `transition()` can never set `paid`; orders carry `locale`.
- Checkout: **review now comes before payment.** `placeOrder` creates the
  order only when payment is available and sends the customer to
  `/checkout/pago/[id]` (the old `/checkout/pago` redirects to review). The
  payment page renders the Card Payment Brick themed with NEOGEN tokens, a
  test-mode banner, the decline reason and a fresh form on retry. The
  confirmation refreshes in-flight payments, offers "pay" / "retry", and
  clears the bag only once money is moving.
- Webhook route: verify signature (401), fetch the order from Mercado Pago,
  dedupe on the provider fact, apply. Body is never trusted for state.
- Durable persistence: Postgres adapters for orders and drafts, migration,
  `npm run db:migrate`; selected by `DATABASE_URL`. Live mode requires it.
- Notifications: order-placed messages are now queued when payment is first
  confirmed, not at order creation. Still queued as `pending`; nothing is sent.
- Copy (ES/EN): payment step, 13 decline reasons, confirmation states
  including `disputed`; every "no processor exists" sentence removed; the
  regulatory-review wording kept.
- Tests: `npm run check:payments` (in `npm run check`) — 189 assertions,
  scripted Orders API + PGlite. Negative controls run: removing the amount
  check or the signature check fails it on the right assertions.
- Dependencies added: `pg` (runtime, Postgres driver); `@types/pg` and
  `@electric-sql/pglite` (dev, tests only).

**Gates changed**

- The `none`-only registry and "no environment variable can enable payment"
  invariants are replaced by: payment requires the commerce flag + a fully
  configured provider + (live) a database, asserted case by case in
  `check:commerce`.
- The unpaid-order path is gone: without a processor, review blocks with
  `payment_unavailable` instead of registering an order nobody can pay.
- `check:output` rule 6: the Mercado Pago SDK may appear only in the payment
  island's chunk; every other processor's SDK stays banned.
- Kept: `NEXT_PUBLIC_COMMERCE_ENABLED` (a business decision, not a technical
  one), the MX$10,000 shipping stop, repricing, ownership cookies, noindex.

**Browser QA (production build, placeholder test keys, 375 and 1440, ES/EN)**

Full walk bag → contact → shipping → delivery → review → payment →
confirmation: a tampered bag price was repriced and disclosed; axe clean on
review, payment and confirmation; no overflow; reload stays on the payment
page; another browser gets "not found"; the bag is kept for an unpaid order.
With a placeholder public key the Brick cannot initialise, and after 20 s the
page shows the load error with a reload action (it previously would have
spun forever). A real Brick has **not** been seen rendering: that needs the
owner's test public key.

**Owner decisions opened by this work**

- Whether to send line items (product names) to Mercado Pago.
- Meses sin intereses; SPEI/OXXO; 3-D Secure challenge UI (all architected,
  none enabled).
- An operations view (paid orders, disputes, refunds) — none exists.

## 8u. Second-generation 3D vials (2026-09-20)

The owner exported new vials and asked for them to be implemented, plus "a much
better understanding of the 3d assets". The how-to lives in
`public/models/README.md`; this records the decisions and what is still open.

**What shipped**

- `reta-v2.glb`, `ghk-cu.glb`, `glow.glb` — all three flagships now have a
  model, where only RETA did before. GHK-Cu and GLOW product pages open on the
  real object inside their worlds instead of the world alone.
- **`reta-v2.glb` supersedes `reta.glb`** as NEOGEN's canonical container: it is
  what `StudioView` mounts for the neutral rig, and what the §8r statement about
  the canonical container now refers to. The old file is deleted. The filename is
  versioned because models carry a one-year immutable cache — overwriting in
  place would never reach a returning visitor.
- Two scripts, because a GLB is opaque until something says otherwise:
  `scripts/inspect-model.mjs` (parts in millimetres, triangles per material,
  whether the glass still carries transmission, texture weight, parts sharing
  space) and `scripts/prepare-model.mjs` (`3d assets/` → `public/models/`: drop
  nodes, re-encode textures, prune; refuses to write a vial whose glass lost its
  transmission). Dev dependencies: `@gltf-transform/core`, `/functions`,
  `/extensions`.
- Cap metal corrected at load time in `VialModel` — see below.

**What the exports turned out to contain**

- All three are the same container: 287.9 mm tall, Ø129 mm, ~15.4k triangles,
  glass with real transmission, and a 2048² label sheet whose printed strip is
  identical across all three (455 px at x = 18). That last fact is load-bearing:
  `studio/label.ts` draws generated labels against exactly that strip, so the
  neutral rig still lines up on the new container.
- **RETA V2 carries two lids**, interpenetrating by 33.9 mm: the narrow
  `NEOGEN_VIAL_CAP` (Ø123) and the wider `0.75 Dram Autosampler Lid` (Ø147).
  Together they render as a double-brimmed cap with a seam. The build drops the
  autosampler lid, matching the approved first-generation silhouette.
  **OPEN: the owner may prefer the wider lid** — that is one flag in the prepare
  command, or a re-export carrying a single lid.
- GLOW's first export (2026-09-19) was an **empty scene**; the owner re-exported
  it the same night and that one is what ships.
- Raw exports were 0.8–1.0 MB, 40–53% of which was a PNG label. Re-encoded to
  JPEG q92 at the same 2048², all three land at ~460 KB, inside the budget.

**Cap metal (`VialModel`)**

The caps are authored `metalness: 1` with `roughness: 1` and
`KHR_materials_specular` 0.4. A fully rough metal forms no reflection and renders
as flat grey paint — the same class of export artefact as the glass arriving at
roughness 0. The material pass now corrects a metal left at FULL roughness to
0.32 with full specular. Because metal shows its surroundings, each cap picks up
its own world: blue on RETA, copper on GHK-Cu, gold on GLOW. Environment
intensity was deliberately NOT raised — that is the next lever if more brightness
is ever wanted, not a lower roughness (0.12 went murky in the near-black worlds).

**Open for the owner**

- Which RETA lid (above).
- The labels carry visible placeholders — `[COMPOUND NAME]`, `LOT`, `MFG/EXP` and
  a `RECONSTITUTION: [SOLVENT / INSTRUCTIONS]` field. Legible at product-page
  size. Honest as placeholders, but filling that last one in would collide with
  the no-dosing / no-reconstitution rule (§4).
- ~~`/images/products/reta/studio.jpg` was rendered from the v1 label.~~ Done in
  §8v, along with Semaglutide's.
- ~~The homepage GHK-Cu and GLOW sections still use the drawn `SpecimenPlate`.~~
  Done in §8v; the plate remains their fallback.
- Optional: set the cap material to roughness 0.35 / specular 0.5 in Blender so
  the source matches the site, after which the `VialModel` correction can go.

## 8v. Flagship vials in their homepage moments (2026-09-20)

Owner request: re-capture the RETA catalogue card, fix the Semaglutide render
with the new vial, and put the GLOW and GHK-Cu models into their homepage
sections "in a cool way".

**The studio stills**

- `scripts/capture-studio.mjs <slug>...` is new: it opens `/estudio/<slug>` on
  the dev server, waits for the scene to settle, takes the frame the page
  already exposes (`window.__studio.capture()`) and writes
  `public/images/products/<slug>/studio.jpg`. The page's own comment had
  referenced such a script since §8r; it was session scratch and had been lost.
  Dev dependency: `playwright-core` (system Chrome, no bundled browser).
- Both cards re-captured at 1600 × 2000, matching what the registry declares.

**A regression the first capture caught**

The first RETA capture came back with a BLACK cap. `StudioScene` chose
materials BY NAME (`name.includes("aluminum")`), and `prepare-model.mjs` ran
`dedup()`, which merged the RETA export's two identically-valued materials and
kept the name "Lid - Ridged Black Plastic" for the aluminium band — so the
studio painted the cap as plastic. Fixed at both ends:

- `prepare-model.mjs` no longer deduplicates MATERIALS (geometry and textures
  still are). Material names are content in this codebase, not noise.
- `StudioScene` matches metal on `metalness > 0.5`, so no future rename can
  repaint a part. `VialModel` already matched this way.

Only `reta-v2.glb` changed when the models were rebuilt; GHK-Cu and GLOW had no
duplicate materials and came out byte-identical, which is the proof that the
dedup was the whole cause.

**The homepage moments**

- `components/experience/MomentStage.tsx` hosts a live vial inside a section's
  existing object box, with that section's drawn `SpecimenPlate` passed as
  children — first paint, loading state and the no-WebGL fallback, unchanged.
- **One canvas, still.** `useVialStage`'s registry already arbitrated a single
  WebGL context by visibility; it now spans three stages, so scrolling hands
  the canvas from the RETA scene to GLOW to GHK-Cu. Verified: exactly one
  canvas exists at any scroll position.
- A `moment` variant in `choreography.ts`: centred, arriving with a slight
  rise and growth as the section is scrolled through, then held and turning
  slowly. Not the full-bleed sequence, not the anchored presenter.
- **A luminous world now emits.** `RetaCanvas` adds a point light behind the
  object when `environment.atmosphere === "luminous"` — the glass transmits it,
  so GLOW lights from within and its label is rimmed from behind. It breathes
  slowly, and holds at its floor under reduced motion. Driven by world data,
  not by a product name: RETA and GHK-Cu are untouched, and any future luminous
  world gets it.
- The canvas uses `RetaCanvas`'s existing `fill` mode. Laying it out by
  percentages instead made the renderer's container resolve against a canvas's
  intrinsic 300 × 150 and come out squashed and cropped.

**Cost.** A reader who scrolls the whole homepage now fetches three GLBs,
~1.4 MB, spread across the scroll and never above the fold. A reader who does
not scroll that far fetches none of them.

**Open**

- GLOW and GHK-Cu have no `poster` still, so their sections show the drawn
  plate while the GLB is in flight. §8w closed the prerequisites this entry
  listed — both worlds have a rig and both slugs are in the studio page's
  `PROTOTYPES` — so what is left is capturing a still of the settled HOMEPAGE
  pose and registering it as `poster`. The `studio` stills they now have are
  the catalogue shot, a different framing.
- The homepage sections' composition was not otherwise touched: the object box,
  its size and its place in the grid are exactly where §8s left them.

## 8w. Studio rigs for GLOW and GHK-Cu, and a smaller cap (2026-09-20)

Owner request, in Spanish: make the RETA render in the WorldBand match the
current model, adapt GHK-Cu and GLOW the same way, and Semaglutide too —
"me gustan los renders actuales, solo que sean con los nuevos modelos". Then:
"a ver intenta lo de la tapa que este un poco mas chica, tampoco tanto".

**Every flagship can now be photographed as itself**

- `studio/rig.ts` gains `GLOW_RIG` (amber pool, warm strips, exposure 1.06) and
  `GHK_RIG` (copper right strip, exposure 1.02, more floor reflection), both
  spread from `RETA_RIG` so only what differs is stated.
- `StudioView` takes the product's OWN model. It used to render every product
  on the canonical container, which put RETA's printed label on GLOW.
- `estudio/[slug]` lists all four prototypes.
- All four stills re-captured under versioned names: `reta/studio-v3.jpg`,
  `glow/studio-v2.jpg`, `ghk-cu/studio-v2.jpg`, and Semaglutide, which was
  re-captured again in the same session for the brand lockup and shipped as
  `semaglutide/studio-v5.jpg` (§8x).
  `check:media` was rewritten to accept `studio-v<N>`; three negative controls
  proved the relaxed rule still rejects the shapes it is there to reject.

**The cap at 92%**

Measured first, from raw vertex data: the glass neck is Ø97.2 mm and the cap
Ø123.0 mm, so there is 12.9 mm of skirt per side and the floor is about 79%
before the neck shows. Rendered at 100/96/92/88% and shipped 92% — cap now
Ø113 × 40 mm.

It shrinks around its TOP, not its base. The glass ends at 286.7 mm and the cap
at 287.9; shrinking from below would lift the closure off the lip. The base
rises 244.3 → 247.8 mm and what is gained is visible neck. Verified: the top
held at exactly 287.9 and the cap still covers 38.9 mm of neck.

It lives in the preparation step (`prepare-model.mjs --scale-node "NEOGEN_VIAL_CAP" 0.92`),
not in web code, so the live 3D, the studio and the stills agree and the Blender
export stays untouched. Changing the number and re-running is the whole edit.

That script's own rule said it "never moves, rotates or rescales". The rule now
reads: it never re-poses the object — the page does that — but it may change one
part's proportion to the rest, because that is something the model carries with
it. If the owner would rather this lived in Blender, it comes out in one line.

**Open**

- The cap was judged only in software-rendered headless Chrome. 96% and 88% are
  one number away if 92% reads wrong on real hardware.
- Which RETA lid is still an owner decision (§8u): the narrow `NEOGEN_VIAL_CAP`
  ships; the wider autosampler lid is one flag away.

## 8x. The brand mark, applied (2026-09-20)

Owner dropped `NEOGEN Branding.png` (the mark — the molecule) and
`NEOGEN Full Logo.png` (the lockup — mark + NEOGEN / PEPTIDES) into
`public/branding/`, and asked for the logo on the Semaglutide render's label
and "where it should" on the site.

**Both sources are black-on-alpha, which is the whole design**

An all-black image with a real alpha channel is a MASK, not a picture. So the
site never places it as an `<img>`: it masks a block of `currentColor`, and the
mark comes out graphite on the light header, paper on the inverted footer and
on whatever surface `HeaderSurfaceSync` flips the header to — from one file,
with no second inverted export to keep in sync.

`scripts/prepare-brand.mjs` (`npm run brand`) trims each source to its ink
(the mark's artwork is 389×485 inside a 447×531 sheet) and writes
`neogen-mark.png`, `neogen-logo.png` and the favicon. Trimming once makes the
file's box the artwork's box, so a caller only says how tall the mark should be
— the alternative is a margin correction at every call site that goes quietly
wrong the next time the owner re-exports. Dev dependency: `sharp`, which was
already in the tree twice (Next's image optimizer, gltf-transform) and is now
declared; nothing new was downloaded.

**Where it went**

- **Header** — the mark before the wordmark, replacing a solid dot that had
  stood in for it since there was no mark to use.
- **Footer** — the mark over the oversized wordmark, in paper.
- **Favicon** — `src/app/icon.png`, the mark in paper on charcoal. It replaces
  `icon.svg`, a hand-drawn dot with a comment explaining that the dot WAS the
  identity. It is not, any more.
- **The drawn label** — `studio/label.ts` prints the real lockup where it used
  to set the word "NEOGEN" in the site's face. Semaglutide re-captured; the
  render that shipped is `studio-v5.jpg` — the intermediate numbers were
  superseded within the session and never committed.

**Two things the label needed**

The lockup took the divider hairline's room and is drawn at 84px on the 2048²
sheet, with the name block dropped 24px to clear it. Two sizes were rejected
first: at 34px "PEPTIDES" came back as mush, and at 48px the owner still could
not see it — the label prints at roughly 1.5× on the 1600×2000 still, and that
still is then shown 6× smaller again on a catalogue card. The ceiling is the
paper, not taste: the printed strip's hairline is at x 18, and 40 leaves the
brand the same top margin the old wordmark had. A rule exists to separate the
brand from the product name, and at this size the lockup already does that.

The drop is one constant (`NAME_DROP`) rather than four edited numbers, because
the two-line branch — the layout nobody looks at while tuning a render of a
one-word product — is the one that overflows the panel when it is forgotten.
Checked against the catalogue's worst cases ("CJC-1295 without DAC +
Ipamorelin", "Healthy Hair Skin Nails Blend") by adding them to the studio's
prototype list, rendering, and taking them back out.

`drawLabel` runs inside the scene's `useMemo` and cannot await an image, so
`StudioView` resolves the artwork BEFORE it mounts the canvas, alongside
`document.fonts.ready`. Redrawing the texture when the image lands would make
`window.__studio.ready` mean two things and could photograph a label mid-swap.
If the artwork cannot be fetched at all, the label falls back to the wordmark
rather than leaving the studio permanently un-ready.

**Not done, and why**

The three flagships' labels are printed into their `.glb` in Blender. RETA's
already carries the lockup (§8u); putting it on GLOW and GHK-Cu is an export,
not a code change. `label.ts` does not touch a flagship.

## 8y. Education, editorial, FAQ and the research-use gate (2026-09-20)

Stakeholder brief: explain what peptides are, communicate quality/certification
status, communicate shipping ("envíos a México en 24 horas", same-day where
supported), emphasise RUO, require an explicit RUO acknowledgement before
purchase, add a real blog for SEO, and add an FAQ.

**What shipped**

- **`/peptidos`** — the guide. Six sections: what a peptide is, why they are
  studied, the research-use condition (on charcoal), how documentation works
  (the existing `EvidenceChain`), handling and shipping, and the way into the
  catalogue by area. It is in the header nav, because "what is this" is the
  first question a first-time visitor has.
- **`/investigacion/notas`** and **`/investigacion/notas/<slug>`** — the
  editorial system. Structured blocks, not MDX (`content/editorial`): each
  block carries provenance (`definition` / `practice` / `sourced`) and a
  `sourced` block without approved references does not render. Four seeded
  notes, both locales. Article JSON-LD, OG `type: article` with real dates,
  canonicals, hreflang, sitemap entries, `dynamicParams = false`.
- **`/preguntas`** — the FAQ. Fourteen questions render; four do NOT, each with
  a `blockedOn` note naming the decision it waits on. Answers interpolate the
  facts (`{priorityZone}`, `{nationalDays}`, `{freeShipping}`, …) from
  `config/site` and `domain/fulfilment`, so they cannot drift from what the
  checkout quotes. FAQPage JSON-LD is built from the SAME resolved list.
- **The research-use acknowledgement is live and blocking.** The framework
  built in Phase 10 was waiting for an approved declaration; it now has one.
  `AcknowledgementKind` distinguishes an `agreement` (consent to a document —
  still unpublishable, no policy is approved) from a `condition-of-sale` (a
  statement about the buyer's own purchase, publishable on owner approval).
  `research-use@1` is required, so `placeOrder` refuses to create an order
  without it, the acceptance is stored on the draft AND the order, and the
  confirmation prints the sentence accepted with its version and timestamp.
- **RUO and shipping across the journey.** `ResearchUseNotice` (one wording,
  two registers) on the catalogue masthead, the product page, the bag, the
  guide, the FAQ, every note and the footer's legal bar — and as the checkout
  checkbox. `ShippingNote` on the catalogue, the product page, the bag and the
  guide.

**The two claims that were refused**

- **"Certified in Mexico" is not published.** Nothing supports it: no COA, no
  lot, no laboratory analysis, no registration, and the classification review
  has not happened. `content/certifications.ts` is the empty registry with the
  six facts a record must carry, `publicCertifications()` returns nothing, and
  `check:content` fails the build if any string asserts a certification. The
  FAQ answers the question honestly instead, by explaining what the word
  requires.
- **"24 horas a todo México" and same-day are not published.** The confirmed
  facts are one business day to Guadalajara and Durango and up to seven
  elsewhere; same-day was explicitly ruled out by the owner.
  `domain/fulfilment` answers `supports("nationwide-24h")` and
  `supports("same-day")` with `false` — derived from `config/site`, so a
  confirmed fact turns the claim on everywhere at once — and the gate rejects
  an unqualified delivery claim in any dictionary, note or FAQ string.

**Verified end to end** (local `next start` with the commerce flag on):
the review step renders the declaration unticked with the submit ENABLED (it
is fixable on that screen); posting with the checkbox removed from the DOM
entirely returns to review with the notice and creates NO order; ticking it
places order `NG-…` and the confirmation shows `research-use · v1` with the
accepted wording and the moment it was accepted.

**Owner decisions this work is waiting on** — see also §6:

1. Evidence for any certification claim: issuer, standard, identifier, scope,
   validity, and a document or public registry URL. Six fields or nothing.
2. Real COA / lot / laboratory data, so the documentation surfaces fill.
3. Exact shipping coverage: is the 1-day estimate a courier commitment, and
   is there a dispatch SLA that could honestly be stated as "24 hours"?
4. Same-day: if it is ever offered, it needs its own confirmed cities and a
   cut-off time before it can be modelled.
5. Returns and cancellation policy (PROFECO distance-selling rules apply).
6. The 18+ rule: final wording and where it lives.
7. Counsel review of the research-use declaration's wording. It ships as
   version 1; changing a word means bumping the version, which deliberately
   stops inheriting consent given to the old text.
8. Shipping rate below MX$10,000, and the cold-chain determination.

## 8z. RETA V3, and a label that could not ship (2026-09-21)

Owner dropped `NEOGEN_RETA_VIAL_V3.glb` into `3d assets/`: "apply the same
settings as the current one I like it a lot".

**The model is better, and settles two open decisions in Blender**

- ONE closure. The interpenetrating `0.75 Dram Autosampler Lid` is gone, so the
  `--drop` is gone and the open question from §8u is answered: the narrow
  NEOGEN cap is the silhouette.
- The cap is already Ø112.0 mm, against the Ø113.2 mm `--scale-node … 0.92`
  was producing. The approved proportion is now in the export, so that flag is
  gone too.
- Its label band is taller and lower on the body (31.5–180.8 mm against
  48.7–163.5), which is why the printing reads much larger.
- Prepared: 482 KB, inside the budget.

**The printed label could not be published**

The export's strip is a mock-up reading:

    RETATRUTIDE · 10 ML · INJECTABLE PEPTIDE ● 99% PURITY · SUBCUTANEOUS USE

Four problems, and the first two are the serious ones:

1. "INJECTABLE PEPTIDE" and "SUBCUTANEOUS USE" are administration instructions
   for human use — the vocabulary `check:content` refuses in copy, on a
   product image, one screen above a checkout box where the customer declares
   they will NOT direct the material to human use (§8y).
2. "99% PURITY" is analytical evidence. No COA, lot or laboratory analysis
   exists for any product (§6, items 9–10).
3. "10 ML" matches no presentation: RETA sells 5–60 MG in packs of ten.
4. The name overran the visible band.

**It ships as drawn, on the owner's instruction** (2026-09-21): "do not change
the label in the new reta vial, put it as is, it is a demo we'll adapt it later
but I want to visualize it." The packaging is being designed and is easier to
judge in place. The site is not public — no domain, no processor, the
classification review outstanding — so the only reader is the owner.

It is declared in `DEMO_ARTWORK` (`content/media/registry.ts`) so it cannot
become permanent by inattention: `check:media` prints the strip's text on every
run, and it is a launch blocker in §6. **It must not be the label the site
launches with.**

**The replacement path exists and is one command**

Built and verified on this model before the owner chose the draft, so it is
ready when the artwork is:

- `scripts/export-label.mjs` (new) renders the sheet `studio/label.ts` draws
  from registry data — brand lockup, product name, presentation range — and
  writes the 2048² PNG. It has to run in a browser: that is where the canvas,
  the webfont and the brand artwork are.
- `prepare-model.mjs --label <png>` (new) swaps it onto the texture the LABEL
  material points at. UVs, meshes and every other material are untouched.
- Baked rather than swapped at render time because FOUR paths read that
  texture — catalogue still, product page viewer, homepage moment, studio —
  and only one has a material pass.
- `studio/label.ts` gained a per-model calibration (`SHEETS`): V3's taller band
  stretches the sheet, so the drawn strip is scaled 2.25× and its panel
  re-centred. Without it the label filled the top of the band and left the
  rest blank paper. The canonical container is unchanged at 1:1.
- `StudioView` gained two development overrides — `?model=` and `?label=drawn`
  — for photographing an export before the registry points at it.

**What the owner should decide**

- **Corrected artwork, before the site is public.** The label may carry: the
  NEOGEN lockup, the compound name as the registry states it, and the
  presentation. It may not carry a route of administration, a purity figure, or
  a volume the catalogue does not sell. "For research use only" is the one
  extra line that is both true and consistent with the rest of the site.
  Either re-export it from Blender, or run the two commands in
  `public/models/README.md` to put the drawn sheet on this same geometry.
- Whether V3 becomes the CANONICAL CONTAINER for non-flagship products.
  `reta-v2.glb` still holds that job, and `studio/label.ts`'s 1:1 geometry is
  measured against it; promoting V3 means re-capturing every neutral still.

## 8aa. NEOGEN Research as a knowledge system (2026-09-22)

Owner brief: take EXOMA's research ecosystem as an INFORMATION-ARCHITECTURE
reference only (compendium, compound profiles, Start Here, "what are
peptides", glossary, reconstitution guide, stacks, cross-linking, quick-view
drawers) and build NEOGEN's own version on the existing data. Not committed;
not pushed.

**The one architectural decision.** Nothing here is a new source of truth.
`content/compendium.ts` derives everything from the registries that already
existed — the catalogue (identity, presentations), `content/overview` (62
sourced profiles), `content/references` (74 sources) and `content/functions`
(35 research functions). A compound RECORD is a sourced profile read whole and
numbered like a paper; a research LINE is a function read from the other end.
The only new content is the glossary (definitions) and page copy.

**What shipped** (all under `/investigacion`, both locales):

| Route                     | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/investigacion`          | Rebuilt hub: the title with a search into the compendium, then a three-way chooser ("Soy nuevo en esto" / "Busco un compuesto" / "Quiero ver la evidencia", `PathPicker`) and the archive's counts as a linked band; area tiles, lines with count bars, quality model, notes and sources side by side. The old compound finder moved into the compendium; `CompoundFinder` is deleted.                                                                                                                                                                                                                                             |
| `/compuestos`             | The compendium: all 85 compounds as an alphabetical ruled index (sticky letters on desktop), search + area + research-line + "only with a record" filters in the URL, record-depth marks, and a QUICK VIEW (native `<dialog>`; side sheet on desktop, bottom sheet on a phone; prev/next and ←/→ through the current results; focus restored). Without JS each name is a plain link.                                                                                                                                                                                                                                               |
| `/compuestos/<slug>`      | The scientific record, one document with a sticky local index (a strip under the header on a phone): identity, mechanism, published research, by area, technical notes/limits, numbered references with in-text citation links, documentation (summary + link to the product page, which stays the only surface rendering evidence states), the catalogue product, related compounds by shared line, glossary terms found in the record's own text. Built only for the 62 compounds with a sourced profile in BOTH locales; every other slug is a real 404 and the compendium links those compounds to their product page instead. |
| `/lineas`, `/lineas/<id>` | Research lines — NEOGEN's answer to "stacks". Grouped by the five function groups; each line page QUOTES the sourced statement that puts each compound in it, with numbered sources. Catalogue order, no ranking, and a principle block saying a line is not a combination or a recommendation.                                                                                                                                                                                                                                                                                                                                    |
| `/glosario`               | 63 definition-class terms in six categories; instant search (term, abbreviation, definition), by-topic or A–Z view, anchorable terms (`#vida-media`, `:target` marked), "see also", and "in the records" backlinks computed by matching each term against the records' own text. `DefinedTermSet` JSON-LD from the same entries.                                                                                                                                                                                                                                                                                                   |
| `/manejo`                 | Laboratory handling: what arrives, what to record on receipt, the four stability factors, common errors, documented conditions (no general figures), an explicit scope boundary, catalogue materials, the handling FAQ entries, related reading. Built from the approved handling note and NEOGEN practice only.                                                                                                                                                                                                                                                                                                                   |
| `/empezar`                | Start Here, five steps with a sticky index: what this is (+ the RUO condition), how it is organised (five levels with live counts, each a link), how to read a record (a REAL excerpt from RETA's record, annotated), how to weigh documentation (three questions + the evidence chain), where next.                                                                                                                                                                                                                                                                                                                               |
| `/peptidos`               | Kept, plus a structure section: an HTML/CSS chain diagram (legible at any width, schematic, no real sequence) and an amino acid / peptide / protein comparison table, with glossary links; a "continue in NEOGEN Research" block at the foot.                                                                                                                                                                                                                                                                                                                                                                                      |

**Cross-links added:** PDP profile header → "Registro científico completo";
area pages' research link → the compendium filtered by that area; notes →
glossary + compendium, related products → their record; FAQ → Start Here +
glossary; footer research/help columns; homepage hub "research index" and the
Atlas research-index destination now point at the compendium (the old
`#indice` anchor no longer exists). Sitemap lists every new route from the
same accessors the routes are generated from.

**Refused or reinterpreted, and why:**

- **Reconstitution guide and calculator — not built.** The reference page is
  a human-use preparation procedure (syringes, diluent volumes, "inject slowly
  into the vial", a dose calculator). The owner's standing rule is "no
  reconstitution calculator or protocol system, in any phase" (§4), and
  `FORBIDDEN_PUBLIC_TERMS` blocks the vocabulary. The handling page keeps the
  reference's structure (materials, technical data, procedure-shaped
  checklist, errors, FAQ, related) filled with receipt, storage and
  documentation content, and states its own boundary on the page.
- **Stacks — reinterpreted as research lines.** A stack is a combination for
  an outcome; nothing here suggests combining anything.
- **Molecular formula, mass, sequence, CAS — not shown.** No such data exists
  in the repository, and writing it from memory would be fabricated identity.
  `content/identity.ts` is the typed, EMPTY registry for it: an entry renders
  only when approved and sourced (a registry reference, or a PubChem / ChEBI /
  UniProt URL). The record's identity table has no row for a fact it lacks.
- **Half-life, "dosing", "routes", clinical tabs, study cards with outcome
  badges, evidence-level dots** — the Tirzepatide reference carries all of
  these; the record keeps only what `content/overview` holds, in its own
  words, with its citations.
- **Tabs** — the record is one document with an index, not tabs: citation
  markers must land on a list that is on the page, and in-page search works.

**Also fixed on the way:**

- `--header-height` was 4rem at every width, but the header is two rows below
  40rem (138px). Every sticky/anchored element under it was hidden on phones
  — including the FAQ's sticky topic headings (pre-existing). The token now
  has a compact value (§ tokens.css).
- `/peptidos` question links were 20px targets packed 8px apart (axe
  `target-size` in English); now 44px rows.
- **Render time (owner report, 2026-09-23: "taking a lot of time to render").**
  `researchReferenceIndex()` (pre-existing) re-resolved every product's public
  overview for every reference — ~12,500 resolutions, ~1 s per call — and
  `lineIds()` (new) did the same per research line. The new pages called both
  several times per request, so dev renders took 1–6 s (the homepage 1.1 s).
  `publicOverview` is now memoised for the real registries (injected fixtures
  bypass the cache), and the reference index, research lines and glossary
  backlinks are computed once. Every page now renders in 40–270 ms in dev.
- `useUrlFilters` now sits on a shared `lib/useUrlSearch` hook, which the
  compendium uses too. Catalogue behaviour is unchanged.

**Hub redesign (2026-09-23, owner request).** The owner asked for the three
routes to move to the top and be "more appealing, dynamic and fun", and for
the whole hub to read more easily. The routes are now `PathPicker`: a WAI-ARIA
tablist of three tiles in the reader's own words, each opening a panel of
doors that carry a real count ("63 términos", "74 fuentes", "5 pasos"). The
compound path also offers the flagship records. Every panel is in the server
HTML (unselected ones `hidden`), arrows/Home/End move between tiles, and the
only motion is a small drawn glyph per tile (decorative tier) and a short
panel rise (shortened under reduced motion). The search stays once, in the
hero. The five counts became a linked readout band, areas became a tile grid
with the area mark and a size gauge, each research line has a bar sized by
its compound count, and notes and sources sit side by side (four newest
sources). Section numbers run 02–06.

**Verified:** all gates (EXIT=0; content 32,620 assertions incl. the new
glossary/record/line/identity invariants; output 418 HTML with the new
emitted-pages and no-dead-archive-links checks). Negative control: dosing
vocabulary in an approved glossary definition plus a dangling "see also"
failed `check:content` on exactly those two assertions. axe: 0 A/AA
violations on every new page at 375 and 1440, both locales. No horizontal
overflow at 375 or 320 on any new page, the hub included (its note list
used to overflow 17px at 320; it now renders unordered). Production (`next start`):
records for compounds without a profile, unknown records and unknown lines
are real 404s.

**Content the owner should read** (published on the same basis as the §8y
notes — definition-class vocabulary and NEOGEN practice, no claim about any
product): the 63 glossary definitions (`content/glossary/registry.ts`; demote
any to `owner-review` to hide it everywhere at once), and the page copy for the
hub routes, the handling reference and Start Here (`knowledge` in both
dictionaries).

**Content and data gaps (owner or sourcing):**

1. Molecular identity for any compound — a source per entry (see above).
2. Per-compound storage temperature and shelf life — need the document behind
   them (COA, supplier specification) before the handling page or a record
   can state one.
3. 23 compounds have no record today. Ten have profiles drafted in batch 6,
   waiting for the owner's scientific review; the other 13 have none by
   decision (§8j, §8ae). Until then they appear in the compendium with a
   dash and link to their product page.
4. Product types are all "Compuesto" except derived blends/solvents, because
   `CONFIRMED_TYPE` is empty; the record's "Tipo" row inherits that honesty.
5. Cold-chain determination (§6) — the handling page cannot say more until it
   exists.

## 8af. The live glass wears the stills' optics (2026-09-29)

Owner: the 3D vial's glass "ends up looking really milky and not reflect the
light well … how can we make it look like the renders". The stills are
three.js renders too, so the gap was configuration, measured on the live RETA
product page by changing its materials in place (A/B through
`__THREE_DEVTOOLS__`, no code), then fixed:

1. **Glass depth.** `VialModel` kept `thickness: 0.42` in local units, written
   for the 0.288-unit jar; V4 is 3.0 units, so the live glass had ~1/12 of the
   stills' optical depth, bent nothing and read as a flat grey sheet. The
   single biggest cause.
2. **Phones.** The compact tier swapped transmission for plain 40% alpha —
   literally frosted plastic. Real transmission now, at the half-resolution
   transmission pass phones already had. **Owner to test on a real phone**
   (frame rate, heat); the desktop GPU numbers do not answer it.
3. **Reflections.** The live room (`worldEnvironment.ts`, deleted) had nothing
   as bright as the stills' tall strips, which draw the white edge lines, and
   the glass reflected a third as strongly.
4. **Grade.** ACES at 0.62–0.72 greyed every white; Neutral at the rig's
   exposure, as the studio.

All four come from one shared module, `components/experience/studio/optics.ts`
(`studioEnvironment`, `finishMaterial`), and `WORLD_RIGS` in `rig.ts` —
CONVENTIONS §10. `StudioScene` was refactored onto it with no change to its
output: re-rendered RETA and GLOW stills match the committed ones to 0.58–0.60
/ 255 (JPEG noise).

Affects every live 3D scene: the homepage hero, the RETA sequence, the GLOW
and GHK-Cu moments, and the three flagship product pages. GLOW and GHK-Cu now
read amber and copper through the glass, as their stills do.

5. **The backlight card** (owner-approved the same day). Without it the hero and
   RETA sequence showed their saturated blue straight through the body. The
   stills' refraction-only light card (`backlightMaterial`, `refractionOnly`,
   `BACKLIGHT_DEPTH` in `optics.ts`) now also stands behind the live object:
   it follows the object's position, size and depth, never its rotation.

**Phone (owner test, 2026-09-29):** looks right, but loaded slowly and
stuttered slightly. Owner chose two of three remedies, both in `RetaCanvas`
and both phone-only (`tier === "compact"`):

- **Pixel ratio capped at 1.5** everywhere (the product page's presenter was
  2): ~44% fewer pixels through the glass on a 3× screen.
- **`PhoneFrameBudget`**: R3F's loop is replaced (`frameloop="never"`) by one
  that draws at most 30 frames a second and nothing while the canvas is off
  screen (a stage keeps its canvas mounted through a 40% margin, and it used
  to render there). Its clock runs only while it draws, so the turn does not
  jump on return. Measured (mobile Chrome, 3× screen): 30 draws/s on screen,
  0 off screen; desktop unchanged (55–60, and still 60 off screen).

Not taken: showing the still until the visitor touches the 3D (the load
itself is unchanged).

**The homepage handovers** (owner: still "pretty laggy" on a phone). Profiled:
one canvas at a time, rebuilt at every section, blocked the main thread for
180–250 ms at phone speed each time — shaders waiting to link (~70 ms at
desktop speed), the first glass pass (~50), the lighting map (~30), the
2048² label upload (33; 57 at phone speed), the vial's materials (~17).
Owner chose the cheaper fix (a shared canvas, or renders instead of 3D on
phones, remain open):

- **`Prewarm`** (`RetaCanvas`): the loop stays off until `compileAsync` has
  built every program in the background — twice, once with a render target
  bound, for the glass pass's variants. Stages get their canvas ~40% of a
  screen early, so the wait is off screen.
- **`preparedVial`** (`VialModel`): the finished vial is kept per model, rig
  and tier for the page and handed between canvases (R3F never disposes a
  `<primitive>`).
- **Phone labels at 1024** (`shrinkMap`), a quarter of the upload; fine print
  a touch softer only when enlarged.

Measured, 4× CPU throttle, 402 px phone: main-thread blocking across the
scroll 742 → ~260 ms; the visible freeze at each handover 183–250 → 67 ms.

**Then option 1 — one canvas for the homepage** (owner, 2026-09-30).
`StageHost` (mounted once in the homepage) renders a single `<Canvas>`
(`SharedCanvas`, lazy — three stays out of the initial payload) into a
container it owns, and moves that container into the slot of whichever stage
holds the grant. The hero, RETA and moment stages ask for it
(`stageHostStore`: `useHostedScene`) instead of mounting their own; each keeps
its poster until the canvas has drawn its scene, and the canvas stays hidden
in a new box until then. `RetaCanvas` was split into the canvas and
`StageScene` (grade, reflection map, lights, backdrop, vial, prewarm, phone
budget) so both share it; the product page keeps its own `RetaCanvas`.
Reflection maps are cached per renderer and rig, backlight cards per rig.

Measured (4× throttle, 402 px): long tasks while scrolling the homepage
0 ms (was 742, then ~260); no WebGL context is made after load. Each section
shows its poster until drawn: RETA 44 ms after the handover (the hero's
programs), GLOW and GHK-Cu ~200–270 ms on first visit (their own programs,
label and lighting map) — no freeze, but the poster→3D swap can be seen if
the box is already at the screen's edge. Verified in iOS 26.3 Safari and on
leaving and returning to the homepage; reduced motion still draws one frame.

**And the stages are prepared ahead** (owner, 2026-09-30). Stages announce
their scene as soon as they know their palette (`useHostedScene(…, show)`),
not only when granted. Once the canvas has drawn its first scene it prepares
every other announced scene at idle, one at a time, in a scene of its own
under the same renderer (`WarmUp` in `SharedCanvas`): model fetched and
parsed, vial prepared, reflection map prefiltered, programs compiled (screen
and glass pass), textures uploaded — then let go. Handover to drawn: GLOW
266 → ~60 ms, GHK-Cu ~200 → ~47 ms, RETA ~30–44 ms, each drawn while its box
was still off screen in every run; scrolling the homepage now has no long
task and no frame gap over 50 ms (4× throttle). The preparation adds no long
task at load. A stage reached mid-preparation is simply shown and its
preparation dropped, so a vial is never in two scenes at once.

**Fixes after the owner's test (2026-09-30)**: "the hero loads until you
scroll down to reta" (laptop), RETA "staggers a lot" and GLOW/GHK-Cu "some
angles look very pixely" (phone), and "it seems it hurt loading".

- **The hero had no vial** — on laptop and phone. The hero and the RETA
  scene share one prepared vial object (same model and rig), and preparing
  RETA ahead moved it into the hidden scene. `WarmUp` now builds a COPY
  (`VialModel detached`), which shares geometry, materials and textures.
  Probably most of the "hurt loading": the hero looked like it never loaded.
- **Preparation is lazy**: a stage is announced only within a screen and a
  half of the viewport (`useNear` in `stageHostStore`), so nothing extra is
  fetched or built while the page loads.
- **Phone resolution by pixel budget** (`stageDpr`, 550k device pixels per
  canvas, never under 1.5×, never over the screen): GLOW 1.5 → 2.74×, GHK-Cu
  1.5 → 2.99×, RETA 1.81×, hero unchanged at 1.5×. The small moment canvases
  had been stretched 2× (their glass pass 4×) on a 3× screen.
- **RETA on phones is see-through** (local backdrop + refraction ground, as
  the hero) and its canvas layer is no longer CSS-masked there; masking a
  live WebGL canvas makes the browser re-composite it every frame. Tablets
  keep the full-frame backdrop and the mask.

Measured: hero vial 1.0–1.5 s after navigation (it waits for idle by design;
LCP 84–484 ms); scrolling the homepage at 4× throttle: no long task;
handover to drawn 48–65 ms, off screen every time.

**No placeholders while the vial loads** (owner, 2026-09-30: "I don't like the
placeholders that take the spot before the render finishes loading"). The
homepage stages showed a drawn vial (RETA has no poster asset) or the
section's drawn plate for 1–1.5 s; now the spot is empty and the vial fades in
(450 ms; at once for reduced motion) when drawn. The drawing remains only for
a device without WebGL. The studio stills were not used instead: they are
photographs with their own set, and would have jumped to the 3D's pose.
Measured: no stand-in at any point of the load, vial fully in by ~1.5 s,
layout shift 0 across load and a full scroll (laptop and phone). The
flagship product pages now stand in with the studio vial itself (§8ag).

**RETA section on phones holds still** (owner: the zoom-in "makes it laggy"):
the compact sequence track is now the presented pose only — no arrival from
far and small — while the vial still turns and the rim still breathes.

**Safari navigation bug, found through the spike and fixed site-wide.**
`motion.css` smooth-scrolls `html:focus-within`, and Next 16 no longer turns
that off for its scroll-to-top unless `<html data-scroll-behavior="smooth">`
is set. In Safari a new page therefore painted at the old page's scroll
position and glided up. `app/[locale]/layout.tsx` now sets the attribute;
in-page anchors stay smooth. Verified in iOS 26.3 Safari (simulator).

## 8ak. Flagship idea #3: the world comes out of the product (2026-10-01, permanent since 2026-10-05)

**Status: approved directionally by the owner (2026-10-02: "I like the
result. Preserve it"); RETA only, NOT committed.** **Superseded: committed, and permanent since 2026-10-05 (§8aw).** Do not extend it to GLOW or
GHK-Cu, or anywhere else, until the owner says.

**The brief (owner, 2026-10-01), condensed.** #1 established that the
specimen persists across surfaces; #2 that it can become information; #3 that
it can transform its environment — "the product doesn't enter a world, the
product creates its world." The owner wants one continuous causal sequence
(catalogue → specimen leaves the card → the environment responds during
travel → it lands → the RETA world finishes forming → Quiet Mode), with no
seam where "the page transition ends and the RETA animation begins". RETA's
vocabulary: precision, measurement, calibration, controlled light, technical
instrumentation, "a beautifully engineered scientific instrument waking up
around a specimen". Explicitly refused: a literal circle expanding from the
vial, generic HUD, scanning lines, neon grids, particles, glowing borders,
sci-fi overlays, decorative data; scroll hijacking; fake delays; unsupported
specification data. Direct entry gets a restrained initialization of its own,
never a fake catalogue flight. Reduced motion and accessibility preserved.
The owner allowed Motion / Motion+ / `motion/three` if they materially help.
This is an owner-directed exception to "worlds physically transforming the
interface" being deferred to V2 (CONVENTIONS §11).

**What was built (a "calibration").** `config/worlds.ts` gives RETA
`formation: "calibration"`; `components/product/formation.ts` decides the
arrival (`specimen` after a card tap, `direct` otherwise) and measures where
the light starts; the motion is CSS in `ProductStage.module.css`
("Formation") plus one rule in `vial-transition.css`.

- After a card tap, RETA's world no longer opens as a circle (GLOW and
  GHK-Cu still do): the store dims evenly, and the world's light — its
  atmosphere, made an element — leaves the card with the vial, gathered round
  it, on the flight's own curve. The page's type waits for the dark
  (`html[data-world-forming]`).
- As the vial lands, the instrument is projected from the specimen's axes:
  each frame edge grows from its midpoint, the column rule from the vial's
  height, the caption rail from its axis; the registration marks lock at the
  corners; the graduations spread to their pitch; the light rises off the vial
  into its resting wash; the ghosted name is exposed as it passes.
- The canvas stays unmounted until the light's animation ends (~1.7 s after
  the tap), so its boot never shares a frame with motion; the stand-in is the
  live vial's first frame, so the only visible effect is that the vial starts
  to turn once the instrument is complete.
- Direct entry: the same projection, shorter, from the first paint
  (server-rendered, no JavaScript needed); the light warms in place.
- Only `transform` and `opacity` move. No new dependency: Motion+'s easing
  generator supplied two springs, baked into CSS `linear()`.
- Also fixed on the way, for all three flagships: while the canvas booted, the
  media well drew the world's interior material study (RETA's graticule)
  behind the stand-in, which then vanished under the live vial.

Evaluated on a production build in headless Chrome, at 1440×900 and 390×844,
from the catalogue grid, the phone strip and by direct URL; reduced motion;
GLOW's circle unchanged; at 4× CPU throttle on the phone there is no long task
between the flight's start and the formation's end.

## 8bk. The ready items: D7, D10, D11 (2026-10-13)

The three `LAUNCH_PLAN.md` development items that needed no decision.

- **D7 — inventory adjust is idempotent under concurrency.** The Postgres
  adapter now takes the stock row lock BEFORE asking whether the form's movement
  id was already recorded, so a double-submitted stock form applies once. A
  SKU's first count has no row to lock; two overlapping first counts write the
  same absolute number and keep one ledger row. PGlite cannot run two
  transactions at once, so `check:operations` guards the order at its source,
  proven with a negative control (the old order fails it).
- **D10 — `GET /api/health`** for uptime monitoring: 200 or 503, storage kind,
  database reachability (3-second limit), the newest recorded migration, and
  payment availability; nothing else (`OPERATIONS.md` §11a). Checked on a
  production build against a local Postgres: 200 with
  `schema: "003_rate_limits.sql"`; database stopped → 503 `unreachable`.
- **D11 — migration tracking.** `neogen_schema_migrations` records each applied
  file with its checksum; 001–003 stay re-runnable, later files run once and
  refuse edits; each file and its record commit together. `db:migrate` prefers
  `DATABASE_URL_UNPOOLED`. Rehearsed against a database migrated the old way
  (as Neon `staging` is): the first tracked run re-applied 001–003 safely and
  recorded them, the second skipped all three. 377 `check:operations`
  assertions.

**Owner step.** Re-run `npm run db:migrate` once on Neon `staging` (same
hidden-prompt command) so it starts recording; `main` records from its first
run (`LAUNCH_PLAN.md` C3). Optionally point an uptime monitor at
`/api/health` (C9).

## 8bj. Audits, analyses and the launch plan (2026-10-07 → 10-12)

Work done in conversation that changed no code, recorded here so it is not
re-derived. The live list of what is left is `docs/LAUNCH_PLAN.md`.

**Ecommerce-readiness audit (2026-10-07).** Every subsystem was rated on code,
configuration and operability. Code was largely complete; nothing was
configured or deployed. Top blockers: lawful sale and processor acceptance; no
approved legal texts; no shipping price below MX$10,000 (84 of 147 variants);
nothing deployed (database, email, domain, credentials); no stock counts, no
email, and draft injectable label art on public assets. Its recommended order
(gate → accounts → staging infrastructure → commerce completion → operations
data → testing → launch) is what happened next: staging, the sandbox walk, the
reconcile job, throttling, the CSP and the order lookup closed its Phase 2 and
part of Phase 3. Its remaining items are carried into `LAUNCH_PLAN.md`.

**Secrets hygiene (2026-10-07).** Two stray lines were removed from
`.env.example`. A pattern scan of all commits on every ref, and of the working
tree, found no real credential ever committed: the only matches are fixture
values in `scripts/check-commerce.mjs` and `scripts/check-payments.mjs`
(fixture words, an `example` host). `.env.local` and `references/private/`
were never tracked. Nothing needed rotating. `.gitignore` now ignores every
`.env*` file except `.env.example`, and `.vercel/` (`67f4977`).

**Order certificates — architecture, not built (2026-10-07).** After the owner
clarified that certificates are the supplier's and belong to an order after
purchase (§5), the analysis found the public evidence system (`DOCUMENTS`,
`LOTS`, files under `public/`) is the wrong home: it is per product,
world-readable, edited in code, and lot assignment closes at dispatch. The
recommended design, all inside orders and operations:

- an order-certificate record (line, file name, size, type, content hash, who,
  when), with an audit event, stored as Postgres `bytea` in a new migration
  (object storage later, if volume grows);
- "attach certificate" per line on `/ops/pedidos/[id]`, PDF only, size and
  content checks, allowed on any paid order including after dispatch, with a
  three-point operator checklist (matches the product, strength and batch
  shipped; no supplier identity, contacts, pricing or terms; nothing NEOGEN
  restates as its own claim);
- a customer download route gated exactly like the status page (owner cookie
  or signed link — after §8bi, not the tracking cookie unless the owner
  decides otherwise), `private, no-store`, as an attachment, shown only while
  the order is paid; per-document retraction.

Open: shown as received (issuing lab named) or redacted only (`LAUNCH_PLAN.md`
B9, D5).

**Neon review (2026-10-08).** Runtime reads only `DATABASE_URL`, which should
be the pooled string (the code uses no session state). Migrations should run
with the direct (unpooled) URL mapped onto `DATABASE_URL` for one process — the
hidden-prompt command used on 2026-10-11. Migrations are idempotent and
untracked; the first non-idempotent one needs a tracking table
(`LAUNCH_PLAN.md` D11). PGlite showed no SQL divergence but cannot exercise
real concurrency; it hid one real defect, the inventory `adjust` checking its
idempotency key before taking the row lock (D7, still open). Preview and
Production were isolated onto separate Neon branches before any real data
existed, as recommended. Vercel returns `[SENSITIVE]` placeholders for the
integration's variables, so `vercel env pull` cannot supply a working
connection string; enter it by hand, hidden.

**Preview operations notes.** Preview's `OPS_ACCOUNTS` once differed from the
local one (re-pasted by the owner); the console worked after. Pasting a Neon
connection string with quotes or a `psql`/`DATABASE_URL=` prefix makes `pg`
fall back to host `base` (`ENOTFOUND base`); the hidden-prompt command given to the owner strips those. The `pg` driver logs a deprecation warning at error level for
`sslmode=require` (`LAUNCH_PLAN.md` C8).

## 8bi. "Rastrear mi pedido", and signed order cookies (2026-10-12)

Owner decision (2026-10-11): both ways in — the signed link in the order's
emails (already built, waits on an email provider) and an order-number-plus-email
lookup. Details: `docs/OPERATIONS.md` §8.

- **Fixed first, a real exposure.** The ownership cookie that opens a
  confirmation (name, phone, street address) was a plain list of order
  numbers, so anyone could write it by hand for an order number they had seen
  — on a packing slip, a screenshot, read over the phone. Each id now carries an
  HMAC proof from `ORDER_ACCESS_SECRET`; a hand-written cookie opens nothing.
  A production build without that secret takes no payments.
- **`/{locale}/rastrear`.** Order number (as typed) and email, throttled per
  address and per order number, one answer for a missing order and a wrong
  email. A match grants a separate, signed, view-only cookie: the status page
  only — steps, carrier, tracking, items — with no postal code and no payment
  action; never the confirmation.
- **Links in:** footer "Ayuda" (only while commerce is on) and the status
  page's "not found" screen. Both dictionaries.
- **Verified** on a production build with a seeded Postgres: a wrong email
  answered generically with the typed values kept; the right one (different
  case, no `NG-`) opened the status page without postal code or street; the
  tracker could not open the confirmation; a hand-written ownership cookie
  opened neither page; a signed email link opened both, with postal code; the
  sixth guess on one order number was throttled; no overflow on a phone. 368
  `check:operations` assertions.

**Owner notes.** `ORDER_ACCESS_SECRET` must be set in Production before payments
open there (it already is on Preview). Test orders placed on Preview before
this deploy will show "not found" in the browser that placed them (their
cookie has no proof); that is expected.

## 8bh. Security hardening (2026-10-09)

Owner-sequenced after the stuck-payment reconcile; the "Rastrear mi pedido" page
comes next (§8bf). Details: `docs/OPERATIONS.md` §3 (access), §10a (rate limits
and headers), §11 (schema).

- **Shared rate limits** (`src/server/security/rateLimit.ts`). Fixed-window
  counters in Postgres (`neogen_rate_limits`, migration **003**), in memory
  without `DATABASE_URL`. Keys are `rule:sha256`, never an address or a name.
  Rules: operator sign-in 5 failures / 15 min per name and per address (was
  per-instance memory); card attempts 6 / 15 min per order and 15 per address;
  order placement 10 / hour per address; Atlas 8 / 10 min (was per-instance);
  CSP reports 30 / 10 min. The address is Vercel's `x-vercel-forwarded-for`,
  which the platform sets and clients cannot spoof. **Fails open, loudly**:
  an unreachable store allows the request and logs
  `security.rate_limit_unavailable`, so a deploy before the migration degrades
  protection, never checkout.
- **Customer copy:** a throttled card attempt says so ("no se realizó ningún
  cargo"); a throttled order placement returns to the review step with a notice.
  Both dictionaries.
- **Headers** (`src/config/securityHeaders.ts`, via `next.config.ts`): HSTS (no
  `includeSubDomains`/`preload` — an owner decision for the domain), `nosniff`,
  `X-Frame-Options: DENY`, Permissions-Policy, Referrer-Policy, no
  `X-Powered-By`. CSP in three layers: a baseline that cannot break a page
  (`object-src`, `base-uri`, `frame-ancestors`) enforced everywhere; the full
  storefront policy, first **report-only** because Mercado Pago publishes no
  list of the hosts its card fields need, enforced after the Preview round
  below; the console's first-party policy enforced.
  Reports go to `POST /api/csp-report`, logged as `security.csp_violation`
  with the directive and blocked host only.
- **Verified locally** on a production build with a real Postgres engine: the
  headers per surface; the lockout locking on the sixth attempt with hashed rows
  in the table; Atlas refusing the ninth request; the report endpoint logging a
  host and never a query. A report-only sweep caught the 3D viewer's `blob:`
  texture fetches, now allowed; afterwards no page reported a violation and the
  console worked under its enforced policy. 352 `check:operations` assertions.

**Preview round (2026-10-11).** Migration 003 applied to Neon `staging` by the
owner. A sandbox card payment reported one Mercado Pago host,
`www.mercadolivre.com` (img-src), now in the policy's Mercado Pago family, and
Vercel's Preview toolbar (`vercel.live`), now allowed only in Preview builds
(`VERCEL_ENV=preview`), following Vercel's CSP guidance. The storefront policy
is then **enforced** (`STOREFRONT_ENFORCED = true`) and still reports; checked
on a production build: pages and the 3D vials render, nothing blocked.

**Owner steps.** (1) Confirm with one more sandbox card payment on Preview that
the card fields load and no `security.csp_violation` names a Mercado Pago host.
(2) `npm run db:migrate` against Neon `main` before Production. (3) Optional:
`sslmode=verify-full` instead of `require` in the Neon URLs silences the `pg`
driver's deprecation warning (logged at error level) and keeps today's
behaviour after its next major version.
**Not exercised at runtime:** the card-attempt and order-placement limits
(they need a configured processor; covered by the limiter's tests).

## 8bg. Operations console redesign (2026-10-09, `fcccc3e`)

Presentation only; server actions, domain, payments, inventory and auth were
not touched. Order views grouped by what an operator does (attention · prepare
and ship · in transit · completed, with payment records on a quieter row; a
selector on a phone); each row says why it needs attention or its next step.
The order page leads with a four-step lifecycle and one "Qué sigue" block; every
action states its consequences (reversible, money, customer notice, stock);
payment results and history read in words, raw codes folded under "Detalle
técnico"; the result of an action stays pinned at the top of the window.
Inventory and Mensajes gained status bands and plain-language rows. Also fixed:
the external-reference `pattern` attribute was an invalid regular expression in
current browsers.

## 8bf. Staging validated on the sandbox, and the first fix batch (2026-10-08)

**Environment (per the owner).** Vercel Preview runs the `staging` branch against
the Neon `staging` database; Production is Neon `main`, with no Mercado Pago
credentials and commerce off. Preview has the four Mercado Pago TEST variables,
`NEXT_PUBLIC_COMMERCE_ENABLED=true`, and the operations console
(`OPS_ACCOUNTS`, `OPS_SESSION_SECRET`, `ORDER_ACCESS_SECRET`). Preview is behind
Vercel Authentication, so Mercado Pago's webhook cannot reach it yet.

**Walked through by the owner on staging, and confirmed against Mercado Pago's
own order records** (`GET /v1/orders/{id}` with the test token): an approved
payment (`processed/accredited`), a decline followed by a retry that went
pending (`processing/in_process`), a stuck-payment attention flag after 30
minutes, the research-use acknowledgement saved with each order and shown on
the confirmation, a stock-tracked SKU (a hold, a refusal for lack of stock
before any charge and with no processor order created, a release on cancel),
cancel plus a full refund (`refunded/refunded`, confirmed by the processor,
stock released), and the full lifecycle: preparing, ready, a manual shipment
with tracking, and the customer's status page at each step. Every NEOGEN order
number matched the `external_reference` and the `10900.00` amount at the
processor.

**Not yet exercised:** webhook settlement (needs the Vercel Protection Bypass for
Automation on the notification URL, then "Simulate notification"); email
delivery and the signed order link (no provider; the console's message preview
omits the link by design, because it is a credential); orders below MX$10,000
(still cannot be totalled); lot assignment (the lot registry is in code and
empty).

**Fixed in the first batch (no storefront design change):**

- **Receipt time zone.** A server formats in UTC, so the confirmation printed an
  8:07 p. m. order as "9 de octubre a las 2:07 a. m.", a different day from the
  status page. Every customer-facing `Intl.DateTimeFormat` now uses
  `siteConfig.market.timeZone` (`America/Mexico_City`). `check:checkout` scans for
  any that does not, with a negative control.
- **`/ops` payment date** now shows when the order reached its CURRENT state
  (refunded shows the refund time, not the time it was first paid).
- **`/ops` history** no longer says the processor answered an attempt that
  NEOGEN refused for lack of stock ("Sin existencias: no se envió al
  procesador"); the attempt row reads "Intento de pago".
- **Tracking URL error** now says what is required: `https://` and a full domain.
  The rule never accepted a host without a dot, which the old message did not
  say.
- **Stock form hint** says "Conteo" sets the total and "Ajuste" adds or subtracts.

**Second batch: the stuck-payment reconcile (2026-10-08).** The pending test
order stayed "Procesando" indefinitely with the webhook blocked, which is what
production would do if a webhook were ever lost. `reconcileOrder` (extracted
from `refreshPayment`, unchanged for page renders) asks the provider and applies
its answer through the webhook's own path; `reconcileInFlight` runs it over the
in-flight orders (`OrderQuery` gained `payment` and `updatedBefore` filters in
both repositories); `GET /api/cron/reconcile-payments` runs it on a schedule,
closed without `CRON_SECRET`; the order page has "Revisar con el procesador".
Never invents an outcome: a payment the provider still calls processing stays
as it is, stock held. Details and the Hobby/production-only limits:
`docs/OPERATIONS.md` §9a. New env var: `CRON_SECRET` (Production).

**Behaviours confirmed as designed, worth knowing.** A paid order that predates a
SKU's first count claims a unit the first time it changes, so counts are best
entered before orders arrive. "Conteo (cantidad total)" never adds.

**Roadmap idea (owner, 2026-10-08): a "Rastrear mi pedido" page on the site.**
There are no customer accounts, and the order reference alone must never open an
order. Two safe shapes: (a) order number plus the email used, answering
identically whether or not the order exists, throttled, and showing only a
minimal status (headline, steps, tracking number and link, never the address or
phone); (b) an emailed signed link, which needs the email provider. Either comes
after checkout throttling. An owner decision between them is pending.

## 8be. UX/UI polish pass (2026-10-07; first Vercel Preview candidate, 2026-10-08)

Owner brief (while the owner handles credentials and external setup): six
polish items on the existing site, no redesign, no payment/integration work.

**Status (2026-10-08).** Prepared as the first Vercel Preview candidate, to
be committed on a `staging` branch and not merged to `main` until the owner
has reviewed the preview. Per the owner, Vercel Production resolves to the
Neon `main` branch and Vercel Preview to the Neon `staging` branch, and
migrations 001 and 002 have been applied to `staging` twice with the eight
expected tables. The fixes dated 2026-10-08 below were made after the
polish pass was first verified.

- **Homepage seams** (`home/SectionSeam`): where RETA, GLOW and GHK-Cu give
  way to paper, the world's ground reaches into the next section and lifts as
  the boundary rises (CSS view timeline, opacity only, cinematic tier; none
  under reduced motion or without scroll timelines). Tried into the worlds as
  well: a paper veil over a dark world read as fog, and the entry edge with
  its accent rule is settled (DEFERRED_POLISH), so arrivals are unchanged.
- **Travelling between places, and flagship arrivals** (`home/Passage`;
  owner, same day, over three rounds: "feels like we are travelling to
  another section"; "a tiny bit repetitive … I like the first use of it a
  lot"; "Tres Mundos was fine as it was … make the transitions into the
  flagships more unique to each, GLOW could be a little dim while going into
  it just to then BRIGHTEN up"). The sections after the hero are layers.
  LEAVING: `travel` (lags the scroll 32vh / 24vh phone and sinks into shade
  while the next slides over it, over its whole exit) into Tres Mundos and
  into GHK-Cu; `dusk` (dims only, from `exit 15%`) behind RETA and before
  GLOW. ARRIVING, each flagship in its own character: RETA (precision) — a
  RETA-blue hairline with end ticks opens from the centre across its edge
  like a caliper; GLOW (light) — the world arrives under its own void and
  brightens as it fills the window, a warm bloom cresting once; GHK-Cu
  (material) — a burnished copper band sweeps across the plate. Round 4
  (owner: GLOW "dims down when it covers the whole screen", "RETA doesn't
  have a transition"): arrivals are timed in window lengths (`cover 0vh …
100vh`), not shares of the section — on a phone a world is several windows
  tall; GLOW is unlit while it rises, lights as its top crosses the upper
  half, then blooms; RETA also arrives on a RETA-blue calibration grid that
  tightens into register and fades; dusks start at `exit 0%`. CSS view
  timelines, transform + opacity (+ a screen blend), cinematic tier. The
  arrival layers sit at `--z-content + 1` (world titles are at
  `--z-content`). TRANSLATION ONLY, NEVER A SCALE on a passage: it changed
  the box the shared 3D canvas measures and RETA's vial was not redrawn on
  the way back up (found in headless Chrome). Seams still lift out of each
  world.
- **Duplicate view-transition names on the catalogue (pre-existing,
  fixed 2026-10-08)**: grid RETA → back → strip RETA logged four console
  errors ("two <ViewTransition name="vt-specimen-reta">", and `vt-world-`).
  Not a real duplicate: React (dev) registers a boundary's name on mount and
  unregisters it on unmount BY ITS NAME THEN, so a card renamed to `auto`
  when it lost the arm stayed registered under the old name all visit.
  `useReleaseKey` (`vial-transition/armed.ts`) remounts a boundary when it
  gives its name up — never when it takes one, so the tapped card's picture
  is untouched at the snapshot. Applied in `SpecimenLayers` and to
  `ProductCard`'s drawn plate. Verified: 8 taps across RETA/GLOW/GHK-Cu,
  grid and strip, in mixed order: 8 transitions, none skipped, 0 errors.
  Remaining console noise is three.js's own `THREE.Clock` deprecation
  warning (library, pre-existing).
- **Hero handoff vs passages (regression, fixed)**: `HeroHandoff` measured
  "Explora NEOGEN" with on-screen boxes; measured while the gateway's
  passage was receding (a reload restored mid-page, fonts, a resize), the
  landing was off by the recede and the name kept travelling past its title.
  It now holds animated ancestors still for the instant it measures.
  Verified: fresh load and mid-page reload trace the same path and land on
  the title (1440 and phone).
- **3D stage backdrop seam (pre-existing, fixed)**: on a phone the homepage
  stages use the `local` backdrop card (3.6 × 4.4 units), wider than the
  phone's stage canvas, so its light was cut off at the canvas's sides — a
  visible box behind GLOW's and GHK-Cu's vials (owner screenshot); its
  falloff also used a darker world tint that shaded GHK-Cu's copper bands.
  `Backdrop` now fits the card inside the frame at its depth and fades light
  only, to nothing. Measured: the step across the canvas edge equals the
  page gradient's own over the same 8px (GLOW 6/6, GHK-Cu 3/4 levels). The
  hero uses the same card.
- **Section 05 (Evidencia)**: the evidence structure takes the larger column
  (4fr/7fr), figures at `--text-5xl`, strips 2.75–4.75rem tall, wider marks,
  larger readout. Same data, same interaction.
- **Catalogue search** (`StoreSearch`): while a query is typed the masthead
  marks itself `data-searching` (`SearchAware`) — signature strip, "ver todo"
  and the collection heading step aside; wide, the conditions of sale move
  beside the field; below 64rem they are hidden until the search is cleared
  (the RUO line stays on every PDP, the bag and the footer — owner may want
  to review this). The first character scrolls the field to the top only if
  the results would start out of sight (a phone with its keyboard up). A
  query-only miss names the query (`emptySearch`, `clearSearch`).
- **Documentation copy**: the PDP quality record, its "En inspección"
  counter (policy instead of "Documentos públicos 00"), the homepage RETA
  fact, /peptidos, the FAQ (COA and certification answers), the COA note,
  the handling reference and the Research Quick Record now say certificates
  and validation are available on request after purchase. Storage-condition
  copy (genuinely unpublished data) unchanged. Atlas copy (frozen, hidden)
  unchanged.
- **Spec ribbon lockup**: short panels used one "drifting" logo that landed
  straddling the vial's axis — the mark cut by the page edge on most
  products. Now two lockups turn with the band (the visibility test was twice
  as strict as the geometry); a crossfade `handover` only where a panel is
  too short for that window (tall, narrow screens). README updated.
- **Simple Effects content (owner, 2026-10-07)**: all 75 entries were
  rewritten through the editor's import and re-approved in one operation
  (every `updatedAt` is the same instant, `updatedBy` is the owner, each
  entry's revision advanced, all 75 remain `approved`). The change is to the
  published sentences only: the vocabulary, the statuses and the editor are
  unchanged, and `check:effects` passes (75 publishable). The owner's text is
  not edited here.
- **Housekeeping**: `.gitignore` now ignores every `.env*` file (local,
  pulled from Vercel, backups) and un-ignores `.env.example`, which stays
  the one tracked template, plus `.vercel/`; the earlier per-name env rules
  were subsumed and removed.

Verified: `npm run check` (all gates, build, output) passed; axe 0 and no
overflow at 375 and 1280 on the catalogue (searching and empty), home, a PDP,
FAQ and a compound record; the ribbon frame-by-frame (slowed clock) on
BPC157, AOD9604 (handover) and RETA; upright on a phone.

## 8bd. Simple Effects — the owner-authored comprehension layer (2026-10-06)

Owner direction: stop the effect-evidence research (it had only begun, in
the session's scratchpad; nothing reached the repository) and build an
**editorial** layer instead. Simple tags and one plain sentence per
product, written by the owner (by hand or from any AI tool), published only
once the owner approves it. Architecture only: **no descriptions written,
nothing approved, nothing researched.** Follow-ups the same day (owner): the scientific/regulatory review fields and
the reset-on-edit were removed, and content warnings were made advisory
only — approval is the owner's call.

- **Model**: `content/effects/types.ts`. Per product: status
  (draft/review/approved), tag ids, ES/EN description, internal notes, source (manual/import), revision, last
  edit and editor. A controlled tag vocabulary with ES/EN labels, seeded
  with the owner's 14 example words and grown to 21 when the content was
  imported (below).
- **Persistence**: `content/effects/simple-effects.json`, written by the
  console through `server/effects/store.ts` (atomic, serialized,
  revision-checked), versioned by git, read by the site at build time. Not
  the order database (no commerce coupling). A deployed copy is read-only.
- **Editor**: `/ops/contenido/efectos` (list, product editor with live
  warnings and a preview built from the public components, import, export,
  tag vocabulary). OPERATIONS §3.1.
- **Rules** (`content/effects/rules.ts`): **the editor warns, the owner
  decides.** Dosing/administration wording, personal recommendations, strong
  effect verbs and treatment verbs are advisory warnings, shown before
  approval; they never block saving, approving, rendering or importing.
  Approval needs only both languages and known tags. Approved copy stays
  approved when re-worded. Imports always land as drafts. "Simple Effects
  warnings are advisory editorial signals. They never determine publication
  eligibility. Publication is an explicit owner decision."
- **Public**: `publicSimpleEffects(slug, locale)` → `SimpleEffects` on the
  catalogue card, PDP, Vista rápida and record head. Built empty (0 of 418
  prerendered pages contained the component); populated the same day.
- **Separate from the science**: the layer imports nothing from the
  scientific record, Areas or research lines, and they import nothing from
  it; search never reads it (`check:effects`; 264 assertions at commit).
- **StudiedFor (Batch 7) stays in owner-review.** Batch 6 is untouched.

**Populated (owner, same day).** The owner's externally drafted JSON
(`docs/reviews/simple-effects-import.json`, 85 rows) was normalised for tags
only — `TISSUES` → `TISSUE` in 5 rows; no wording touched — and the
vocabulary grew from 14 to 21 tags (hormonas, cognición, longevidad,
metabolismo, salud sexual, inmunidad, estrés). The owner imported it: 75
entries as drafts, 10 products left empty (dermorphin, adipotide-fttp,
slu-pp-332, both lipo-c, lemon-bottle, super-human-blend and the three
waters — the owner's file had no sentence for them). The owner then approved
all 75; that state is what `48ce261` committed. `check:effects` reports the
current count.

The wording is the owner's, drafted outside this repository and approved
without a claims review, by explicit owner decision (CONVENTIONS §20.14).
It is not part of the scientific record and was not checked against it.

**Bulk status** (owner request): the list page selects rows (or the whole
view) and sets "Aprobado" or "Borrador" on all of them at once
(`applyBulkStatus`, `bulkStatusAction`). Only the status changes; each entry
passes the same structural gate as a single save, and one that fails is left
as it was and named in the summary. Warnings never skip an entry.

Approval does not reach customers until the file is committed and the site
rebuilt.

## 8bc. Comprehension — what each compound is studied for (2026-10-06)

Owner brief: first-time users opened a product and asked "what does this
actually do?". A **content comprehension** pass, not a design pass: one
plain-language sentence per compound answering "what is this generally
studied for?" — never "what should I take this for?". UX/UI stays frozen
(§8bb); only the layout needed to hold one sentence was touched.

**Model — `StudiedFor`** (`content/overview/types.ts`, registry
`content/overview/studiedFor.ts`, rules `content/overview/plainLanguage.ts`).
One canonical entry per slug, derived copy whose only lineage is sourced
science. Every idea in the sentence is a _concept_: the words the sentence
uses, the approved statement (same product) it restates, and the verbatim
words of that statement it restates them from, per language. Every word left
once the concepts are removed must belong to a closed framing list
("studied", "in", "and"…). `publicStudiedFor` renders it only when it is
approved, breaks no rule, and every statement it rests on renders in both
languages; its references are those statements' references. Review switch:
`BATCH_7_PLAIN_SUMMARIES` in `content/review.ts` — **approved by the owner on
2027-01-01, for Research only** (§8cq). Before that it was back in
`owner-review` (owner, 2026-10-06): nothing renders until the wording concerns
below are read. The surfaces are wired, but while the batch is held they read exactly as
before.

**Owner follow-up (2026-10-06): an effect-first layer.** The owner found the
sentences still read like simplified abstracts and asked for a shorter layer
above them: everyday tags plus one effect-first line, worded by a fixed
claim-strength grammar (A direct · B qualified · C research topic · D none).
Candidate copy for all 62 compounds, with sources and "NOT supported"
boundaries, is in `docs/reviews/effect-layer-candidates.md` (A 7 · B 6 ·
C 43 · D 6). **Not implemented, not approved.** It needs the owner's wording
review and three decisions (legal review of class A outcome lines; when tags
show on preclinical products; Dermorphin and Melanotan 2).

**Coverage (85 published products).**

- **30 specific** — a concrete subject of study with its model: Semaglutide,
  Tirzepatide, RETA, Cagrilintide, Survodutide, Mazdutide, Tesamorelin,
  AOD9604, Adipotide, L-carnitine, B12, BPC-157, TB-500, GHK-Cu, Thymosin
  α-1, KPV, ARA-290, LL-37, Melanotan 1, CJC-1295 with DAC, GHRP-2, HCG,
  Kisspeptin-10, PT-141, Oxytocin, VIP, NAD+, Glutathione, Melatonin,
  Cerebrolysin.
- **32 general** — what kind of compound it is, one narrow study, or a
  blend's components: the two BPC+TB blends, GLOW, KLOW, Melanotan 2, MGF,
  PEG-MGF, IGF-1 LR3, HGH Fragment 176-191, 5-amino-1MQ, SLU-PP-332,
  Ipamorelin, Sermorelin, Hexarelin, GHRP-6, CJC-1295 without DAC,
  CJC-1295 + Ipamorelin, Thymalin, AHK-Cu, GDF-8, ACE-031, MOTS-c, Humanin,
  SS-31, FOXO4-DRI, Epithalon, P21, Dihexa, Selank, Semax, Selank+Semax,
  Dermorphin.
- **23 with no summary, and no fallback sentence** — Batch 6, still in owner
  review and untouched (PE-22-28, DSIP, Follistatin 344, HMG, Gonadorelin,
  Pinealon, Vesugen, Cortagen, Cardiogen, Cartalax); no approved literature
  (Crystagen, SNAP-8, Adamax ×2, Lipo-C ×2, Lemon Bottle, Relaxation PM,
  SUPER Human Blend, Healthy Hair Skin Nails Blend); supplies (sterile,
  bacteriostatic and amino-acid water).

**Where it renders when approved — one source, four surfaces, verified identical.**
Catalogue card face (under the name; clamped to three lines, four on a
phone's two-up card); PDP (`CommercePanel`, under the name, before the
composition and the price — Add to bag still lands inside 1440×900); Vista
rápida (the first line of Resumen, before "Lo que describe la fuente"); the
record (the head's lede, after its purpose line). Resumen científico on the
PDP is unchanged. Not added to search (catalogue or research index) — that
would match a reader's goal to compounds — nor to the list view or the
research index rows (dense tables; the opened row is Vista rápida).

**Writing rule found by testing.** The first draft opened with identity ("A
compound acting on two receptors, …"); at the card's clamp a newcomer saw
only that. Every summary now opens with _what was studied, and in what_
("Studied in clinical trials for its effects on body weight…"), model before
topic, identity after — so the clamp shortens a sentence but never
strengthens it. Re-tested on 26 sampled cards, ES and EN, 1440 and 390: each
face names the subject of study before it cuts.

**Validation added (`check:content`, 37,195 assertions).** Fixtures prove a
summary is refused for: an untraced word (in either language — and the other
language with it), a quote not in its statement, an unknown statement, a
withdrawn statement or source, unapproved status, a non-science lineage,
filing as a statement, marketing vocabulary (`promotionalTermIn`), dosing
vocabulary, no research frame, differing numbers between languages, more than
35 words. The registry: every summary belongs to a published product,
renders in both languages with sources, is not a copy of a statement, and no
product without an approved statement has one. Forbidden-term rules
unchanged.

**For a scientific reader first** (the checks prove traceability, not that a
plain word is a fair translation):

1. HbA1c → "blood sugar" (Semaglutide, Tirzepatide, RETA, Mazdutide).
2. Melanotan 1: "a disease in which light causes painful skin reactions" for
   "severe photodermatosis with acute phototoxicity".
3. HGH Fragment 176-191: "based on the region of growth hormone linked to fat
   breakdown" — the sources study AOD9604 (177–191 + Tyr), not this fragment.
4. 5-amino-1MQ: "inhibitors of this enzyme were studied" — the cited work
   used methylquinolinium analogues and "a potent NNMT inhibitor".
5. LL-37: the rising and falling levels are of hCAP18, its parent protein
   ("the protein it comes from").
6. Epithalon: "(the ends of chromosomes)" is the one gloss that is a
   definition rather than a restatement.
7. Semax / Selank+Semax: "the hormone ACTH" — "hormone" is not in the
   statement.
8. SS-31: "a fat molecule" for phospholipid; GHK-Cu: "naturally present in
   human blood" for plasma, "copper-binding" for "proposed to act as a
   complex with copper".
9. FOXO4-DRI: "remove senescent cells" for targeted apoptosis. Separately,
   the _approved statement_ says "chemotoxic damage" in EN and "daño por
   quimioterapia" in ES — a parity gap in Batch 5, not introduced here; the
   summary says "toxic damage" in both.
10. Dermorphin: accurate, but an opioid in rat overdose research on a shop
    card is an owner decision.
11. Cerebrolysin (ES): "ictus" is the statement's word; Mexican readers more
    often say "evento vascular cerebral" or "embolia".

**Gates.** `npm run check` (lint, typecheck, every content gate, build,
check:output). axe: clean on the catalogue (ES/EN), standard, flagship and
no-summary PDPs, the record and an area page at 1440 and 390. With a Vista
rápida open in the research index, axe reports contrast on the _other_ rows —
the existing deliberate 0.4 dimming (focus mode), not this pass. No page
errors.

## 8bb. V1 consolidation and freeze (2026-10-06)

Owner: "The major NEOGEN V1 UX/UI phase is now considered feature-complete…
turn the approved experimental work into a coherent, maintainable,
documented V1 system." Not a design pass: no new interaction, page, feature,
scientific change or commerce work. **The UX/UI system is frozen for V1**;
the contract is CONVENTIONS §20.

**State at the start.** `main` clean at `5665f0b`. Two agent worktrees from
other sessions: `claude/cranky-maxwell-602b0c` (the hero scroll-cue fix this
pass needed — cherry-picked as `4d9f257`, authored PEVA14) and
`claude/blissful-euclid-52fe46` (a streamed-load layout-shift fix in
`[locale]/loading.tsx` + a PROJECT_STATE note) — **left unmerged for the
owner**: unrelated to this pass and not reviewed here.

**Consolidated.**

- The mark's connection shapes have one source: `REACH` and `CATCH` in
  `markPhases.ts`, written by `NeogenMark` as custom properties for the CSS
  keyframes and read directly by `markMotion.ts` (were literal in both).
- Retired components deleted (recorded as unused since the homepage passes):
  `ui/AreaBoard`, `CatalogIndex`, `CompoundRail`, `DiscoveryGrid`,
  `EditorialSpread`, `home/NeogenHub`, `HubMark`, `server/hub.ts`. Dead CSS:
  the commerce controls left in `CommercePanel.module.css` after they moved
  into `AddToBag`, the RETA silhouette's SVG parts, the old dialog quick
  view's `sheet*` rules, `ProductStage`'s `captionLabel`. Kept on purpose:
  `CatalogTicker` (parked, documented), `content/certifications.ts` (the empty
  guardrail registry `check:content` validates), Atlas and checkout code
  (frozen).
- ESLint and Prettier ignore `.claude/**` (agent worktrees with their own
  builds made `npm run check` report 39,526 problems from other checkouts);
  the owner's Atlas questionnaire is in `.prettierignore`, so `npm run
format` can never rewrite it.
- Documentation: CONVENTIONS §20 (Living Laboratory, motion hierarchy,
  experience tiers, capability model, colour, brand, technology ownership,
  performance, scientific visual and content contracts, Research IA,
  input/reduced motion, shared vs surface-specific); §4 names the loops that
  are allowed; §15's stale `AreaBoard` paragraph replaced; §19 Living Ink
  gains the scale rules and exactly where it runs.

**Narrow fixes (measured on a production build, 1440×900).**

- **Hero scroll cue** (pre-existing): paused off screen. At the page foot the
  homepage's idle cost had been the cue's loop (45–49 ms/s measured by the
  fixing session); after it, no animation runs off screen on the homepage.
- **GLOW's sheen** (found here, same class): its infinite loop on the gold
  name ran at the page foot — 60 style recalcs/s, ~36 ms/s. `ProductStage`
  now marks `data-offstage`; the sheen pauses there: 4.7 recalcs/s, 0
  running animations off screen.
- **Landmarks**: the research-use notice and a guide's set-apart note were
  `<aside>`s nested inside sections (axe
  `landmark-complementary-is-top-level`); now `role="note"`. axe: 0
  violations on 19 pages × 2 sizes.
- **Contextual return across a language switch**: the anchor kept the
  original language's URL; the way back now follows the current language.

**Measured (production).** Idle main-thread cost with the page's top off
screen: 20–40 ms/s at every page's foot — the footer's Living Ink (10 Hz
clock, writes only when an edge moves ⅓ px) and, on flagships, the 3D frame
loop waking without rendering; with a stage in view, the WebGL vial
(~90–140 ms/s, its budget). After the footer's contact ripples settle (~3 s),
Living Ink schedules no animation frames. JS heap after six rounds of
client navigation through home → catalogue → PDP → Research → record:
10.2 → 10.5 MB (stable). Internal links: 416 unique in 419 built pages, 0
broken. The two studio routes (`/estudio/marca`, `/estudio/[slug]`) 404 in
production and leave no page.

**Verified journeys** (desktop and phone, production): home → catalogue →
standard PDP → Resumen científico → full record → area (stays in Research)
→ Vista rápida → record → line → "← Volver a" → record → "Ver en el catálogo";
home → RETA, GLOW, GHK-Cu; Research beginner and advanced paths; direct
entry (record, line, references, area-filtered compounds, glossary term);
keyboard; touch; reduced motion; back/forward restoring filters; language
switch; the cart (inspected only); the footer mark whole at the page's end.

**Known V1 debt** (none blocks the freeze):

- The hub's guides and references have been stacked since `464b008` removed
  their two-column grid; that stacked hub is what was reviewed and approved,
  so it was not changed (the page comment still says "side by side").
- Unused dictionary copy of retired components; classes applied without
  rules in a few components; pre-existing dead CSS in Atlas and checkout
  (frozen, untouched).
- ~60 literal durations in authored choreography (worlds, symbol gestures)
  beside 224 token uses: deliberate, not a uniformity target.
- `.mcp.json` and `spec-ribbon/README.md` fail a whole-repo `prettier
--check` (pre-existing, not touched).
- The footer's Living Ink costs ~10–25 ms/s at every page's foot, by design.
- Living Ink's continuous rest runs on three macro fields (footer drift,
  "Explora por área", the `/productos` masthead) — all owner-approved.
- The header's "Péptidos" item remains beside the single beginner door.
- The catalogue-wide `/productos` grid rollout is a separate future phase.

## 8ba. Research architecture — simple on the surface, deep on demand (2026-10-05, PERMANENT)

Owner: Research is visually excellent and deep, but too easy for a new user
to get lost; organise, don't delete. An audit (four users: beginner, knows a
compound, explorer, advanced) found flat hub hierarchy (six sections, ~114
links, an expert chart before the search on a phone), the same compound in
four shapes (quick view, record, the PDP's full profile, hub rosters), no
persistent Research context, navigation words that required knowing the
architecture, three beginner doors, and Research links that silently became
commerce. The architecture was approved with amendments (PDP keeps a sourced
summary; contextual return is an enhancement, never URL-only).

Implemented as recorded in CONVENTIONS §17d ("Research architecture"):
hub reordered (title + one sentence + search, then Explorar por área /
Empezar desde cero / Profundizar, plate after the intentions on a phone;
areas with featured records; a "Profundizar" index; map, quality, guides and
references below), `ResearchNav` on every Research page, header active state,
hierarchical breadcrumbs ending on the page, `purpose` lines for direct entry
(record, line), the compound anchor with "← Volver a <compuesto>", the
record's sticky index naming the compound, record terms opening in place,
Research area links staying in Research, one "Ver en el catálogo", the PDP's
Resumen científico, Peptides as step 1 of Empezar aquí, References with a
breadcrumb, a shared head and year jumps, the compendium legend under the
search on a phone, the map folded on a phone. Vocabulary: Compuestos, Guías
breves, Profundizar, Mapa: compuestos por línea, Cómo se documenta la
calidad, Vista rápida; EN header "Research".

Verified with the four journeys (desktop and phone), direct entry (record,
line, references, area-filtered compounds, glossary term), keyboard, touch
and reduced motion; axe clean apart from a pre-existing
`landmark-complementary-is-top-level` on the Peptides page and guides (the
research-use notice and a guide's set-apart note), not touched here.

## 8az. The Areas as sub-identities (2026-10-05, PERMANENT)

Owner: the areas' marks and colours "feel too secondary"; make each area a
recognisable sub-identity within NEOGEN — marks far more predominant, colour
carried into Products and Research, a chosen area visibly changing the page —
without redesigning the marks, inventing colours, or flooding the neutral
aesthetic. Made permanent the same day after three review rounds (the symbol
gestures, the product badge, the store cards' colouring — below).

**Audit.** The eight symbols (`AreaIcon`) appeared only as 20–32px icons on
the explorer's tabs and the area tiles. Elsewhere membership was a 0.5rem
colour square (`AreaMarks`) or text: the area page's masthead, the product
page and the research record carried no symbol at all; the catalogue's area
filter was eight plain checkboxes and the compendium's a native select; store
cards named the supplier classification, not the area.

**The system** (`ui/AreaSignet.tsx`; rules in CONVENTIONS §4b):

- `AreaSignet` — the symbol at identity scale (xs inline → xl ~16rem), as
  line, plate (wash, hairline frame, a rule in its mark colour) or deep; it
  carries its own `data-area`; its stroke is held at a drawn weight at
  display sizes. Base rules are `:where()` so a placement tunes it with one
  class.
- `AreaTag` — symbol + name in `--area-text`; a link where it leads to the
  area; `plate` for a page's identity line.
- `AreaScope` — a list narrowed to an area: the area arriving (Level-2 field,
  large signet, name, count, links across catalogue ↔ research). Several
  areas: their signets side by side, no colour, never a blend.
- `AreaMarks` now draws the symbol by default (`square` and `rule` remain).

**Placements.** Explorer: tabs carry their own symbol and a trace of their
wash at rest; the chosen area's signet on a paper plate beside its name;
cards name their area; the "all" tile carries the symbol. Catalogue: area
tiles' symbols at 2.5rem; the area facet as eight identities (symbol, wash
on hover, wash + mark rule when chosen, mark-coloured check); the chosen
area's chip in its colours; one chosen area → `AreaScope` over the results
(its page, its research); every store card's eyebrow is its area (symbol +
name), then the classification. Area page: the symbol at department scale
over a pool of its hue, a 3px hue rule on top. Product page: the identity
line is the area's plate + name, linking to the area; the profile's area
routes carry plates. Research: hub tiles and roster with plates; the
compendium filtered to an area opens on its scope (→ its products); a
record's head lists "Products · <area>" plates; every registration mark in
Research is the symbol.

**The symbols answer** (owner: "cute and smooth animations whenever we
interact with something that has a symbol"; `styles/area-symbols.css`). Each
symbol has one gesture of its own, from what it draws: the cycle turns half a
turn, the links draw together, the cell swells as its dot crosses it, the
steps rise in turn, the layers slide past each other, the nodes light up in
turn, the inner ring turns, the flask tilts with its liquid level. Whatever
carries a symbol is a `data-symbol-host` (explorer tabs and its "all" tile,
area filter options and chips, store and product cards, store area tiles,
research tiles, compendium rows, area tags, scopes): hover and keyboard
focus hold the gesture and it eases back on leaving (a transition — leaving
early never snaps); being chosen (a selected tab, a checked filter, an opened
row or tile) and a signet appearing with a choice play a short arrival once.
Settling curves only, no overshoot (motion.css: nothing bounces); the symbol
always returns to its drawing; nothing under reduced motion.

**A product's area as a badge** (owner: "have the symbol be much bigger and
whenever you hover/tap over it it shows the category's name"):
`ui/AreaBadge` replaces the product page's small plate + name. A large signet
(4.25–6.25rem) beside the product name; hover, keyboard focus or a tap slides
the area's name out of the plate to its left (the plate seems to widen into
it) while the symbol makes its gesture. On a touch screen the first tap
shows the name and the second follows the link; the name is always the
link's accessible name.

**Store cards coloured like their area's door** (owner: "more akin to the
way they look in the Shop by area section … probably the info"): a store
card's record takes the "Compra por área" tile's recipe — the area's
hairline round the card, a 3px rule of its full hue along the seam under the
stage, paper grading to 16% of the hue at the foot, the full hue on hover.
The photo stage stays neutral (renders and drawn vials stand in one room).
Muted text on the tint reads in `--ink-secondary` (≈11:1 at the deepest
point, every area).

**Unchanged by rule:** research lines, sources and document levels never
take an area colour; the three worlds keep theirs (no area tag on a
flagship); colour is never the only carrier.

## 8ay. Living Ink — the mark as a material (2026-10-05, PERMANENT)

Owner's experiment: can the large marks feel made of a slow, viscous living
material — "why does that logo feel alive?", never "they put a liquid
animation on it"? Prototyped ONLY on the footer signature, the homepage's
"Explora por área" field and a dev-only lab (`/es/estudio/marca`, a 404 in
production). Micro marks stay stable geometry. Made permanent the same day,
after two review rounds (below), committed with §8ax; rules in CONVENTIONS
§19.

**Technique (chosen):** the outline itself (`markOutline.ts`, the traced
points, now also written by `trace-mark.mjs`), each point moved along its
normal by authored signals from the mark's own structure — node volume
redistributing (the hub answers the nodes), each neck's tension, an
occasional swell migrating along one arm, and disturbances (a touch, an area
change, a connection closing) that send a ripple round the surface and make
the node catch and settle (`brand/livingInk.ts`, `LivingLayer`). Signals are
three sines each, periods 17s–2min, random phases: irregular, no visible
loop. The scroll-linked gathering now CATCHES: each connection reaches as a
thread and widens only on contact; at the page's end the material takes over
from the parts and the four contacts ripple through it.

**Rejected:** feTurbulence + feDisplacementMap (ragged, crinkled edge — reads
as a filter); the metaball "goo" filter (real merging, but generic capsule
necks unlike the mark's own flares, and a full-area blur every frame).

**Measured** (production build, 1440×900): the footer mark (1180px tall)
drifts at most ~5px from its starting outline over 20s (mean ~2.4px). Cost
with the material alone: ~10ms of main thread per second (≈2 path writes a
second at rest — written only when the edge has moved a third of a pixel),
nothing off screen, hidden or under reduced motion (canonical outline).
Found on the way and NOT caused by this: the hero's looping scroll cue keeps
the homepage producing frames everywhere (~70–90ms/s at the page's bottom).

**Review round 1 — a READABLE living rest** (owner: "I cannot perceive it
moving", then, after a first stronger pass, "I genuinely can't see it move
when staying still"). The drift alone moves the edge ~0.1px/s in every
direction at once and cancels itself out: below what the eye reads as motion.
The "Explora por área" field (only) adds EPISODES (`InkOptions.episodes`):
one region at a time changes slowly and coherently, then settles — a node
swells while the hub gives, or the hub swells while the nodes give; a neck
gains or loses tension; a bulge travels hub → connection → node. At most two
at once, on different regions, 2.5–4.5s apart (so parts move out of step);
rise 3.5–5s, hold ~1s, fall 5–7s; one in four ~35% stronger. Amplitudes
(artwork units, ~2px each at this field's 60rem): swell 6, tension 4,
migrate 5 — edge speeds of 2–6px/s, 6–16px of change in any 5s window (the
first pass, ~1px/s, was invisible). The slow clock runs at 20Hz where there
are episodes. No breathing, no rhythm, no waves. The footer keeps the drift
alone. Also found: the dev server on :3110 had been stopped by the app, so the
first round was judged against nothing.

**Review round 2 — clean edges** (owner: "it gets cut off and has some sharp
edges"). (1) A swelling top or left node passed the artwork's own box and was
clipped into a straight line: the living svg now draws outside its box
(`overflow: visible`); only the section crops. (2) Where a fragment omits
arms, the hub was closed by an SVG arc whose join made a corner (18° per 2
units at rest, 29° in motion): the arc is now points laid round the hub, from
the hub circle's own points, in the same curve chain — no join. (3) Episode
displacements had small steps at neck↔node junctions; they are matched and
softened along the outline ([1 4 6 4 1], twice). The sharpest bend is now
the artwork's own (~7° at rest, ≤11° moving).

**Review round 3 — the pointer** (owner: "it seems to just react suddenly and
then ignore it for a second and just loop through that, make it more smooth
and continuous"). The pointer used to fire one ripple, then a 1.6s cooldown.
It is now a PRESENCE (`LivingInk.point`): the surface nearest the pointer
leans toward it (Gaussian, 55 units, `disturb` × 1.5 at full presence —
about the old ripple's peak, ~5px at 35px away), following a viscous lag
(τ 0.3s), easing in over ~0.5s and letting go over ~1s after it leaves. Every
frame while near, written only when moved; ≤0.4px between frames in a sweep.
Touch keeps a single ripple on a tap (following a finger would fight the
scroll); an area change keeps its single catch at the hub. This applies to
the footer's material too.

**Extended — the catalogue masthead** (owner: "apply the same living ink to
the catalogue masthead"). The explorer's material is now one constant,
`READABLE_INK` (`livingInk.ts`: rest 0.6, disturb 2.2, episodes swell 6 /
tension 4 / migrate 5), and the `/productos` masthead's whole mark uses it.
Same artwork units, so the same proportions: at the masthead's 47.5rem
(~1.6px per unit) a node swells ~9–10px, against ~12px at the explorer's
60rem. The pointer leans the material from anywhere in the masthead,
including over the flagship cards.

## 8ax. The NEOGEN mark at macro scale (2026-10-05, PERMANENT)

Owner, after reviewing §8av on the site: "technically good, but visually far
too conservative — I barely notice the branding." Keep the micro pass; add
the missing MESO and MACRO scales so an ordinary journey (homepage →
catalogue → Semaglutide → Research → record) visibly contains the brand,
static as well as moving. Made permanent and committed with §8ay, together
with the phone-dock fix (the buy dock is rendered at the body through a
portal after hydration, so no stacking context on a product page can trap it
under the profile text).

**The vector, re-traced.** At 1600px the first trace showed the export's
pixel grid as a ripple and a step where each connection met its fitted
circle. `trace-mark.mjs` now smooths the outline by about a pixel, draws
every piece as curves from one shared chain (pieces share end points and
tangents), and draws no node as a circle (each is its own traced outline).
99.13% pixel overlap with the artwork (was 98.96%). No geometry was redrawn.

**The compositions** (`brand/MarkField`; table and rules in CONVENTIONS
§19): the footer on every page (the signature: the whole mark behind the
footer, whose nodes travel in from beyond it as the page ends — whole exactly
at the last pixel of scroll); the catalogue masthead (the three flagships sit
on the mark: hub behind the middle card, nodes around them); the homepage's
"Explora por área" (hub and two nodes in the chosen area's colour, the
products in front); a product's profile head (hub + left node); the Research
hub masthead (the whole mark in stone behind "NEOGEN RESEARCH", kept clear of
the archive plate — on a phone it moves to the top corner); a record's head
(the whole mark in the area's colour beside the title).

**Rejected on the way:** marks cropped past legibility (the first catalogue
and Research crops read as blobs); the catalogue mark behind the intro text
(a watermark); a fragment in the explorer at 15% (lost in the section's own
hue glow); the whole mark in the profile head (too short a field — the two-
node fragment fits it); the bench behind the vial (watermarking the
specimen).

## 8aw. Everything made permanent, and the consolidation pass (2026-10-05)

Owner: "Can you integrate EVERYTHING into permanent features". Every pass
that was a prototype is now a permanent part of the site, with no flag or
review state left on it:

| §             | What                                                       | Was                               |
| ------------- | ---------------------------------------------------------- | --------------------------------- |
| 8s            | homepage: the store opening up                             | awaiting visual review            |
| 8ak, 8al      | RETA: the world forms round its specimen; inspection frame | approved directionally / awaiting |
| 8am           | the bench, every product without a world                   | approved                          |
| 8an, 8ap      | GLOW: the blend as light; GHK-Cu: matter responds          | committed after review            |
| 8aq, 8ar, 8as | the everyday motion system (micro, meso, finishing)        | prototype                         |
| 8at, 8au      | colour as navigation; Research colour and line pages       | prototype                         |
| 8av           | the NEOGEN mark                                            | prototype                         |

The reviewed work was committed as it stood (`464b008`), then consolidated
in a second commit. The rules each pass found are now written as rules:
CONVENTIONS §4 (the everyday motion system), §4b (colour is navigation) and
§19 (the brand mark); `motion/README.md` keeps the history, the vocabulary
and what was rejected.

**Consolidated** — where one thing was spelled in several places:

- **Reduced motion, imperatively.** Eleven components spelled the media query
  themselves; they now call `prefersReducedMotion()` (`lib/reducedMotion.ts`,
  a plain module, importable from any client code). `useReducedMotion()`
  is built on the same query.
- **The directory lens** moved from `home/` to `motion/DirectoryLens`: it is
  shared by the homepage directory and the product page's "En el catálogo".
- **The mark's assembly** has one timing table (`brand/markPhases.ts`):
  `NeogenMark` writes it onto the parts for the scroll-linked CSS, and
  `markMotion.ts` runs it on a clock. Tension and easings too.

**Deliberately not abstracted** (CLAUDE.md: avoid premature abstractions):

- The Level-2 area field (wash + `--ink-muted` lifted to secondary) appears
  five times, each tied to its own state (`[data-open]`, `[data-registered]`);
  a shared class would trade five CSS selectors for five JSX conditionals.
  The recipe is written down in CONVENTIONS §4b instead.
- The registration corners differ in size and stroke per surface (a quality
  file, a lens, a world frame) — shared language, not shared code.
- The three flagship worlds stay three implementations (WebGL plate, light,
  frame): their only common part is the arrival they already share.

**Not changed by "permanent":** scientific content keeps its own review
(§8i "Sourced compound profiles — awaiting owner review" is content, not a
feature); product media keeps "ask before resuming" (§8r); Atlas stays V2 and
frozen; commerce stays off until the regulatory review (§6).

## 8av. The NEOGEN mark — brand motion and presence (2026-10-05, permanent since 2026-10-05)

The owner asked for the mark to become a recurring motif — rediscovered, not
stamped — with one signature behaviour and a small vocabulary, without
redesigning the logo, pages or flagships, and with Research left scientifically
unambiguous. Committed in `464b008`; permanent since 2026-10-05 (§8aw).

**Source of truth.** There is no vector source (only black-on-alpha PNGs), so
`scripts/trace-mark.mjs` measures the mark from the artwork: a hub (its own
traced outline — not quite a circle), four nodes (true circles, ≈0.4px RMS),
four connections cut at mid-gap into a hub half and a node half. The parts
overlap the artwork's pixels 98.96%; the script refuses to write below 98.5%.
`npm run brand` runs it. `components/brand/NeogenMark` is the one component
(`MarkShape` the static twin for SVG drawings); CONVENTIONS §19 has the rules.

**Signature.** Every page ends on the footer mark forming as it is scrolled in
(view timeline, reversible): hub and nodes register, each connection reaches
from both ends and meets, clockwise from the top node, each node drawn ~2%
toward the hub as its connection closes, then relaxing. At the wordmark's cap
height (up to 6rem). Explored and rejected: connections extruded from the hub
(the squashed flares read as arrowheads — vectors), nodes gathered from far out
(a "network" cliché), simultaneous meeting for large sizes (less physical than
the chain), pointer-proximity lean (moved whenever the pointer did).

**Placements.** Header: still; hover/focus (or the tap that navigates home)
lets the connections go and reach again (~650ms); on the homepage, desktop,
it forms over the poster's landing range while the word lands. Add-to-bag
confirmation: the mark forms beside "Añadido" (commerce is off in this
environment; verified with it on, locally). Compound record: the catalogue
card ("En el catálogo" — NEOGEN's own product, not the literature) sets the
mark before the name, as the label does; hovering it answers in the record's
area colour, then ink. Empty bag and both 404s: the nodes without connections.
`SpecimenPlate`'s label now draws the traced geometry instead of the PNG.

**Deliberately none:** the Research hub, compendium, lines, glossary,
references and notes (their dots and squares are data); the quality record
(a seal would read as a certification); product images and cards (no
watermark); flagship worlds (unchanged — world inheritance is a consolidation
question). Catalogue: opportunities documented, nothing built.

## 8au. Research colour completion (2026-10-04, permanent since 2026-10-05)

The owner approved the colour grammar (§8at) and asked to finish Research,
where colour still disappeared below the area grid and on the first screen.

- **First screen — the archive plate** (`research/ArchivePlate`). This
  graphic shows every compound in the archive once, as one mark in the
  colour of the catalogue area it is first filed in, filled where a sourced
  record exists and hollow where none does (8 rows in area order, plus "Sin
  área" for the two with none). Pointing names a mark; choosing it opens the
  compendium filtered to its area with that record open. The marks are not
  tab stops (85 would be a wall); the plate has a full accessible summary.
  The share strip briefly under "85 Compuestos" (§8at) was removed: the
  plate says it better, one screen higher.
- **Research lines / Archive Map.** Unchanged: the line is never coloured
  (no line belongs to an area in our data); its compounds take their area
  colours only under the reticle. Neutral at rest, it is the relief after
  the area grid.
- **Documentation model** (`EvidenceChain variant="layers"`). Documentation
  is not area navigation, so it takes no area colour: the four levels as
  sheets laid one inside the next in the site's own materials — paper,
  stone, chalk, then the document in ink with its registration marks. This
  graphic shows how a quality document is bound: the compound holds its
  presentations, a presentation its lots, a lot the document that examined
  it. It states the rule, never that a document exists.
- **Notes.** Left neutral on purpose: the quiet between the material model
  and the references. No categories were invented for colour.
- **References** (`CitationRail citedBy`). Each source on the hub names the
  compounds that cite it, with their area marks; pointing at the source
  wakes their names in their areas' colour. Nothing colours a journal, a
  year or a source's strength.

**Rhythm, top to bottom:** plate (colour) → readout (neutral) → area grid
(strong) → lines and map (neutral at rest, colour under the reticle) →
documentation (material, no area colour) → notes (neutral) → references
(marks, colour on inspection).

**Research-line pages (closing the loose end).** A line is a research
subject, not a catalogue area, so a line is never coloured; its compounds
bring theirs. The line index (`/investigacion/lineas`): each compound chip
carries its area marks; pointing at a line (or tabbing into it) wakes its
compounds' names in their own areas' text colour. A line page: each
compound block carries its marks and area names in its area's text colour
and takes an edge in its own colour while pointed at; its statements are
tethered to their sources (`SourceTether`, as on records), the rule and
marker in the citing compound's colour; each reference lists the compounds
of this line that cite it (`CitationRail citedBy`). The tether's margin card
leaves the "cited by" list to the source itself.

**Standard PDP.** Compared with the flagships, Semaglutide still ran two
screens of near-monochrome between the ribbon and the catalogue directory
(profile, quality). One Level-2 moment was added where colour has context:
the profile's head on the product's area wash — the same record whose full
page opens on that wash, so the colour travels with "Registro científico
completo". Still well below a flagship.

**Arrival fix (owner: a plate square "ends up showing the footer").** Every
arrival with an area (`compuestos?area=…&ficha=…` — the plate, the hub's
area roster, a shared link) scrolled to where the row stood in the
unfiltered list of 85, before the URL's filter was applied, and the list
then collapsed under it. The compendium now scrolls once the filtered list
is on screen with the record open, measuring the row's layout position.

**GHK-Cu price fix (owner, mid-pass).** Changing the format overprinted the
old and new price. GHK-Cu paints its price as metal clipped to the text, and
the browser paints that through each glyph where it rests, ignoring the
rolling digits' travel and windows. `ValueRoll` now marks itself
`data-rolling` while it moves and tags its glyphs; for that half-second
`ghk.module.css` moves the metal onto the glyphs, and the pointer-following
sheen rejoins when the figure settles. RETA's and GLOW's prices are plain
text and were unaffected.

## 8at. Colour system + editorial visual language (2026-10-04, permanent since 2026-10-05)

The owner asked for richer colour rhythm — "still NEOGEN, but much richer" —
learning from the storefront's "Compra por área" tiles and the worlds. The
neutral foundation stays the canvas; colour punctures it.

**The grammar.** The eight area colours already existed (`areas.css`); no
second palette was made. What an area colour MEANS is now written down:
navigational membership in a catalogue area, and nothing else — never an
effect, mechanism, evidence strength, similarity, safety or biological
relationship. A compound in two areas carries two marks in the catalogue's
area order (never a blend); its first area is its context colour.

| Level | What                                 | Where                                                                                   |
| ----- | ------------------------------------ | --------------------------------------------------------------------------------------- |
| 0     | neutral paper, stone, ink, hairlines | most of every page; all body text                                                       |
| 1     | marks, rules, numerals, small labels | area marks, section numbers, the reading needle, a connection (tether, definition, dot) |
| 2     | a local field on the area's wash     | a record's head, the open inline record's head, the Hub roster's head, the open tile    |
| 3     | strong section composition           | (unchanged) the storefront's area tiles, the homepage area explorer, the area pages     |
| 4     | world atmosphere                     | (unchanged) RETA, GLOW, GHK-Cu                                                          |

**Roles added** (`areas.css`): `--area-mark` (the hue where a mark must
reach 3:1 on paper or stone; Skin's amber is 2.3:1 and takes #a8782c) and
`--area-text` (the dark seed, AA on paper, stone and the area's own wash;
Skin's is deepened to #7a581c, 5.3:1 on its wash). `AreaMarks`
(`ui/AreaMarks`) draws the registration squares or rules.

**Colour and motion — colour focuses.** At rest the structure is ink; while
something is inspected the connection takes colour, then returns to ink:
the homepage evidence (a profile, its threads and references take its first
area's colour; an area lends its colour to its profiles); the Archive Map
(the reticle's row and column dots, a wash on the column band, the
inspector's rule); a citation's tether, sentence rule, marker and source
edge; a definition's underline and card rule. The record carries its colour
across magnifications: compendium row → inline record (rule, frame edge,
head wash, tabs, citations) → full record (head wash, area marks, section
numbers, needle) → glossary (the arrival rule and the way-back chip).

**Bug fixed on the way.** Following a record's inline definition to the
glossary never offered the way back: a client navigation leaves
`document.referrer` as it was. The record now notes its path
(`sessionStorage`, 15 s); the glossary reads it, then the referrer.

**Rejected.** The evidence profiles coloured by area at rest (a pastel
rainbow strip; colour at rest belongs to the eight area marks only).

**Accessibility.** axe clean at 1440 and 390 on the homepage, Hub (roster
open), records, glossary, references, Semaglutide and an area page, except
two findings that predate this pass: the breadcrumb `landmark-unique`, and
the compendium's dimmed rows while a record is open (opacity 0.4 — 289
nodes with no filter at all). Colour never carries meaning alone: area
names stay in text beside every mark.

## 8as. Final surgical finishing pass (2026-10-04, permanent since 2026-10-05)

The owner approved passes 1 and 2 directionally and asked for one finishing
pass on the remaining quality cliffs — not a pass 3, no new language. Nothing
approved was redesigned.

**Standard PDP (Semaglutide).**

- Quality / documentation (`quality/QualityRecord`, `PresentationInHand`):
  no product has a public document (`DOCUMENTS` is empty), so the absence
  is still stated once. Under it, the record now inspects the presentation
  being bought: "En inspección · P-02 / 04", its strength and pack, and
  "Documentos públicos 0" — the resolver's own count for exactly that
  presentation. Choosing P-01…P-04 there chooses it in the buy box (its
  radios are the single source of truth; the price and the bench follow).
  It closes with the two pages that exist about documentation: the note
  "Cómo leer un certificado de análisis" and the hub's evidence model.
  Registration marks frame the file; arriving from the buy box's link they
  close on it once (`:target`). No state, level or chain is drawn for
  documents that do not exist.
- Related products and materials (`product/CatalogueDirectory`): "related"
  was the first three names alphabetically among products sharing an area,
  set as three large cards, then the three solvents as three more. Now one
  section, "En el catálogo": the product's area(s), A to Z, with this
  product marked in its place, and the laboratory materials as their own
  group. The lede says what sharing an area does not mean. It reuses the
  homepage directory's lens (`DirectoryLens`, now with `[data-lens-column]`
  and an opt-in `travel`): choosing a name sends the drawn vial in the lens
  on to its product page, the catalogue's specimen flight. Flagships in the
  list open on their own terms (no flight from the lens). Touch: tall rows,
  no lens. Two products with no approved area keep the category fallback.
  `relatedByArea` is no longer used by the page.
- Section count: Semaglutide went from six numbered sections to five.

**Research Hub area grid (`research/ResearchAreaIndex`).** A tile opens in
place: the row parts and the area's roster unfolds under it — every
compound filed there, A to Z, with the compendium's depth marks — and a
name leads to the compendium filtered to the area with that record open
(`?area=…&ficha=…`). A notch marks the open tile and travels within the
row. Disclosure button, Escape returns to the tile; a link to the catalogue
without script.

**Homepage.** Walked at 1440 and 390; nothing added or removed. Noted for
the owner: the gateway's Insignia door shows the three flagship vials
immediately before Tres mundos shows them again.

**Profiling.** Compendium at 4× CPU: React work is small; the cost per
keystroke (5–6 tasks of 50–85 ms) is the layout flush and Motion's
measurement of 85 rows — the approved reorganisation itself. Row
containment and `content-visibility` were measured and did not help (the
latter was worse). One avoidable cost was fixed: `ValueRoll` read the
motion tokens per changing digit inside a layout effect (a forced style
recalculation each); it now reads them from the root once. Twelve
compendium → record → back cycles: DOM nodes and listeners flat, heap +1 MB.

**Accessibility.** axe clean on Semaglutide (es/en), BPC-157, Bac. Water
and the hub with a roster open, at 1440 and 390. Reduced motion: every new
piece keeps its state and meaning; only the system's shortened interface
feedback remains.

## 8ar. Everyday motion pass 2: meso (2026-10-04, permanent since 2026-10-05)

**Brief (owner, 2026-10-04).** Pass 1 kept. Do not consolidate. Make moments
that are met during ordinary browsing: a homepage motion narrative (the hero's
exit, Tres mundos foretelling each world, the evidence counts), a standard
PDP that stays NEOGEN below its hero, and — highest priority — Research as
one continuous knowledge instrument ("one record, many magnifications"), with
a physical compendium, a Quick Record that inspects without losing place,
and a glossary that belongs to the same instrument. Motion may expose
structure, never invent it. Install `motion` if it earns its place.

**Built** (uncommitted; details and rejections in the motion README):
the hero's poster NEOGEN lands as the word in "Explora NEOGEN"; the three
world panels each answer with their world's behaviour (pointer, focus, or
settling in the phone shelf); the evidence band draws its counts as their
sets with the real citation and area links; the PDP profile gets inline
definitions and opens out into the full record; the compendium opens records
in place and reorganises when filtered (Motion layout), carries title and
frame into the record (view transitions) and returns to them open on back;
the glossary reorganises, opens "see also" in place, registers arrivals and
offers the way back to a term or a record.

**Owner fixes (2026-10-04, after review).**

- Tres mundos: GLOW and GHK-Cu lagged the scroll and "took a second to load".
  Causes found by profiling:
  - the panels re-measured their box on every pointer move right after
    writing to it (forced layouts);
  - GLOW and GHK-Cu used filters and a blend mode on the photographs;
  - the panels' images were lazy;
  - the homepage's stage preparation (`SharedCanvas` warm-up) began after
    a 200 ms scroll pause, i.e. as the reader stopped at Tres mundos.
    Now:
  - one read per hover and one write per frame;
  - transform and opacity only;
  - eager images;
  - preparation waits for real stillness (`whenStill`: 1 s without scroll,
    pointer or key);
  - the hero handoff writes nothing once its word has landed.
- The lag after Tres mundos was still there ("nothing changed"). It was the
  GPU, not script: measured at 2× density, the scroll from Colección through
  RETA to GLOW had 46 slow frames and an 81 ms stall; with 3D disabled, 3.
  The RETA stage takes the shared canvas while Tres mundos is still being
  read, and drew its glass every frame out of sight, at full rate (120 Hz on
  the owner's display) and with a full-resolution refraction pass. Now
  (`RetaCanvas`, `SharedCanvas`):
  - the shared canvas draws off screen only until its stage is revealed;
  - homepage stages on desktop draw at most 72 frames a second (every other
    frame at 120/144 Hz); the product page's presenter is unchanged;
  - the glass's refraction pass is half resolution on the homepage, as it
    already was on phones (it refracts a smooth pool of light);
  - shader diagnostics are off in production (they waited on the compiles
    `Prewarm` moves to the background: ~100 ms per hand-over).
    Same walk after: 3 slow frames and no long task, as with no 3D at all;
    at 120 Hz in a real browser, 4 missed frames of 1,199.
    Then extended to the product page's presenter at the owner's request
    ("it looks good even at half-resolution"): every stage now draws at most
    72 frames a second on desktop (30 on phones) with a half-resolution glass
    pass, so any vial shown through `StageScene` gets the same budget.
- The hero's "blue circle that glows and turns off" was the 3D backdrop
  baked into the hero stand-in photograph (`hero-*-reta-v7.webp`, since
  `5112849`). It is removed in `hero-*-reta-v7-clear.webp`, keeping only
  the opaque vial.

**Dependencies.** `motion@^13.5.1` (free package), used only by the
compendium and the glossary. Motion+ was installed on 2026-10-04 and removed
the same day (owner's call): matched against the site, none of its
components earns a place under the motion rules (README, "Motion+ installed
and removed"), and keeping it unused made every install depend on
`MOTION_TOKEN`. `motion` stays on 13, the version Motion+ 3 needs, so adding
it back later is `.npmrc` plus one dependency.

**Verified.** Gates pass; axe clean on the changed pages at 1440 and 390
except the research crumbs' `landmark-unique`, which predates both passes.
At 4× CPU: the hero handoff and the glossary run without long tasks over
70 ms; typing in the compendium costs 55–75 ms tasks and opening a record in
place one 50–90 ms task (after moving the panel's unfold to CSS and
memoising rows). Heap after six record round trips: 8.5 → 13.7 MB (fetched
records and route cache), no stray handoff elements left.

## 8aq. The everyday motion baseline (2026-10-04, permanent since 2026-10-05)

**Brief (owner, 2026-10-04).** Outside the three flagship worlds NEOGEN still
read as "a beautiful static website with occasional animation". Raise the
interaction floor across the public experience — micro and meso moments that
make normal browsing say "oh, that's cool", flagships still the ceiling.
Phases: study Motion+; audit the homepage, a standard PDP and Research; define
a micro/meso/macro vocabulary and rules against fatigue; explore and reject;
prototype on homepage, one standard PDP (Semaglutide) and Research (going
furthest there). Motion must never invent scientific structure. Do not roll
out site-wide, abstract everything, touch checkout/ops, or push. Pause the
consolidation pass. Stop for review.

**Built** (committed as a checkpoint; principles, vocabulary and rejections in
`src/components/motion/README.md`):

- Homepage — the catalogue directory gains a specimen lens that rides the
  column edge with the pointer, the vial leaning against its travel
  (`home/DirectoryLens`); "Explora por área" gets a travelling area rule and a
  shelf that enters from the side of the tab chosen; every product card now
  lifts the vial off its set instead of zooming the card.
- Semaglutide (and every product page's buy box) — one travelling mark for the
  chosen presentation; price, pack line and dock price swap digit by digit in
  the direction of the change (`ValueRoll`); the sourced profile is a
  claim ↔ source instrument (`SourceTether`): a marker draws a leader to its
  reference, a reference marks the sentences citing it. Markers became links
  to the rail (`ref-01`…).
- Research — the hub's lines section becomes the archive map, on phones too
  (owner, 2026-10-04: the area bar is a scrubber, a real range input, that
  walks the compounds; the readout is pinned while the map is read; a line
  opens in place to its compounds and their sentences) (35 lines × 62 compounds; a dot only where a sourced sentence places a
  compound in a line; the inspector quotes that sentence); the compound record
  gets the tether (source cards, the list being far below), glossary words
  marked at first use with their definitions in place (`TermLens`,
  `termSpans`) — on phones too, by tap (owner, 2026-10-04), each card ending
  in a link to the term's own glossary entry — and a reading needle in its
  index.

**Verified.** Every gate passes; axe clean on the changed pages at 1440 and
390 except `landmark-unique` on the crumbs of every knowledge page, which
predates this pass (the glossary shows it too). No long tasks while operating
the map or the lens at 4× CPU throttle. The hub's HTML grows by the map's
sentences (~25 KB of text per locale, carried twice by the RSC payload).

## 8ap. Flagship idea #6: GHK-Cu, matter responds to its specimen (2026-10-03, permanent since 2026-10-05)

**Status: prototype, GHK-Cu only, NOT committed, awaiting the owner's review.** **Superseded: committed, and permanent since 2026-10-05 (§8aw).**
Mechanism, integrity rules, traps and rejected concepts:
`components/product/ghk/README.md`. Do not start a post-flagship abstraction
(owner: not yet).

**The brief (owner, 2026-10-03), condensed.** The third and last flagship
language: material / attraction / depth — "matter responds to the specimen"
(attract → orient → accumulate → settle → reveal depth), as metaphors for the
interface, never implying magnetism, deposition, molecular organisation,
binding or tissue effects. The world begins during travel (catalogue →
specimen moves → material responds → lands → settles → Quiet). A settled
interaction that follows from the metaphor; information embedded rather than
overlaid where it can be. Refused: black + copper gradient, copper particles,
metallic blobs, liquid metal, generic displacement shaders, field lines,
molecules, HUD, RETA's measurement language, GLOW's illumination language in
copper, constant ambient animation. Direct entry, a mobile interpretation,
reduced motion, no scroll hijacking or fake delays, commerce usable,
production performance. Explore several concepts, judge them in the browser,
discard the mediocre ones; compare Semaglutide → RETA → GLOW → GHK-Cu.

**What was built.** The world is a copper plate, tarnished until the specimen
burnishes it: the grain is combed along the flight (a lustrous stroke behind
the vial while it travels), settles into a turned finish round the landing and
turns lustrous, and the name etched into the plate is what stays matte. At
rest the plate answers a pointer (and a scroll) as metal answers light. One
WebGL2 fragment shader (no three.js — the vial's R3F canvas is untouched),
drawn only while something changes; the 3D is held until the plate settles.

**Owner, first look (2026-10-03):** "Love the direction so far" — and "more of
a heavy steel/copper/industrial vibe". Done in the shader alone: gunmetal steel
under the copper, a hard steel highlight with copper shoulders, finer machined
turning, sparse tool marks, a deeper machined etch (README, "Heavier"). Then:
"I meant mostly for the text and stuff" — the name and the price are now set in
the plate's metal (brushed copper over steel, a heavy edge), their glint driven
by the plate's light (README, "The type"). The heavier plate stays unless the
owner prefers the earlier one. Then, for ALL THREE flagships: the name across
the field is the compound as its own label names it (`labelName` in the media
layer — "Retatrutide", "GLOW", "GHK-Cu"; no "Peptide"/"Research"), and it is
anchored to the object — the media column and the frame's row — sized by the
window's height as well as its width (`ProductStage.module.css`). GHK-Cu's
etching was clipped to "COPPE" (centred on the stage, under the plain commerce
column, and its sheet narrower than the drawn type); fixed. Then (owner, 2026-10-04):
the name across the field is the world's own label (`config/worlds.ts`:
"RETA", "GLOW", "GHK-Cu"), and RETA and GLOW have their own materials, as
GHK-Cu does — RETA an optical table (black anodised breadboard, a grid of
tapped holes) with its name laser-marked in rastered lines and its title in
brushed aluminium (`product/reta/reta.module.css`); GLOW's name across the
field in solid, polished gold with the title's sweep of light (reeded glass and
a gold-leaf wall were tried and declined by the owner), and gold LEAF in its
title (a fine crease grain). Then: GHK-Cu keeps the heavy steel plate (owner),
and the name is shown on phones and tablets too, for all three, centred behind
the vial (in a box the frame's size and place, `ProductStage.module.css`,
Compact) — it had been hidden there because, centred on the stacked stage, it
landed behind the controls. All static; each falls away before the commerce column.

**Open for the owner.** The settled interaction moves only reflection, not
information: the only verified data embedded is the product's name (a
strength or lot etched by the vial read as an assay hallmark, i.e. a purity
claim). The commit before the flight is one long task (~130–160 ms, mostly
React; the plate's share ~20 ms); under 4× CPU throttling GHK-Cu's arrival
totals less long-task time than RETA's or GLOW's but its largest task is the
largest (216 ms). The flagship interlude further down is still the generic
one. Not tested in Safari or on a real phone GPU.

## 8ao. Vial transition: product-page cards, and no loading state over static routes (2026-10-03)

**Status: done, committed with #5.** Owner asked both.

- **The product page's own cards fly.** The related and materials rows pass
  `transition`, as the catalogue grid does; the two rows never share a product
  (solvents share no area or category with a compound). A flagship reached from
  one of them gets the vial but not the world opening out of the card — they
  are standard cards; the world comes in with the page.
- **`loading.tsx` moved from `[locale]/` to `checkout/` (and `pedido/[id]/`),**
  the only routes rendered on demand. Over prerendered pages it never covered
  a real wait: a full page load painted it first (the footer jumping up), and a
  card navigation that missed its prefetch committed it instead of the
  destination, so nothing flew (`vial-transition/README.md`, trap 5).
- **Found on the way, not a bug:** a tab left open across a rebuild falls back
  to full page loads (Next's version-skew guard) once its prefetches expire —
  the owner's "after a while the transitions stop" on :3110 was this, caused by
  rebuilds during the session. Refresh fixes it; on the real site it affects
  only tabs open across a deploy (skew protection on the host would remove it).

## 8an. Flagship idea #5: GLOW, the blend as light (2026-10-02, permanent since 2026-10-05)

**Status: committed after the owner's review (2026-10-03); GLOW only.**
Do not start GHK-Cu, and do not generalise RETA + GLOW into a flagship
abstraction yet (owner: decide that once GHK-Cu exists). Mechanism, the
information rules and the traps: `components/product/glow/README.md`.

**The brief (owner, 2026-10-02), condensed.** RETA is an instrument
(calibrate → measure → inspect); GLOW needs a second physical language:
illuminate → separate → reveal → recombine. "GLOW's specimen is the source of
its world. Its light should reveal information." Continuous with #1 (the world
begins because the specimen is already moving), uniquely GLOW, not amber RETA.
The blend's real composition may become its signature interaction — separating
into constituent records, navigable — with nothing invented (composition,
proportions, relationships, mechanisms, effects). Refused: amber gradient
animation, bloom everywhere, flares, particles, potion or skincare-ad
aesthetics, neon, glassmorphism, rainbow prisms, RETA's grid/registration
language, decorative data, permanent animation. Quiet → Impact → Quiet;
intentional direct entry; a mobile interpretation; reduced motion; no scroll
hijacking or fake delays; information in accessible DOM.

**What was built.** RETA's world dims grey and forms an instrument; GLOW's
store dims warm, the vial carries its own light, and the page is revealed
where that light reaches; the room's resting light is centred on the vial. The
light separates (once, after the live vial draws) onto the composition line's
three parts, linked to their products, then recombines. Further down, in the
interlude's place, the composition moment: the vial's light separates into
three paths whose widths are each part's share of the stated 70 mg, landing on
readings with the product and scientific-record links; pointing at the vial
recombines it. Images, SVG, CSS and the existing R3F vial — no new dependency
(Motion / `motion/three` were not needed: the light and the paths are
DOM/SVG, and the 3D canvas is deliberately absent during the arrival).

**Open for the owner.** The first ~400 ms share RETA's structure (the store
dims, a light travels with the vial) — the difference is the warm dim, the
carried light and the page revealed by it; judge whether that is distinct
enough. The opening's separation is small on purpose (the composition moment
is the signature). Performance could not be measured cleanly (machine under
load); GLOW's arrival paints a moving mask and a filtered old page while it
plays, more main-thread work than RETA's.

**Owner's first review (2026-10-02): the light paths are removed.** "The glow
that goes from the vial to the text is cute but it doesn't look good." Both
separations are gone — the opening's (onto the composition line) and the
composition moment's — along with `beam.ts` and the mass shares they drew.
In their place, as asked: a halo of the vial's own light close behind it
(behind the canvas, about as bright as the pool the glass refracts, so the
glass reads the same), and a subtle shine of the same light round the
composition line's type and the composition moment's readings (`text-shadow`,
brighter on the part pointed at or focused). The composition moment's light
comes up once when it is reached; the readings are always fully legible.
Pointing at the vial no longer does anything.

**Owner's second review (2026-10-03).** "Love it." Then: each constituent on
one line (`white-space: nowrap`); GLOW's name in gold leaf — a static gradient
from the world's light and accent, lit from above per line, ~6:1 at its
darkest, flat light where text cannot be clipped or colours are forced — and
"a shine effect, one of those bright lines that goes through the text every
now and then": one ~1.4 s sweep every 7 s, none under reduced motion. That
sweep is GLOW's one permanent animation, which the #5 brief had refused; the
owner asked for it. `CommercePanel` marks its name `data-product-name`.

## 8am. The Living Laboratory baseline: the bench (2026-10-02, permanent since 2026-10-05)

**Status: approved and rolled out to every product without a world
(2026-10-02, owner: "Yes"). The allowlist and `ProductPlate` are gone.** Commits `00b0d52` (the bench),
`7a0c2ab` (shared settle curve and arrival), and the docs commit after them.
Mechanism, grammar, tiers and traps: `components/product/bench/README.md`.

**The brief (owner, overnight session 2026-10-02), condensed.** Establish the
baseline Living Laboratory experience for EVERY product, Semaglutide as the
test case: standard → alive, premium, memorable ("this website is fucking
nice"); enhanced → richer; flagship → bespoke, cinematic ("holy shit"). "Every
product is alive. Flagships are simply allowed to become cinematic." A
reusable grammar, not `same PDP + accent colour` and not `RETA but weaker`;
variation only where data or assets support it, never pseudo-scientific
categories. No GLOW/GHK-Cu work, no blind rollout, no Research or checkout
redesign, no push.

**The diagnosis.** The cliff between RETA and every other product was not
animation. RETA is an object standing in a space; every other product was a
picture in a filled box beside a form. Then: no arrival response (the set
faded in with the page, the vial's shadow there before it landed), no life at
rest, and no relationship between the object and the interface.

**What was built — the bench (bright field).** The studio the still was made
in, extended across the stage, in the discovery area's material (6% of its
hue; a render's set re-lit by luminosity blending); one lamp; open
registration marks and a caption rail. Arrival: the vial is set down — the
last 0.8% onto the bench, then its floor/shadow/reflection form from the
contact point, the marks register, the rail draws. At rest: a 2° lean on its
base under a fine pointer; a liquid keeps level and settles. State: the rail
reads the selected presentation (`5 mg × 10 viales · P-01 / 04`), a change
sets the vial down again, and the price comes up into place (that last one on
every product page). Images/SVG/CSS only; no canvas.

**Tiers (objective, asset-driven).** Standard = the bench with the drawn
vial. Enhanced = a split studio render (`specimens.json`) — photographic
specimen, real set. Flagship = a world (`config/worlds.ts`) with live 3D and
bespoke choreography. Live 3D stays flagship-only on purpose.

**Stress tests** (all on the bench now): Tirzepatide (same area, 7
presentations), Bac. Water (liquid, materials), Lipo-C with B12 (five-part
composition, one presentation), HCG (IU, hormonal), CJC-1295 without DAC +
Ipamorelin (longest name, blend, growth), Dermorphin (no area), Healthy Hair
Skin Nails Blend (liquid, long name, skin). Findings: area material, form and
presentation structure produce real, honest variation; name length and IU vs
mg do not; a product with no area correctly falls back to the neutral studio.
Beyond these drivers, drawn products ARE close to one template with an area
tone — more variation has to come from assets (renders), not invented
categories.

**Asset audit (85 products).** 3 flagships (model + studio + split +
stand-in); 1 render with split layers (Semaglutide; its label is DEMO_ARTWORK
except name and range); 0 photographs; 81 drawn only. Non-flagships by area:
metabolic 15, growth 14, recovery 13, longevity 12, neuro 12, hormonal 7,
skin 4, materials 3, none 2 (dermorphin, b12-methylcobalamin). By form: solid
67, blend 6, volume 6, IU 2, solution 1. 43 have one presentation.

- Works today for every product: the drawn bench (standard tier) — no new
  assets needed.
- Derivable safely: split layers from any registered studio still
  (`capture-specimen`), which is all the enhanced tier needs.
- Needs new rendering: a studio still per product. The pipeline exists
  (`capture-studio` on the V4 container); the open question is the LABEL —
  the owner's artwork relabelled carries draft lines (`DEMO_ARTWORK`), the
  generated label (`studio/label.ts`) is clean but is not the real packaging.
  Owner decision before any batch render.
- Falls back without going bland: no area → neutral studio stone; one
  presentation → no index; long names → two-line label; liquid → visible level.

**The owner's decisions (2026-10-02).**

1. **The bench is the bar** — rolled out to every non-flagship product.
2. **Liquids fill to the shoulder everywhere** (option B): in the drawing
   itself (`SpecimenPlate`), so the card and the bench show the same vial and
   the level that keeps flat can be seen.
3. **No batch renders yet.** The owner plans a final 3D vial with its
   contents (liquid or powder) and still has to finish the final label; the
   enhanced tier waits for both. Do not run `capture-studio` for more products
   until then.
4. **Semaglutide's still keeps its DEMO_ARTWORK lines for now**, larger on the
   bench than on the plate; accepted until the final label (still a launch
   blocker, §6).

**Rolled out (2026-10-02).** The page chooses the world or the bench; every
drawn product sends its drawn vial alone from its card (the whole-plate flight
and `names.plate` are gone); `ProductPlate` and the allowlist are deleted;
CONVENTIONS §11 records the bench's rules. Walked one product per area and per
form (BPC157, Melanotan 1, MGF, Epithalon, PE-22-28, Sterile Water,
L-carnitine, Cagrilintide, Dermorphin) at 1440 and 390.

## 8al. Flagship idea #4: the specimen under inspection (2026-10-02, permanent since 2026-10-05)

**Status: prototype on RETA only, NOT committed, awaiting the owner's review.** **Superseded: committed, and permanent since 2026-10-05 (§8aw).**

**The brief (owner, 2026-10-02), condensed.** After #1–#3 have settled into
Quiet Mode, make the live RETA specimen feel genuinely inspectable — "an
object being examined by an instrument" — rewarding someone who stays,
without becoming another cinematic sequence or a dashboard. Not a literal
"three callout lines". Refused: sci-fi HUDs, crosshairs, floating holographic
labels, fake or random measurements, excessive callouts, constant motion,
decorative data. Every displayed fact must come from existing product
data/content; abstract instrument geometry is fine. Overlays that track the
3D object must be derived from the real camera/model. The settled page stays
quiet. Test mouse, touch, keyboard, reduced motion and resizing.

**What was built.** `config/worlds.ts` gives RETA `inspection: true`;
`components/product/SpecimenInspection.tsx` (+ `.module.css`) is the page side;
`components/experience/specimenProbe.ts` measures the model.

- **Always on, no control** (owner, 2026-10-02: "remove the inspeccionar
  button and make its use be always on, since it's something very simple").
  A first version had an `[ INSPECCIONAR ]` toggle that stopped the turn and
  presented the label; both went with the button. It fades in once the live
  vial has drawn — after a card tap, after #3's formation.
- The vial keeps its slow turn. The frame's graduated edges read the
  specimen's extent — a mark at each side of the silhouette and the span
  between, on the scale, never on the object, and with no numbers (no
  verified dimension exists). An index on the top edge follows the label's
  front and carries the reading: the product's name and `researchUse.label`,
  both existing copy. It shows while the label faces the lens and fades as it
  turns away, so it comes and goes with each revolution.
- Turning it: the cursor as before; a horizontal drag across the frame on a
  touch screen (`touch-action: pan-y`, so the page still scrolls).
- All positions are projected from the posed model through the scene's camera
  each frame (rims of each part for the silhouette; the label mesh's front
  for the index), so they hold through turning and resizing.
- Reduced motion: the vial does not move; marks and reading show for the
  resting pose.
- Measured with the first version: no long tasks and unchanged frame times
  (median 16.6 ms at 4× CPU throttle) while measuring and turning.

**Known limits.** The reading sits beside the DRAFT label ("70 MG", "99%
PURITY", a lot number and expiry — `DEMO_ARTWORK`, §6.6a) and deliberately
repeats none of it, but the replacement label should be
checked against the reading before launch. The selected presentation would
be the natural second reading once the label no longer states a strength.

## 8aj. The homepage: the vial from the first paint, and no work mid-scroll (2026-10-01)

Owner: the homepage "feels kinda stuttery and not smooth at all, I don't like
that the models take a while to load, either add a non-3d render while it
loads or optimize it. Find a way". Measured first (production build, laptop
1440×900 and a 402 px phone at 4× CPU throttle, scrolling top to bottom):

- **the hero vial appeared at ~1.6 s**, fading in from an empty spot;
- **scrolling in the first ~1.5 s collided with the 3D start**: long tasks of
  74–89 ms (laptop) and 105–151 ms (phone), stalls up to 100 / 167 ms; one
  call — uploading the 2048² label — was 85 ms on its own;
- **preparing the next stages ahead landed mid-scroll**: 50–58 ms (laptop),
  67–133 ms (phone);
- **the shared canvas drew ~60 glass frames a second off screen** on a wide
  screen, through every section between two stages;
- scrolling after everything had settled was already at 60 fps on a laptop,
  with single dropped frames at handovers.

Both remedies, as the owner allowed:

- **Stand-ins that are the vial's own first frame** (`StageStandIn`,
  `npm run capture:home`, `public/images/home/`): the hero (both tiers), the
  GLOW and GHK-Cu moments, RETA on a phone (on a wide screen the RETA canvas
  paints the whole scene and is drawn before it is reached). Server-rendered,
  placed by the canvas's own geometry, hidden once the live vial has faded in
  over it — and shown again whenever the canvas leaves for another stage, so a
  box is never empty. Not the placeholders turned down on 2026-09-30: the
  photograph is the frame the canvas draws first, so the live vial replaces it
  unseen. For that: the hero's reduced-motion pose is now progress 0 (was
  0.05), and its first frame is placed instead of easing in from the canvas's
  centre (it used to slide in). Measured against the live canvas at
  1440, 1280, 1920 and 1024 wide and two phones: silhouette overlap 0.93–0.99,
  centres within ~1 px. Captured on the GPU (the software renderer drew the
  hero's halo fainter). `check:media` fails on a stand-in from another model.
- **No heavy 3D work while scrolling** (`whenScrollQuiet`): the canvas starts,
  and prepares stages ahead, only after 200 ms without scrolling (and at
  idle). The stand-ins cover the wait.
- **Nothing drawn off screen**: every stage's loop is `FrameBudget` (it was
  phone and presenter only), drawing from a fifth of a screen ahead.
- **The homepage's label at 1024** on a wide screen too (`labelSize`; the
  product page keeps 2048 there): the upload went from 85 ms to under 3 ms;
  indistinguishable at the hero's largest (1920 wide, 2×).

**Then, scrolling back up** (owner: "you see two renders and it looks/gets
glitchy and stuttery"): the hero's live vial came back in the pose of the
scroll position it was met at — turned ~19° and moved along its arc from the
photograph's opening pose — and faded in over the photograph: two vials. Now
the photograph is for a stage's first arrival only, a stage handed the canvas
back draws at once (`pauseOffscreen` false on the shared canvas — RETA had
waited ~1.3 s for its own box to come within 20%), and a return fades in over
250 ms. A copy of the canvas's last frame stood in on returns for a few
hours; read back from WebGL, Safari drew it overexposed. Removed.

**And the real cause of the "lighting" and "side to side" glitch** (owner,
Safari: "created new ones with lighting, it also keeps glitching going from
side to side super quickly"): R3F times a stepped frame as `timestamp −
clock.elapsedTime`, the homepage's canvas (and its clock) lives for the whole
page, and `FrameBudget` — remounted with every stage — counted from 0 again.
The first frame after each hand-over was minus however long the page had been
open: every damped value (lights, turn) was extrapolated to infinity or NaN.
Chrome draws NaN light as none, so it never showed there; Safari drew it white
and the turn jumped. It existed on phones since the phone budget (2026-09-29);
making every stage budgeted brought it to desktop. `FrameBudget` now starts
from the canvas's own clock and never steps backwards. Reproduced and verified
in Safari (iPad simulator, real swipes: RETA and GLOW returns); in Chrome, two
full passes down and up: no non-finite light or rotation.

Measured after: **hero vial on screen at 49 ms** (laptop; was ~1.6 s), 97 ms
on the throttled phone; LCP 112 ms (laptop), now the hero's photograph; CLS 0. Scrolling straight after load: worst stall 67 ms, long task ~50 ms
(laptop; were 100 / 89). Scrolling after load settles: no long task; the
phone's 133 ms stall at GHK-Cu is gone. **Left**: on a 4×-throttled phone,
scrolling in the first ~1.5 s still meets one ~110 ms task — three.js's own
evaluation and the model's parse, single blocks; and handovers still drop a
frame or two as the canvas is resized to the next box. **Owner to judge on a
real phone.**

## 8ai. The specifications ribbon, made permanent (2026-10-01)

Flagship idea #2, "the label unrolls into the data sheet", prototyped as a
spike behind `NEXT_PUBLIC_SPIKE_LABEL_SHEET` in three versions. The first two
carried the 3D vial's own label off the vial onto a sheet (the descent; the
bench with a turning vial); the owner set them aside ("forget about the label
being literally the vials label… a cool animation that leads to a stylish
place to present the entire info"), and sketched the third: a band wound
round a vial at the page's edge that unwinds into the panel. Iterated with
the owner — a taller band, half the vial on the page, a still instead of a
3D vial, a thicker roll, the page's paper behind it, unwinding visibly FROM
the vial; then no hold, once, by the clock, never wound back, 1.7 s — and
made permanent ("make the ribbon permanent too").

- **`components/spec-ribbon/`**: `RibbonBench` (the bench and the DOM
  panel), `RibbonOverlay` (the band's canvas and paper shader), `ribbon.ts`
  (geometry, print layout, script), `benches.ts` (the bench: the vial
  still, its model, the label's colours). README has the mechanism.
- **The three flagships** (owner: "make benches for GLOW and GHK-Cu too").
  They share the V4 container — their models differ only in the label's
  picture, measured byte for byte — and one label design, so one still of
  the bare container (`public/images/containers/v4-bare.webp`) and one set
  of label colours serve all three; no new render was needed. A short ladder (GLOW's one
  step, GHK-Cu's two) keeps a step's width from the left instead of
  stretching; a name never breaks inside a word (GHK-Cu's hyphen). Checked
  landed at 1024, 1440 and 1920: no overflow.
- **Every product** (owner, 2026-10-01: "every vial should have it in its
  product page, not only reta"): all 85 product pages open section 02 on the
  bench. Every product ships in the one container under the one label design
  (generic products are shot on RETA's model, re-lettered), so `benches.ts`
  is a single `BENCH`; the name and range are the product's own, drawn at run
  time — no asset per product. What the catalogue's tail needed: a name on the
  upright vial is fitted to the label's height as well as its width ("CJC-1295
  without DAC + Ipamorelin" is four lines); a range breaks only between its
  ends, after the dash, never inside "5 mg + 5 mg" (`unbroken`, in the panel
  and on the vial); a ladder's figures are sized to their step from the step
  count and the longest figure (L-carnitine's six "1200"s are set smaller
  than RETA's seven), and a unit of more than a word ("mg / 10 ml") goes
  under its figure. Checked landed on CJC-1295 + Ipamorelin, L-carnitine and
  RETA at 1440 and 390: no overflow, RETA unchanged.
- **As long as what it holds** (owner, 2026-10-01, on Survodutide: "glitchyness
  with the names and the info in some", "too much blank space when there's
  not enough info"): the name ran into the ladder (one long word in a fixed
  column), and 76 of 85 products have one or two presentations in a band
  built for seven. Across, the panel is now sized by its content — 55 % of
  the run to all of it; most products land at 60–80 % — and the band unwinds
  to its end. Each part has a most it takes of the run; the name shrinks by
  its longest word; a range breaks between its ends, and inside one only
  after a sign (Lipo-C's five components); a step widens to a long figure
  (Lipo-C's blend) and its figure shrinks to fit beside its unit. Upright,
  the ladder's columns are as wide as the longest figure needs. Audited on
  all 85 products at 375, 390, 768, 1024, 1440 and 1920: no overflow or
  overlap (it had found 2–4 px of overflow in RETA's ladder at 1024, and
  twelve products at 768).
- **Fallbacks**: reduced motion, no WebGL 2 — section 02 as it was. A
  failure after mount shows the panel at once (error boundary). The panel
  prints.
- **Upright on phones and tablets** (owner, 2026-10-01: "make this section
  work for phones as well, we could do the exact same thing but
  vertically"): under 64rem the bench is the wide one a quarter turn
  clockwise — the vial whole across the top (the half vial's mid-page cut
  "looks so weird"; now only the page's sides cut it), its band at rest
  reading as its label — logo, name and range, upright, which roll off and
  fade as it unwinds ("have the text start on the vial and then disappear")
  while the landing logo fades in — the band unrolling down into a panel
  whose content (stacked) sets its length, the stripe down its left with its
  notice set vertically, the heading above. The overlay works in the band's
  own frame (page boxes turned back, camera rolled a quarter), so the
  geometry, print and shader are the wide ones. A short unwind (a tablet, a
  phone's GLOW) carries one drifting logo instead of two. Checked landed at
  402, 375 and 768 wide (RETA, GLOW, GHK-Cu): no overflow; the wide bench
  unchanged at 1024, 1440, 1920.
- **Cost** (laptop, production build): no frames while scrolling, before or
  after; ~0.1 ms a frame during the run; 0.9 MB of GPU texture; canvas made
  within a screen of the bench; no multisampling at 2×.
- **Seam and label** (owner, 2026-10-01: the vial "not so empty, maybe leave
  the logo there", "the separation looks way too obvious"): the band's back
  prints the lockup a second time where the vial shows it once laid down
  (the panel's own lockup is gone); the wound part meets the panel level at
  the vial's edge (it sat 15–35 px below) but keeps its arc across the front
  (levelled flat it read as "a plain white rectangle"), one white paper lit
  from the front a little right (~75% at the rim, no grey seam), ink unlit by
  the sheen, and the vial's soft shadow on the band where it comes out from
  behind the glass.
- **The heading in the bench** (owner: "move the title so it's within the
  height of the vial, there's too much empty space"): beside the vial's
  shoulder, aligned with the panel's text, resting just above the band; the
  section is a heading's height shorter. Checked at 1024, 1440 and 1920, ES
  and EN, RETA and GLOW.
- **Guard**: `check:media` fails when the bench still is missing, when any
  product's model is another container than the still's — a fingerprint of
  every byte of geometry and every material setting, the label's picture
  aside (it tells the V4 from the old jar) — or when the still's model is not
  RETA's, the container every product without a model ships in.
- **Removed with the spike**: the flag, the two earlier versions, the label
  hooks in `VialModel` and `RetaCanvas` (`unroll`, `rig`, `SceneLighting`),
  and the `?vialcapture` mode that rendered the still (DEFERRED_POLISH).
- **Owner to judge**: the CLS when the bench replaces the plain section
  after hydration (it is below the fold on a laptop); whether GLOW and
  GHK-Cu should keep the flagship label's navy band (their real labels are
  navy; their worlds are amber and copper); on a real phone, the upright
  bench — its feel, its frame rate (4×-throttled: a steady 60), and the
  sticky header over the vial at some scroll positions.
- **Status**: flagship idea #2 is complete and permanent — on every product
  page since 2026-10-01 (it began on RETA, GLOW and GHK-Cu); wide and upright. Idea #3 is next; nothing of it is built.

## 8ah. The stand-in matches the live vial (2026-09-30)

Owner: "fix the stand-in so it matches the 3D vial". Measured first (product
page, stand-in alone vs canvas alone): on a laptop the live vial sat ~5%
right and low of the stand-in, narrower and more foreshortened; on a phone it
was ~30% larger and seen from below. Cause: the presenter's canvas covered the
whole stage, so the vial was off the camera's axis — a quarter of the way
across on a laptop, near the top of a 1,600 px column on a phone (the stage
runs on under the purchase panel). The stand-in was the catalogue's front-on
studio photograph and could match neither.

Owner chose to **straighten the 3D** rather than photograph one stand-in per
screen size:

- **The live box.** The product page's canvas is now the media frame grown by
  `LIVE_FRAME_MARGIN` (0.2) on every side (`product/liveFrame.ts`), with the
  vial at its centre — a constant anchor, no measuring. Every screen sees it
  straight on through the same lens; the refraction pool is centred behind
  it; a phone draws a canvas the frame's size instead of the whole column.
- **The local backdrop card is not drawn on the product page.** It was centred
  on the old canvas, not the vial (mid-stage on a laptop, behind the purchase
  panel on a phone), and in the smaller box its edges would show. The world's
  field lights the space; the glass's refraction pool is unchanged.
- **The stand-in is the live vial's photograph**:
  `npm run capture:specimen -- reta glow ghk-cu --stage` photographs the
  canvas alone, as the first frame draws it, crops it to the vial and records
  its box, centre, upright box and on-screen lean (14.92°) in `specimens.json`
  (`stand-in-reta-v7.png`, `stand-in-glow-v4.png`, `stand-in-ghk-cu-v4.png`).
  `STAGE_NUDGE` and the restated presenter geometry are gone.
- **Measured after:** stand-in vs live at 1440×900, 1280×720, 402×874 and
  375×667 — edges within 1–2 CSS px, mean difference 1.3–2.0 / 255 (was
  10–13); on the production build, phone GLOW 1.55.
- **The flight** still leaves the card upright and takes the lean as it lands
  (the element is the upright box turned to the lean, holding the photograph
  turned back); verified frozen at 0 / 150 / 400 / 760 ms, laptop and phone.
- **Guard.** `check:media` fails when a flagship's stand-in was taken from
  another model or another `LIVE_FRAME_MARGIN`, or a flagship has none.
  Changing the presenter's lighting, materials or pose also needs a re-take;
  nothing can check that.
- **Homepage: GLOW and GHK-Cu no longer arrive stretched** (owner: "the
  pre-3d-render pictures for Glow and GHK-Cu look really stretched"). The
  shared canvas, carried from RETA's wide box into GLOW's narrow one, drew the
  new scene's first frames at the OLD size and faded them in stretched by the
  browser — GLOW's vial at half its width on a phone, a quarter on a laptop,
  for up to seven frames; GHK-Cu ~9%. `SharedCanvas` now reports a scene drawn
  (which starts the fade) only once the renderer has the box's size and has
  presented a frame at it (`RevealWhenSized`). Measured per frame through a
  homepage scroll, phone and laptop: 0 stretched frames (was 4–7 per
  handover); the fade now starts 150–220 ms after the move instead of at once.
  Confirmed in iOS Safari (simulator).
- **No stall scrolling back up to the vial** (owner, 2026-10-01: "when
  scrolling back up it staggers"). The product page gave up its canvas once
  the stage was 40% of a screen away, and rebuilt it on the way back — a new
  context, the label's upload and the programs' link: one ~60 ms frame and
  two dropped, just before the vial came back into view. The presenter now
  keeps its canvas once granted, until another stage needs it
  (`useVialStage`'s `keep`; only the product page asks), and its loop is
  `FrameBudget` (was the phone's `PhoneFrameBudget`) at every frame: nothing
  drawn while off screen (was 60 a second within the margin), and its clock
  resumes where it stopped. Measured, laptop, after scrolling to the foot and
  back: 0 draws while away, no long tasks, first frame back ≤ 1.5 ms. The
  homepage is unchanged.
- **Owner to judge on a real phone:** the live vial no longer seen from
  below, and the take-off from the card (the card's studio vial gives way to
  the live vial's photograph as it leaves).

## 8ag. The vial transition, made permanent (2026-09-30)

Owner: "make it a permanent feature" — the catalogue card → product page
flight, built as a spike behind `NEXT_PUBLIC_SPIKE_VIAL_TRANSITION` and
committed in `9a6d1d5`. It is now in every build. Mechanism, pictures and
traps: `src/components/vial-transition/README.md`; the decision and its rules:
CONVENTIONS §11 (the one exception to the static product page).

- **Moved** `src/spike/vial-transition/` → `src/components/vial-transition/`;
  the build flag and the `?vtdebug` phone log are gone; `SpikePage` is
  `PageTransition`; the canary `ViewTransition` types are `src/types/`.
- **Pictures** moved beside the stills they were cut from:
  `public/images/products/<slug>/studio-vN-ground.jpg` and
  `studio-vN-specimen.png`. Re-checked against the registered stills on disk
  (mean difference 0.41–0.56 / 255, JPEG noise).
- **Staleness guard.** `check:media` fails when a product's declared studio
  still and its layers disagree — a re-render must be followed by
  `npm run capture:specimen -- <slug>` (new script; it now also compares the
  layers with the registered still and fails above a mean of 2).
- **Area pages** (`/productos/area/…`) use the same grid, so their cards were
  already origins; the page is now wrapped in `PageTransition` and gives way as
  the catalogue does. Other compound rows on that page do not travel.
- **What changes for a visitor without a card click:** the flagship product
  pages stand in with the studio vial while the canvas boots (no drawn
  stand-in), and Semaglutide's page shows its split still. Both were the
  spike build's behaviour the owner reviewed.
- **Verified** on a production build (:3110, headless Chrome): the typed
  flight from the grid (RETA desktop, Semaglutide desktop), the strip and
  grid on a phone (RETA, GLOW), and an area page's grid; three.js stays out of
  the catalogue's and product pages' initial scripts.
- **Not in development.** The morph needs the destination prefetched, and
  `next dev` does not prefetch: on `npm run dev` the navigation is plain.
- **Deferred** (DEFERRED_POLISH, top): drawn plates travelling as objects.
  (The flagship stand-in was fixed the same day, §8ah.)

## 8ae. The recordless audit (2026-09-26)

Owner brief: investigate every catalogue product without a scientific
profile, and write one only where public, compound-specific literature
supports it. "No defensible record" was an acceptable answer; coverage was
not the goal.

**Method.** PubMed (E-utilities) and Europe PMC, by product name, alias and —
for the bioregulators — sequence. A paper counted only once a source tied its
substance to the product's name in the literature. Reference metadata was
copied from PubMed's records and cross-checked with Crossref where PubMed has
no DOI.

**Two independent audits (Codex, 2026-09-26) found the drafts unreliable in
places**, and they were reconciled against the sources. The first round: a
potency figure the paper reports two ways, a duration measured on a modified
analogue, a non-significant DNA-damage result stated as a finding, participant
and transcript counts, FSH suppression placed in the ovary instead of the
pituitary, and a gene-therapy trial summarised inaccurately (removed). The
second: where those conflicting IC50 values actually sit, the subgroup sizes
behind the DSIP endocrine experiments, that Pinealon was given BEFORE the
methionine loading (a prevention design), the three donors behind the
induced-neuron work, cDNA against protein for FS344, and the Reichel
correction, now read. Reconciliation notes are in the commits that made the
corrections.

**Not every statement rests on a full text**, and the batch does not claim
otherwise. Where the full text is open it was read; the rest are bounded to
what their abstracts state. Two questions are left open in the profiles
themselves for a human reviewer: whether Fridman's methods support "synthesis"
rather than protein abundance, and what peptide form Levdik's rat experiment
used.

**What these profiles establish, and what they do not.** They establish the
literature's name or sequence for a compound and what studies of that
literature substance report. They do not verify the identity, purity, salt,
form, tag, processing or equivalence of any NEOGEN material — no document
does yet (`content/identity.ts` is empty).

**Drafted (batch 6, `owner-review`, nothing renders yet):**

None of the mappings below establishes the sequence, salt, form, processing,
tags, purity, activity or formulation of anything in NEOGEN's inventory. That
needs product documentation and cannot be settled with literature.

| Product         | Literature identity / nomenclature                                                | Evidence cited                                                                |
| --------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| PE-22-28        | 7-aa spadin fragment, named in its design paper                                   | one study: cells + mice                                                       |
| DSIP            | the peptide isolated in 1977; no gene, protein or receptor isolated (2006 review) | small human studies, weak/null/mixed                                          |
| Follistatin 344 | FS344: 344-aa preprotein, FS315 after signal-peptide removal                      | review, product analysis, case series; gene therapy described only as a limit |
| HMG             | not a single defined peptide: urinary FSH + LH preparations                       | Cochrane review of RCTs                                                       |
| Gonadorelin     | GnRH (WADA list) / LH-RH (analytical literature)                                  | Cochrane review (4 small RCTs, inconclusive)                                  |
| Pinealon        | EDR                                                                               | cells + rats                                                                  |
| Vesugen         | KED                                                                               | cells and rat tissue (one null result)                                        |
| Cortagen        | AEDP, designed from Cortexin's amino-acid analysis                                | rats + mice                                                                   |
| Cardiogen       | AEDR                                                                              | one rat tumour study                                                          |
| Cartalax        | AED                                                                               | one cell study                                                                |

**Not drafted:** SNAP-8, Adamax (both), Crystagen, Lipo-C (both), Lemon
Bottle, Relaxation PM, SUPER Human Blend, Healthy Hair Skin Nails Blend, the
three waters — reasons in §8j and in `content/review.ts`.

**To publish:** the owner reviews the science and sets
`BATCH_6_RECORDLESS_AUDIT` to `approved`. The content checks pass with the
batch in either state. They are structural — sources resolve, vocabulary is
clean, identifiers are well formed — and they do not check that a statement
represents its source, which is what the owner's review is for.

## 8ad. The compendium's Quick Record (2026-09-25)

Owner brief: turn the compendium drawer into a research interface — understand
a compound, explore its evidence, inspect safety, decide whether to open the
full record — with EXOMA as an information-architecture reference only, no
invented science, and science / NEOGEN product / lot documentation kept apart.

**Before:** the drawer showed one lead sentence, statement and source counts,
the areas, and two links. No sources, no safety information, no way to link
to it.

**Now:** a strip under the name ("5 sourced statements · 3 sources ·
2022–2023"), then four views:

- **Overview:** the lead sourced statement; "In this record" rows that open
  the other views; where the compound is studied (areas and research lines);
  glossary terms; molecular identity or a sentence saying none is approved
  (the identity registry is empty); then the NEOGEN product zone —
  presentations with prices, documentation counts by level, a link to
  `#calidad`.
- **Evidence:** mechanism, published research and by-area findings, each
  linking to its section of the record.
- **Safety & limits:** the research-use status, statements tagged `safety`,
  statements tagged `limits`, and the record's technical notes marked as not
  sourced. With nothing tagged it says so, and that absence of data does not
  mean safety.
- **Sources:** numbered as in the record, each listing the statements that
  cite it (as buttons that jump back).

Every `[NN]` opens its source inline, and from there "See in Sources". Deep
links use `?ficha=&vista=`. Prev/next keeps the current view. Compounds with no
record get a single panel. On a phone the sheet is 92dvh and the footer is two
rows (record, then ← product →).

**New data, none of it prose:** an `aspect` tag on 26 existing statements
across 25 compounds (shared GH-axis and Tewari limits included), set by hand.
The JSON route is `/api/compendio/<locale>/<slug>`. Conventions §17d.

**Data the drawer exposes as thin:** 61 of 62 records have no summary (the
Overview leads with a statement instead); no study-model or evidence-level
fields exist, so the drawer cannot say "in vitro / animal / human" except
where a sentence says it; identity is empty; 0 quality documents, so every
documentation count is 0; 23 compounds have no record.

**QA:** 375 (ES), 768 (EN), 1440 (ES) — open, tabs by keyboard, cite → source
→ statement, step, Escape, deep links, no-record compound, long references;
axe 0 violations, no overflow, no console errors.

## 8ac. Design and UX audit pass (2026-09-24)

Owner brief: act as design director, audit the rendered product at 375 /
430 / 768 / 1024 / 1440 in ES and EN, fix what matters, preserve what is
strong, no brand rebuild, no behaviour changes. Audited on a production build
with the shop switched on and placeholder test keys (no real payment), orders
seeded in memory for post-purchase and the console.

**Found and fixed**

- Checkout exposed engineering ("every amount is computed on the server")
  and spent a phone's first screen on a masthead; the step strip scrolled so
  that on step 05 only 01–03 were visible; completed steps were marked by a
  stray-looking dash; after a failed submit the error summary sat under the
  sticky header with focus on `<body>`; the review table clipped its amounts
  at 430px; the summary said "Días hábiles 1". Now: record-scale masthead
  with no lede, "Paso 5 de 6 · Pago" plus segments on phones, a filled track
  with ✓ on wider screens, the summary focused and scrolled clear of the
  header, a four-column review table on phones, "Entrega estimada · 1 día
  hábil".
- The bag said "IVA incluido en el precio mostrado" while checkout said
  prices WILL include IVA once confirmed. The bag now uses the checkout's
  (conservative, owner-stated) wording. "Añadir al carrito" on the PDP's
  "Los otros mundos" now says "bag" like every other surface.
- Post-purchase: the confirmation printed its headline twice; the status
  page's h1 was "Estado del pedido" with the answer below it. Both now lead
  with the state sentence as h1 ("Tu pedido va en camino").
- Operations console: sections were boxes with grey header bars; eleven view
  tabs overflowed a laptop; phones saw three of nine columns; no obvious next
  action; a developer note about `data/quality/lots.ts` shown to operators.
  Now: ruled document sections, work-queue and record tab rows that wrap,
  order blocks on phones with all three states, a "Siguiente paso" line with
  the one likely action, secondary controls demoted, "Espera pago" instead of
  "No elegible".
- Storefront: on tablets the generic PDP stacked an ~850px plate above the
  buy box (now two columns from 48rem); the flagship's ghosted name ran
  through the format picker when stacked (removed below 64rem); the price
  floated mid-column when the quantity row wrapped; the light header was
  translucent enough for vials to show through the nav (88% → 96%); anchors
  and focused fields landed under the phone header (scroll padding now
  follows `--header-height`).
- Unmatched URLs showed Next's unbranded English 404 with no `lang`
  (pre-existing: two root layouts). Now `app/global-not-found.tsx`
  (`experimental.globalNotFound`), bilingual, real 404 status.

**Deliberately unchanged:** the homepage (approved; still strong), the
catalogue and its phone shelf, flagship buy boxes and world bands, the
research hub, compendium and records (one separator added to the phone
section strip), the email templates, Mercado Pago's card fields.

**Still worth a future pass:** the flagship product stage on tablets (the
stacked 3D stage still pushes commerce down at 768px); the console's view
tabs take several rows on a phone (a select may serve better); the
specifications section repeats the presentation ladder twice; mono body
copy in shipping notes is tiring at small sizes.

**QA:** axe (WCAG 2.2 AA) and horizontal-overflow sweep, 0 problems, over 13
public pages, 6 console pages and all 9 checkout/post-purchase screens at
375, 768 and 1440; English checkout at 430; every gate passes.

## 8ab. Commerce + operations pass (2026-09-23)

Owner brief (overnight, substantial autonomy): build NEOGEN's own
provider-independent order operations around the existing Mercado Pago
checkout — order model, event history, operations console, fulfilment,
inventory, lots, shipping boundary, customer status, notifications,
refunds/disputes, analytics, observability, CFDI readiness — without new
vendors, invented data, or weakening payment safeguards. Full reference:
**`docs/OPERATIONS.md`**; invoicing: **`docs/INVOICING_READINESS.md`**.

**What existed and was preserved:** the NEOGEN order id and frozen snapshot;
the payment state machine, `reconcileSnapshot` (amount + reference checks),
attempt claiming with idempotency keys, global provider-event dedupe, the
webhook, the Postgres adapters; the outbox abstraction and `none` channel;
the lot registry and its supplier-reference privacy; the ownership-cookie
access model. `transition()` still refuses `paid`.

**Changed deliberately (deviations, with reasons):**

- The dormant `status` field (always `placed`) is replaced by `fulfilment`;
  stored orders are upgraded on read and migration 002 backfills list
  columns. `order.state` keeps its name as the payment axis.
- `submitPayment` now holds stock before calling the provider; a short
  tracked SKU closes the attempt as `out_of_stock` (a new NEOGEN decline
  reason) without a charge. Untracked SKUs behave exactly as before.
- Mercado Pago `processed/refunded` maps to `refunded` (the refund
  reference and the status page disagree; see PAYMENTS §3). Documented
  refund 409s count as submitted.
- Notifications are now level-triggered from the order's state; the
  order-placed message ids are unchanged.
- `scripts/lib/ts-resolve.mjs` maps `next/headers|navigation|server` so the
  checks can import modules that use them.

**Gates:** new `check:operations` (313 assertions) in `npm run check`;
`check:payments` 208 (stock holds around real submissions, signal
redaction, refund mapping); `check:content` scans email and console copy.
Negative control: removing the paid guard from `advanceFulfilment` or the
pending-shipment cancel failed exactly those assertions.

**Browser QA (production build, scratchpad server with seeded memory
orders, 1440 and 375):** sign-in (wrong password refused, cookie httpOnly /
Strict / `/ops`), every list view and search, queued → preparing → ready →
dispatch with tracking (http URL refused), two tabs pressing "ready to ship"
(one transition, one refusal), refund without confirmation and without a
configured provider refused, disputed attention, notes, packing slip (also
printed to PDF), inventory write-off below reserved refused, receipt
recorded, outbox all "not sent", preview sandboxed, sign-out. Customer
status: no cookie / wrong-order token / forged token → "not found"; signed
link → status with the token stripped; ES and EN. axe: 0 violations on every
console and status page at both widths. One 375px overflow on the console
list (hidden labels escaping the table scroller) was fixed.

**Not built, on purpose:** any carrier, email, analytics, monitoring, ERP or
PAC integration; partial refunds; warehouse locations; stock by lot;
backorders; customer accounts; a customer "look up by email" form (weaker
than the signed link); cron jobs; seeded stock or lots.

**Owner decisions / data now blocking** (also §6): email provider and
operations destination; courier and rates; refunds policy; who operates the
console; lot receiving process and whether lots are mandatory before
dispatch; first stock counts; analytics product (and consent); monitoring
vendor; PAC and SAT keys; database provisioning (unchanged).

## 9. Recommendation for Phase 13 (not approved)

Photography and first evidence together, for RETA, GLOW and GHK-Cu: shoot the
flagships (layouts already accept the media — it is a registry exercise, and
Phase 12 made the fallback good enough that this is no longer urgent), and
ingest the first real COA or Janoshik report for one exact presentation to
exercise the evidence chain end to end. Durable persistence follows once the
vendor and counsel questions are answered.

## 10. Things that do not travel with the repository

- **Conversation history** from earlier sessions (the briefs and reports).
  This file is the substitute.
- **Claude auto-memory** is a local file under `~/.claude` on the owner's Mac.
- **Artifacts** — e.g. the Phase 8 "Discovery Area Review" owner-review page —
  belong to the claude.ai account that published them.
- **claude.ai connectors** (ClickUp, Google Drive, Figma, Canva) are per
  account and must be reconnected.
- **Session scratch** (the Playwright screenshot, axe and overflow scripts,
  and before/after screenshots) lived in a per-session temp directory and is
  gone. The method is described in "Start here", above.

## 8bl. Mercado Pago quality checklist — and what is not shared (2026-10-13)

The owner connected the Mercado Pago MCP (application **NEOGEN**,
`2107697494236035`) and a Vercel MCP (project `neogen-website`). The quality
checklist was read through the MCP and compared with the adapter.

- **Met:** payer email, external reference, the JS SDK and its secure card
  fields (Card Payment Brick), HTTPS/TLS, signed webhooks, result messages,
  refunds, order lookup, chargebacks (→ disputed).
- **Added:** `NEOGEN` as `statement_descriptor` (owner).
- **Owner decision — not shared:** the checklist also asks for payer name,
  phone and address, line items (with category), and the device id. A
  version sending them was built and then **reverted before any commit**:
  "I don't want details shared with Mercado Pago." Data minimisation stays
  (`PAYMENTS.md` §7). Do not reintroduce any of these without the owner
  asking.
- **Open:** Mercado Pago's automatic evaluation (`quality_evaluation`) on a
  sandbox order placed within 7 days, to learn whether the omissions block
  go-live or only lower the score.

**Webhook test on Preview (C1), first run, 2026-10-15.** The panel's
"Simular notificación" reached the app and passed the signature check (so
the bypass and the NEOGEN app's secret are right) but answered 503: Mercado
Pago calls the simulated id `123456` invalid (400), which `fetchStatus` read
as an outage. Fixed: 400 joins 404 as "not found" → 200 `unknown_payment`
(`check:payments`). A real APRO order (`NG-MVAC9ZDH-5QZ`,
`ORDTST01M51869R72KTCSVAFWQSAQ5EK`) then got **401**: it was charged with
test credentials of a different Mercado Pago application (`739441805860620`)
than the one whose webhook secret Preview holds (NEOGEN, `2107697494236035`),
so its signature cannot match. Proposed to the owner: Preview uses the
NEOGEN application's own test credentials, so charge, webhook and secret
come from one app (and the MCP's `quality_evaluation`, which refused the
other app's order on ownership, can run).

**C1/E1 closed, 2026-10-15.** The test credentials turned out to belong to
Mercado Pago's own test account for the app (`739441805860620`), which signs
its orders' notifications; NEOGEN's app secret could never verify them.
Configured as Mercado Pago's documentation says: signed in as the test
account, webhook in its "Modo productivo" tab (Preview URL with the bypass,
Order topic), its secret in Preview's `MERCADOPAGO_WEBHOOK_SECRET`, redeploy.
Order `NG-MVADR557-9IR` (`ORDTST01M51AFNRZH7T6YXZKV2NR9DHH`): Mercado Pago's
log shows **200**. Correction to the earlier plan: no "Pago: evento repetido"
appears for this case — the card answer already recorded the same payment
fact, so the notification is deduplicated before the order is loaded and the
history is untouched. LAUNCH_PLAN 1.3 rewritten with the working setup.
Runtime logs: the Vercel MCP now has the team scope; Hobby keeps one hour.

## 8bm. D12, legal, domains (2026-10-15)

- **Owner:** "Legally we're good, let's do what's left of the coding." A1 is
  recorded as closed on the owner's word; the legal texts (B1) are still
  needed as content for the policy pages (D3).
- **Domains (B7):** the owner's domains have a problem at NIC México /
  Cloudflare, both "working on it". Blocks C5 (domain on Vercel, HTTPS) and
  the production webhook (C4), not development.
- **D12 built.** The owner approved the proposal ("release after 60
  minutes"); built in a safer form: past `PAYMENT_EXPIRY_MS` (1 hour since
  the attempt) a check asks Mercado Pago to **cancel** the order
  (`PaymentProvider.cancel`, `POST /v1/orders/{id}/cancel`, key
  `<order>:cancel:<attempt>`), then fetches and applies the resulting state.
  Accepted → `payment_failed` (decline "cancelled"), stock released by the
  usual hold policy, customer can pay again, and no late payment can arrive.
  Refused (settling) → nothing changes, `payment_stalled` stays, signal
  `payment.expiry_refused`. Unreachable → the next check retries. Runs from
  every reconcile path (daily job, console button with a new
  `reconcile_expired` message, the customer's page refresh); summary counts
  gain `expired`. `check:payments`: 269 assertions, with a negative control
  (expiry disabled → the D12 tests fail).
- **Limit:** on Vercel Hobby the job runs once a day, so an abandoned
  payment's stock can stay held up to a day unless someone opens the order.

## 8bn. B4/D4 — stock shown as a state, never a number (2026-10-15)

**Replaced in part on 2027-01-01 (§8cu):** no stock no longer stops a sale, and
"Agotado" is only for a product the owner withdraws by hand. Quantities are still
never shown.

Owner: "Customers should NOT see exact inventory quantities. Only show
availability state such as Agotado / Sold out." Built:

- `customerAvailability(curated, level)` (`domain/inventory`): the curated
  map (`data/commerce/availability.ts`) is the base; a **counted** variant
  with nothing available becomes `unavailable`, unless curated
  `made-to-order`; an uncounted variant is never called sold out.
- `availabilityFor(ids)` (`server/availability.ts`) combines it with the
  inventory store's levels; if the store cannot be read it falls back to the
  curated map (signal `inventory.sync_failed`, view `availability`). Used by
  the catalogue, the product page, Atlas subjects and checkout pricing
  (`priceLines`/`reprice` take the source as a parameter, so
  `check:checkout` stays free of server modules).
- Catalogue, area and product pages: `revalidate = 300` (ISR), so
  "Agotado" follows the counts without a rebuild; checkout reads live stock,
  so a stale page can never sell a sold-out variant.
- Labels: `commerce.availability.unavailable` and `commerceUi.soldOut` are
  now "Agotado" / "Sold out".
- Tests: `check:operations` (the rule, 9) and `check:checkout` (a sold-out
  line is removed and disclosed, 3).

## 8bo. B14 — watching production with Vercel logs (2026-10-15)

Owner: Vercel logs, no paid monitoring service, don't overengineer.
`OPERATIONS.md` §10b: where to look, a 5-minute daily routine and a table
of every signal (meaning, what to do). The key fact: **Hobby keeps runtime
logs one hour**, so the durable record is `/ops` → "Requiere atención",
`/ops/mensajes` and the uptime monitor; logs are for diagnosing something
happening now. One gap found and closed: a webhook failing its signature
(401) logged nothing — the cause of an hour's search on 2026-10-15 — and now
emits `payment.webhook_unauthenticated` (`check:payments`). A dedicated tool
later is a new `Sink` in `observe.ts`. D9 is covered by this.

## 8bp. B6/D2 — transactional email through Resend (2026-10-15)

Owner: Resend; application side now, without assuming a verified domain;
configuration from the environment; production sending gated; integrated
into the existing outbox, not a parallel system.

- **Adapter** `domain/notifications/adapters/resend.ts`: one `fetch` to
  `POST https://api.resend.com/emails` (no SDK), body = `renderEmail`
  output (what the console previews), `Idempotency-Key:
<message id>:<attempt>`, tags `kind` and `order`. Error mapping from
  Resend's error reference (2026-10-15): 401/403 → `unconfigured`
  (retryable), 400/422 → `rejected` (not retried), 409/429/5xx/no answer →
  `provider_error` (retryable). Never throws.
- **Gate** `readResendConfig`: sends only with `RESEND_API_KEY`,
  `EMAIL_FROM` and `EMAIL_SENDING=enabled`; `EMAIL_OPERATIONS_TO` for
  operations email; `EMAIL_REPLY_TO` optional; `EMAIL_REDIRECT_TO` for
  Preview testing, refused on `VERCEL_ENV=production`.
- **Outbox**: `NotificationChannel.send` gained `{ attempt }`; `dispatch`
  and the new `retryOwed` share one send path; `worthSending` stops after a
  `rejected` or 8 recorded failures. Retries: every order change, the daily
  job (`emails` in its summary) and "Reintentar envíos" in `/ops/mensajes`,
  which also shows attempts, the last error, and the names of missing
  variables.
- **Locale**: customer messages carry the order's locale; operations
  messages are Spanish (unchanged architecture).
- Tests: `check:operations` §15b (configuration, ES/EN subjects,
  recipients, headers, redirect, error mapping, outbox failure/retry/give-up;
  negative control on the key) and `check:payments` (a payment succeeds and
  the order is paid while Resend is down; the retry sends one customer and
  one operations email, never twice).
- **Owner actions**: Resend account and API key; verify the sending domain
  (DNS, waits on B7); choose `EMAIL_FROM`, `EMAIL_OPERATIONS_TO`,
  `EMAIL_REPLY_TO`; then `EMAIL_SENDING=enabled`. The privacy notice must
  name Resend as a processor.

## 8bq. B11 — English ships in V1: the purchase journey audited (2026-10-15)

Owner: "English DOES ship in V1 … do not hide, remove, disable, or defer the
English experience"; audit the English purchase journey, fix plain
implementation omissions, never invent translations for scientific content.

**How it was audited.** (1) A static scan of every customer-facing
component, page, checkout, payment and order module for Spanish string
literals outside the dictionaries; (2) a scan of `en.ts` for Spanish
values (it is typed against `es.ts`, so no key can be missing); (3) a
browser walk in English on an isolated copy (commerce on, in-memory
storage, dummy Mercado Pago values, nothing charged): catalogue → product →
bag → contact (with validation errors) → shipping → delivery → review and
declaration → payment page → order status; plus "Track my order", FAQ, the
homepage, Research hub, a compound record, the three flagships, an area
page and 404s, reading visible text and `aria-label`/`alt`/`placeholder`/
`title`; (4) every English email kind rendered and scanned.

**Found and fixed (implementation omissions):**

- **Product image alt text was Spanish on English pages** (the four studio
  stills — read aloud by screen readers). The media registry now declares
  `alt: { es, en }` (`SourceImage`), `productMedia/stillMedia/commerceStill`
  take the locale, and `ProductCard`, the catalogue, area, home and product
  pages pass it. `check:media` requires both languages.
- **404s ignored the address's language**: `/en/…` unknown pages answered
  in Spanish. Both 404s stay **static** (a first attempt that read request
  headers made every page under `[locale]` dynamic and was reverted).
  `[locale]/not-found.tsx` carries both languages and CSS shows the one
  matching the layout's `<html lang>`; `global-not-found.tsx` (no layout)
  renders Spanish on the server and switches by the path in the browser
  through `useSyncExternalStore` — no hydration mismatch (verified on a
  production build: correct language, `lang` and no console errors). Without
  JavaScript it stays bilingual, Spanish first, as before.
- Test added: every English email kind, rendered, carries no Spanish
  (`check:operations`).

**Clean:** the checkout (labels, validation, delivery, declaration, payment
page, test-mode notice), the Mercado Pago card form (`en-US`), the order
status and lookup pages, Simple Effects and StudiedFor in English, Research
and the flagship pages. Remaining Spanish on English pages is by design:
the language switch ("ESPAÑOL"), Mexican state names, author surnames, and
the Spanish route segments of the URL scheme (`/en/productos`, `/pedido/`),
which are architecture, kept as asked.

**Not audited because it does not exist yet:** the legal pages (B1 —
English versions needed from counsel if English ships), and a paid order's
confirmation as seen after a real charge (the status page was audited for
an unpaid order; its paid-state strings are dictionary entries, scanned).

## 8br. D1 — Skydropx shipping (2026-10-15/16; `27d5e19`)

Owner B2: Skydropx is NEOGEN's V1 shipping aggregator, domestic Mexico; no
temporary flat rate. Built against Skydropx's official OpenAPI reference
(`pro.skydropx.com/es-MX/api-docs.json`, "Skydropx API v1", fetched
2026-10-15): OAuth client credentials (2 h token), quotations polled until
`is_completed`, rates valid 24 h, `POST /shipments` with `unique_shipment`
(replay per rate for 96 h, 409 while in progress), labels from the
shipment's package `label_url`, cancellations, webhooks signed HMAC-SHA512
over the raw body.

**Architecture kept.** The existing `ShippingProvider` contract was
extended (address-based quote, shipment snapshot, verified webhook) rather
than replaced; checkout, order totals, payments, inventory holds,
notifications and the console all extended in place. No migration: the
order is JSONB; shipment ids are indexed in `neogen_order_provider_refs` as
`shipment:<provider>:<id>` (`indexedRefs`, both adapters) and tracking
events dedupe in `neogen_provider_events`.

**One design extension, stated:** labels are bought on PAYMENT, before an
operator packs — so provider-created shipments exist from fulfilment
`queued`, and a carrier pickup fulfils the order from `queued`/`preparing`/
`ready_to_ship` (`updateShipment(..., fromCarrier)`). Manual shipments keep
the `ready_to_ship` rule.

**Guarantees and where they live:** customer price and free shipping —
`domain/checkout/shipping.ts` (server-only rule, stored quote is the only
source); stale/expired rate — `currentDelivery` in checkout actions
(re-quote same service, reprice → review notice); paid-only, single label —
`needsBooking` + `requestBooking` (version-locked record) + `unique_shipment`

- compare-and-set `rebook`; failure after payment — booking `failed`,
  order stays paid, stock held, `shipping_failed` / `shipping_unbooked`
  attention; tracking — `applyTracking` (dedupe, transition table, walk
  through `in_transit`); cancellation — `cancelOrder` marks
  `cancelRequestedAt`, operator cancels at Skydropx (`cancelLabel`),
  refusal recorded; customer — `exceptionDetail` (ES/EN) and the
  `order.delivery_issue.customer` email (once per shipment).

**Data to Skydropx:** destination postal code/state/city/colonia for quotes
(since 2027-01-01, sent while the address is being typed, before "Continuar");
recipient name, street, colonia, notes and phone for labels; NOT the
customer's email (the label uses `SHIPPING_ORIGIN_EMAIL`). The privacy
notice must name Skydropx and the carrier.

**Carrier estimates** are shown as the carrier's ("N días, estimado de la
paquetería"), never as business days, and omitted when Skydropx gives none.

**Tests:** `check:shipping`, 144 assertions against a fake Skydropx. Negative
controls (each made the suite fail): removing the booking-record guard,
turning off `unique_shipment`, skipping the webhook signature, breaking the
free-shipping rule. "No label before payment" survives the removal of any
single guard — the payment state, the fulfilment state and the service
check each enforce it.

**Not verified live:** no Skydropx sandbox credentials exist yet; the
sandbox API host is to be confirmed with Skydropx (the reference names only
production). The quoted delivery step was type-checked and unit-tested but
not walked in a browser against Skydropx; do it in the staging test
(`OPERATIONS.md` §6a).

## 8bs. Free-shipping subsidy; Skydropx contract verified (2026-10-18; `0bce22c`)

**Owner policy:** at MX$10,000+ merchandise, the cheapest eligible quoted
rate is NEOGEN's subsidy; that option is free, a faster one costs the
customer only the difference; below the threshold the customer pays the
rate. Server-side only (`shippingSplit`, `selectQuoted`); the subsidy's base
is the stored quote's cheapest rate, so nothing posted can enlarge it; a
re-quote recomputes it from the fresh rates. Persisted on the selection:
`cost`, `subsidyBase`, `subsidy`, and the charge (`price`). ES/EN copy on
the delivery options (free note, "you pay only the difference"), review
and receipt; `/ops` shows cost, subsidy and charge.

**Contract verification** (matrix in `OPERATIONS.md` §6b). Corrected in the
adapter: OAuth JSON fallback (the reference contradicts itself); the
shipments path's trailing slash; 422 parsing (`errors`, `error_code`) with
a re-quote only for `errors.rate_id`; quote 422 blames the customer only
for `address_to`; rates needing origin verification or without a tariff
are never offered; `error_detail` marks a failed booking; Created/Error
webhooks read the shipment; a repeated provider answer writes nothing (it
used to bump `booking.updatedAt`). The fake now models the documented
contract. `check:shipping`: 174 assertions; negative controls for the
subsidy, the threshold, origin-verification filtering, the re-quote
trigger and the token fallback.

**Still UNVERIFIED until a real sandbox call:** the sandbox API host, the
token request encoding, the refusal body for an expired rate, the
`workflow_status` values, the real rate validity, webhook retry behaviour.

## 8bt. B7 — the domain (2026-12-05)

The NIC México / Cloudflare registration block is lifted. Checked in Vercel
and over DNS/HTTPS, not assumed:

- **The domains are `neogenpeptides.mx` and `neogenpeptides.com.mx`**, not
  `neogen.mx` as earlier docs assumed (`neogen.mx` is not in the Vercel account and resolves to an IONOS host).
  All four hostnames (apex and `www`) are attached to the `neogen-website`
  project and verified; DNS is Cloudflare, DNS only, pointing at Vercel; the
  Let's Encrypt certificate is valid to 2027-03-04.
- **Canonical: `https://www.neogenpeptides.mx`** (owner). The two `.com.mx`
  hostnames redirect to it with 308, set by the owner in the dashboard (the
  Vercel MCP cannot edit a project domain) and confirmed in the project's
  domain settings. From outside, every hostname still answers 302 to Vercel's
  login first, so the redirect hop itself is to be checked once protection is
  narrowed (Stage 4).
- **`NEXT_PUBLIC_SITE_URL=https://www.neogenpeptides.mx`** set in Vercel,
  Production scope, plain. It is read at build time, so it applies with the
  next Production build (Stage 4 merge); the live Production is still the
  2026-10-07 `main` build.
- **Vercel Authentication covers the custom domains** (every URL, including
  `/api/health`, answers 302 to Vercel's login). Right while building; before
  launch it must be narrowed to previews, or Mercado Pago's production webhook
  (C4), the uptime monitor (C9) and the processor's review cannot reach the
  site.
- **No mail DNS on either domain** (no MX, SPF or DMARC). Sending needs the
  Resend domain records (B6); receiving a support address needs a mailbox or
  forwarding (Cloudflare Email Routing is the free option).
- Test fixtures in `scripts/check-*.mjs` keep `https://neogen.mx/...` as
  request hosts; they are fixture URLs, not configuration, and were left.

## 8bu. B6 — Resend live on Preview (2026-12-05)

- **Sending domain: `neogenpeptides.mx` itself**, not the `mail.` subdomain
  first suggested: the owner used Resend's automatic Cloudflare setup, which
  published DKIM (`resend._domainkey` TXT) and two CNAMEs, `send` and `rsend`,
  that delegate SPF and bounce MX to Resend. Checked over public DNS; Resend
  shows the domain verified. No DMARC record yet (optional: `_dmarc` TXT
  `v=DMARC1; p=none;`).
- **Preview variables:** `RESEND_API_KEY` (sensitive, the owner's
  `neogen-preview` key, sending access), `EMAIL_FROM=NEOGEN
<pedidos@neogenpeptides.mx>`, `EMAIL_OPERATIONS_TO` and `EMAIL_REDIRECT_TO`
  = the owner's inbox, `EMAIL_SENDING=enabled`. `staging` Preview redeployed
  (`dpl_AqVBBd9kKM2sL79aLXcTphDmreg7`, same commit `0fce525`).
- **Verified:** a sandbox order on Preview delivered the customer confirmation
  and the "new paid order" alert, both `[TEST]`-tagged, to the owner's inbox.
- **Receiving:** `soporte@neogenpeptides.mx` forwards to the owner's inbox
  through Cloudflare Email Routing (apex MX `route1/2/3.mx.cloudflare.net`,
  its own SPF and DKIM; no overlap with Resend's `send`/`rsend`/DKIM names).
  Tested from an outside account. `EMAIL_REPLY_TO=soporte@neogenpeptides.mx`
  set on Preview and redeployed (`dpl_FQeQs8SqPvTsfh43ocwvStFqPP4j`).
  Forwarding is receive-only: replies from Gmail leave as the Gmail address
  unless Gmail's "Send mail as" is set up later.
- **Cloudflare's own email sending (beta)** was raised by the owner;
  recommendation: stay on Resend (integrated, tested, verified; a second
  sender would overlap). Owner, 2026-12-05: stay on Resend.
- **Left:** Production gets its own Resend key and the same variables
  without `EMAIL_REDIRECT_TO` (C2).

## 8bv. Skydropx sandbox — first live calls (2026-12-05)

From the `/ops` diagnostics on the `staging` Preview (owner-run):

- **Token:** `authenticated`, HTTP 200, host `sb-pro.skydropx.com`, **form**
  encoding accepted, Bearer, 7200 s. Closes two UNVERIFIED rows in
  `OPERATIONS.md` §6b (sandbox host, token encoding).
- **One quotation, "hasta completar":** `COMPLETED` after 14.8 s and 15
  polls; 45 rates, 9 selectable, cheapest selectable MX$114 (MX$177 at 3.9 s,
  so the price falls while rates arrive). `quotationRequiresOriginVerification:
true` — UPS and J&T rates need a verified origin and are excluded, as built.
  Selectable carriers seen include Paquetexpress and DHL.
- **Readiness:** `readyToBuyLabels: false`, blocked only by
  `SKYDROPX_CONSIGNMENT_NOTE` and `SKYDROPX_PACKAGE_TYPE`. Origin fields pass
  their checks; parcel 24×15×6 cm, 0.15 kg (sent as 1 kg, Skydropx's minimum,
  `Math.max(1, …)` in the adapter); auto-advance and the tracking webhook not
  configured.
- **Carta Porte search:** the product catalogue has no entry that names a
  peptide as a substance — "péptido" matches lab equipment (41105906, 41105909) and two specific medicines (51131510, 51241002). The code is the
  owner's declaration and turns on the product's classification (A1).
  **Owner, 2026-12-05, after checking: `12352202` "Proteínas"**, set as
  `SKYDROPX_CONSIGNMENT_NOTE` on Preview (Production takes the same value at
  C2), with `SKYDROPX_SANDBOX_AUTO_ADVANCE=true`. **Packaging, owner 2026-12-05:
  the boxed vial ships inside a metallized bubble mailer, so the declared
  packaging is the outer bag, `5H4` (plastic-film bag)**, set as
  `SKYDROPX_PACKAGE_TYPE`. The parcel stays 24×15×6 cm, 0.15 kg — the owner
  confirms those figures already describe the packed mailer. Preview
  redeployed (`dpl_Bw58m7myV9U441aMGxMGhw2AQz1n`).
- **First sandbox shipment: done.** Order `NG-MXAZXMJ3-NHU` (APRO card),
  DHL Standard (label: "DOM ECONOMY SELECT"), Durango → Zapopan. Skydropx
  created the shipment and the DHL sample label (`DO NOT PRINT — SAMPLE
ONLY`): content "Proteínas", 1.0 kg, piece 1/1; tracking number recorded;
  `/ops` shows the guide "Comprada", provider status `success / created`.
- **The first booking attempt failed — not a code fault.** The payment was
  made on an older deployment URL (`dpl_AqVBBd9k…`, built before the Carta
  Porte codes existed), so booking refused with `shipping.provider_error`
  `unconfigured` (logged, order stayed paid, as designed). The operator's
  retry in `/ops` ran on the current build and booked it (`shipping.booked`).
  Lesson: test on the branch alias
  (`neogen-website-git-staging-…vercel.app`), never a single deployment URL.
  On Production the daily reconcile also retries a failed booking; on Preview
  only the order page does.
- **Price vs cost:** the customer was charged the quoted MX$244 (DHL's
  243.97, rounded up); Skydropx's shipment answered MX$241, recorded as the
  booking cost. The customer price comes only from the stored quote, by
  design; the difference stays with NEOGEN.
- **Tracking:** with `SKYDROPX_SANDBOX_AUTO_ADVANCE=true` and no webhook,
  "Actualizar desde la paquetería" showed the parcel moving through its
  states (owner-checked).
- **Tracking webhook: verified.** Skydropx sandbox → Conexiones > Webhooks:
  the `staging` branch alias `/api/shipping/webhook` with a dedicated Vercel
  automation-bypass secret (note "Skydropx sandbox webhook"; revoke it on its
  own when done), HMAC, header `Authorization`, the shipment events. The
  sandbox form does not generate a key: the owner generated one locally
  (`openssl rand -hex 32`) and entered it in Skydropx and in Preview's
  `SKYDROPX_WEBHOOK_SECRET` (sensitive). Redeployed
  (`dpl_HgBzzkkt1p1A2sbkLufoZeaDgWEg`). Second order `NG-MXB1WPS2-3XE`: the
  label was booked at payment on the first attempt (`shipping.booked`), and
  the order's tracking advanced by itself with no "Actualizar"; Skydropx's
  webhook log showed 200s. No `shipping.webhook_unauthenticated` or
  `shipping.webhook_unknown` in the logs. D1 is verified end to end on the
  sandbox; Production repeats the setup with its own key and no bypass (C2).

## 8bw. D8 — Mercado Pago quality evaluation passed (2026-12-05)

Run through the Mercado Pago MCP (`quality_evaluation`, application
`2107697494236035`, site MLM, Checkout API) on the sandbox order of the
webhook test, `ORDTST01M9491PP949KXMXJJ4DAA40SG` (processed, accredited).
**Score 100, minimum 73, `homologationApprove: true`.** Mandatory items, all
complete: statement descriptor (`NEOGEN`), `payer.email`, Order
notifications. Every optional item also reported complete (external
reference unique and without PII, idempotency key, notification backup
logic, refunds, cancellation via API, TLS). The owner's decision to send no
items, names, phone, address or device id (§8bl) did not cost the
evaluation anything. The call registers a homologation record in Mercado
Pago's panel; it changes nothing in the integration.

Also confirmed from Mercado Pago's documentation (Checkout API / Checkout Pro
with Orders): activating production is a self-service form — sector, website
URL, acceptance of terms — with no site review before the keys are issued.
The catalogue question (A2) is separate: credentials are not acceptance.

## 8bx. The operations panel, for a first day (2026-12-19)

Owner request before production: `/ops` was too complicated; make it intuitive
for someone new, lose nothing, break nothing. Presentation only. Domain,
payments, shipping, inventory and auth are untouched; the one server change is
that sign-in lands on `/ops` instead of `/ops/pedidos`.

- **Inicio** (`/ops`, formerly a redirect): the day's work by stage, where to
  start, what else needs a look, a four-step guide and a glossary.
- **An order has one thing to do.** The progress and the next step share the
  first card. Each action appears once; rare ones wait in folds.
- **Inventory starts from the product**, asks what happened in plain words and
  shows the result before saving. The full form is kept in a fold.
- **Words.** "Procesador" → Mercado Pago, "Mensajes" → Correos, "Reservado" →
  Apartadas, "SKU sin conteo" → Sin contar. A shipment whose label was not
  bought reads "Sin guía", not "Por recoger".
- **Search looks in every order**; before, it searched only the open view.

How it was checked: `OPERATIONS.md` §3 describes the result. The old and the new
panel ran side by side on the same 33 seeded order states, and every form,
field, option and link of the old pages was compared with the new ones. The
actions were then clicked through in a browser on temporary data. Mercado Pago,
Skydropx and Resend were not configured there: their buttons were only checked
up to the panel's own "not configured" answer.

**Preview round, owner, 2026-12-21.** Everything worked except one thing: after
cancelling a label and then the order, the label had to be cancelled again.
Not the new panel — a D1 fault (since `27d5e19`). `cancelLabelAction` runs
`afterOrderChange`, which saw a paid order with no label and booked again, on
the same rate, which Skydropx's `unique_shipment` answers with the shipment
just cancelled. So the order showed a dead label as valid, and cancelling it
asked for that label a second time. The daily reconcile would have done the
same. Fixed: only an order's FIRST label is bought automatically
(`owesFirstBooking`); a replacement is the operator's "Comprar la guía", and
always on a fresh quote. Covered in `check:shipping` §6, which failed before
the fix. The panel's `<html>` also gained `data-scroll-behavior="smooth"`.

## 8by. Terms and conditions (2026-12-21)

Owner request: create the Terms, ticked before a purchase and when logging in.

- **The text** (`content/legal/terms.ts`, 13 sections, ES/EN) states what the
  site does and what the owner has confirmed. Claude wrote it; counsel has not
  read it. Page: `/politicas/terminos`, linked from the footer's legal bar.
- **At purchase:** a required box on the review step, beside the research-use
  one. It also declares 18 or older. `placeOrder` refuses without it, and the
  order keeps `terms@version`.
- **"Logging in":** there are no customer accounts, so this is "Rastrear mi
  pedido", the one place a customer signs in to see something. `lookupOrder`
  refuses without the box; nothing extra is stored. The operators' `/ops`
  sign-in and the signed links in order emails do not ask.
- **Where it is live:** Preview and `next dev`, marked as a draft. Production
  shows neither the page nor the boxes until approval (CONVENTIONS §12).

**To approve:** fill `siteConfig.legal` (seller's legal name, address, returns
rule, courts); set the policy to `approved` with its date; set the `terms`
declaration to `approved`, version "1"; then update the assertions that no
policy is published in `check:checkout` and `check:output`.

**Clauses proposed by Claude, accepted by the owner (2026-12-21):** refusing
orders that point to another use, a full refund when an order cannot be
supplied, the limit on liability, and Spanish prevailing over English. The four
facts are still to come from the owner; the text as a whole is not approved.

**Still missing:** the Aviso de Privacidad. Checkout collects a name, address,
phone and email, and the Terms do not replace that notice.

Checked in a browser on a simulated Preview build: each form refused without
the box even with the browser's own check removed, an order created with both,
the acceptance on its receipt, the lookup opening it, 375 px, ES and EN.

## 8bz. The vials make way for the scroll (2026-12-22)

Owner: "it stutters a little when scrolling down fast". Measured on the
production build at 3,500 px/s on a Mac: the homepage dropped 11 frames with the
vials and 1 without. GLOW and GHK-Cu were reached before they could be
prepared, so lighting, programs and textures were made mid-scroll.

- **First arrivals wait** for the scroll to slow, behind their photograph
  (`useOnceCalm`, `StageHost`). Not returns, nor the wide RETA scene: neither has
  a photograph to wait behind.
- **Half the lamps' cost removed** from glass and metal (`skipMatteLight`): light
  three worked out and then multiplied by zero. The picture is the same.
- **Backdrop light kept per renderer**, not redrawn at every visit.

After: 6 dropped frames in the same test (two passes), about 20% less time per
drawn frame. One frame still drops as RETA's scene comes in. Not measured on a
real phone.

**Later the same day** (owner: "it still stutters"; the vial "takes some time to
load"). Resting the vial in every scroll made the page smooth and the VIAL
stutter, so it now rests only on a device that is falling behind; a narrow window
on a computer is no longer held to a phone's 30 fps.

- **The landing was never heard.** `onShare` fires on the card that leaves, not on
  the product page, which waited for a 1,400 ms backstop. It now watches the
  flight's own animations (`useStageHandoff`).
- The 3D starts 250 ms after the landing, not at the very end of the arrival, and
  skips the idle wait after a card tap (`eager`).
- The model is preloaded with the page; code and model are ready before the
  canvas mounts, which avoids React's 300 ms hold after a fallback.

Card tap to live vial: 2.5–3.1 s before, about 1.5 s after. Direct visit: 1.2 s
to 0.7 s at 40 Mb/s, 2.25 s to 1.85 s on simulated 4G. Homepage at 120 Hz, three
runs each: about 16 late frames of 940 with the vials, 11 without.

**When measuring:** Chrome holds every page to 30 fps on battery at 20% or less.

## 8ca. The whole catalogue has renders (2026-12-22)

Owner: "we need renders for the whole catalogue". The 81 products that showed
the flat drawing now stand as renders of the V5 vial: catalogue cards, product
pages and the homepage's product cards.

- **One command:** `npm run capture:catalogue` (dev server running) shoots what
  has no file yet. The list, version and cut-out box are in
  `content/media/catalogueStills.ts`. New product: add its line, run it.
  `check:media` fails on a product with no picture, a changed name or a missing
  file. **It cannot see a changed strength:** re-shoot then, under a new
  `VERSION`.
- **The label is the owner's design, set from the registry** (`drawSheetLabel`):
  logo, name, strength, web address, research-use band. The draft's purity,
  route of administration, lot, expiry, storage line and flag are LEFT OFF: no
  record supports them. The flagships and Semaglutide still print them
  (`DEMO_ARTWORK`), so the two sets differ until the owner settles the label.
- **Clear liquid in all of them**; only GHK-Cu is blue (owner, 2026-12-21).
- **The three waters ship in this vial too** (owner, 2026-12-22).
- **Liquid is confirmed** as what the pictures should show (owner, 2026-12-22).
- The flagships and Semaglutide keep their draft labels for now (owner,
  2026-12-22); still a launch blocker (§6).

## 8cb. Prices with IVA, shipping included, free water (2026-12-30)

Owner's new commercial terms, meant as the shop's main selling point.

- **Prices:** the owner's list, IVA included, **per vial** (the shop sold packs
  of ten before). `data/commerce/prices.ts`, by hand from now on. Dermorphin
  10 mg is not in the list: shown without a price, not for sale.
- **Shipping is always included.** No carrier choice. "Envío prioritario"
  appears when a carrier quotes something faster, for the difference
  (`domain/checkout/shipping.ts`).
- **One free 3 ml bacteriostatic water per vial**, none with the waters
  (`domain/gift`). Sold on its own at MX$150.
- **Where it is said** (`dict.offer`, `components/commerce/Offer`): a strip on
  every page, a band on the homepage, beside the price, the catalogue opening,
  the bag, checkout, receipt, order emails, FAQ, terms and page descriptions.
- **Guardrail:** never what the water is for, never how to use it.
- **Open:** recount `/ops` stock in vials (it was boxes); counsel should see
  the gift and the new shipping clauses; the owner's list has presentations
  the shop does not carry.

## 8cc. The product page, redesigned (2026-12-30)

Owner's request, product pages only, from `docs/redesign/masterbrief.md`. What
was decided and what was checked: `docs/redesign/DECISIONS.md` and
`PROGRESS.md`, "Product pages". Committed in `b6bc6fc`.

- **One selection.** `useSelectedPresentation` (`components/commerce`) listens
  to the buy box's radios; the gallery, the live label, the table and the
  documentation block read it. The radios are the only state.
- **Pictures:** `content/media/presentationStills.ts`, shot by
  `npm run capture:presentations` (needs a dev server). A strength that changes
  in the catalogue fails `check:media` until its picture is shot again; raise
  `VERSION` for anything that has shipped.
- **Live label:** `VialModel` takes `label` and redraws the sheet in place.
- **Order:** opening, presentations and specifications, (GLOW's composition),
  science, documentation (`#calidad`), shipping (`#envio`), other flagships,
  catalogue.
- **Unused, kept:** `FlagshipInterlude`, `checkout/Notices` and
  `storefront/CatalogTicker`. (`PresentationLadder` and `OfferNote` are used, by
  `EntryCompounds` and the catalogue.)
- **Decided by the owner (2026-12-30):** the three flagships keep their dark
  openings.
- **Open:** homepage and cards still print a range. These pages were built
  before direction B was approved and still have to be brought to it.

## 8cd. Direction B approved, and the recovery checkpoint (2026-12-30)

Six sessions worked in this checkout on 30 December. An audit of the result was
followed by this checkpoint. No application code changed in it.

- **Direction B, "Glass Bench", is approved.** `CLAUDE.md` and the Design Bible
  (v2) now say so. Exceptions: RETA, GLOW and GHK-Cu keep dark openings on their
  own product pages; effects copy stays on cards and product headers.
- **What the site is today:** the old design, with new product pages. The
  homepage, catalogue, cards, header, footer, colours and type do not follow B.
- **Branches** (local, not pushed):
  - `staging`: unchanged, at `31fccec`.
  - `recovery/2026-12-30-checkpoint`: `b6bc6fc` prices and product pages,
    `ed531a3` redesign documents and `scripts/photo`.
  - `redesign/direction-b`: starts at `ed531a3`. Redesign work goes here.
- **Checks on `ed531a3`:** lint, types, the eleven data checks, the build and
  `check:output` passed in a clean export.
- **Blender sources** are gitignored and exist only on the owner's Mac, in
  `3d assets/`. A verified copy is beside the repository, in
  `../NEOGEN-asset-backups/2026-12-30-blender-sources/`. It is on the same disk:
  the owner should also keep one elsewhere.
- **Accepted for prototypes only (owner):** the current name typeface and the
  shortened blend names.
- **Pending (owner):** whether the pictured labels match the physical ones, and
  references with measurements for the 10 ml vial. The full render
  batch is on hold until the owner says so; seven draft pictures exist.
- **Next:** `docs/redesign/PROGRESS.md`, "Order of work". Frontend work has not
  started.

## 8ce. The redesign becomes the current version (2026-12-31)

The owner: "ya quedó esto por ahora, hay que integrarlo como la versión actual". Local `main` was fast-forwarded to `redesign/direction-b`. It was at `9042109`, behind `origin/main` (`31fccec`), and nothing on it was lost. **Not pushed:** Production builds `main`, so the owner's push is what publishes it.

- **What it brings over `origin/main`:** prices per vial with IVA, shipping included and the free water; the product pages; the homepage in its new order; Explora as Políptico; Lámpara in the catalogue row; the catalogue on the 132 pictures; KLOW's and GLOW's descriptions. Decisions are in `docs/redesign/DECISIONS.md`.
- **Review pages** (`/exploracion/...`) are a real 404 on the public site. They still open locally and on Vercel Preview.
- **Purchasing stays off:** `NEXT_PUBLIC_COMMERCE_ENABLED` is unset in Production. Against `origin/main`, checkout's server code does change, for shipping included and the free water (§8cb). The payment adapter and the database schema do not.
- **Still open, as before:** the printed labels to compare (B5), the wording of volume labels and the 10 ml vial's references.

## 8cf. The product page below the product view, redesigned (2026-12-31)

The owner: "rediseñar toda la parte de debajo de la vista de cada producto… para que quede más con el estilo que tenemos en la home page y el catálogo", and bring back the vial the label comes out of. Built on `noche/2026-12-31`; **approved by the owner the same day**. The dark openings, the buy box and GLOW's composition are unchanged.

- **The label** (`spec-ribbon/RibbonBench`) replaces the table and the specifications list. See its README.
- **The science** (`product/ScienceSummary`) stands on its area's wash with the mark behind it, as "Explora por área" does: statements on one plate, sources on the other. Same sentences, same citations. The list of glossary terms went; each term is still marked and defined in the text. On a phone the sources fold, and a citation unfolds them (`PhoneCollapse`).
- **Quality and shipping** (`product/AssurancePlates`) are two photographs side by side, as the homepage's offer. `#calidad` and `#envio` stay. A product with public documents would show its full `QualityRecord` instead of the first plate; none has any today.
- **Keep looking** (`product/MoreInArea`) is the catalogue's own cards: the next four of the area A to Z, and the area's door with its count. A flagship shows its two siblings. The A to Z text directory and the list of laboratory materials are no longer on the page.
- **`ProductCard`** shows the picture of the chosen strength wherever it is given `faces`, not only where the vial travels.
- **Unused, kept:** `PresentationTable`, `SpecTable`, `ShippingFacts`, `CatalogueDirectory`, `FlagshipShop` and `server/storefront`'s `shopProducts`.

## 8cg. Explora: Productos on the page's white, and panels that wait for the pointer (2026-12-31)

The owner: "que el fondo sea el mismo blanco de la página para que sea seamless", and the panels felt odd "cuando haces scroll dependiendo de la ubicación del mouse". Built on `noche/2026-12-31`; **approved by the owner the same day**.

- **The picture.** `explora.py --scene poly --light page` is photographed with the vial and without it (`--bare`); `scripts/photo/page-light.mjs` divides one by the other and leaves the vial and its shadow on a transparent ground. Same camera as the other six lights, so the cuts still meet. Exported as `poly-page-v1` and `poly-page-tall-v1`.
- **The pointer.** `:hover` opened whatever scrolled under a still mouse. `explora/PolyptychStage` sets `data-open` from real pointer movements on a page at rest; a scroll leaves the panels as they are. The keyboard still opens them by `:focus-within`, in CSS.
- **The entrance.** The panels slide in as one piece at their final width. Before, they arrived squeezed and their words wrapped again at every step.

## 8ch. The homepage's close stands on the page (2026-12-31)

The owner, on the field of vials under the directory: "que de esa imagen también tenga el fondo del mismo color de la página". Built on `noche/2026-12-31`; waiting for their approval.

- **The picture** (`explora.py --scene closing`, with and without `--bare`, then `page-light.mjs … top,bottom`) has no ground: vials and shadows on transparency, as Productos in Explora (§8cg). Exported as `images/home/closing-rows-v1`.
- **Whole vials.** The old picture cut its front row and dissolved its back one; on white both would read as mistakes. Only the sides of the screen cut it now. Its height is a quarter of the width, never under 13rem.
- **Labels** are the catalogue's provisional ones, as everywhere else.

## 8ci. Bag, checkout and order pages, redesigned (2026-12-31)

Built on `explora/compra`; **design approved by the owner the same day**. Decisions C1 to C3 in `docs/redesign/DECISIONS.md`. **Purchasing stays off.** Nothing in `src/server`, the payment adapter, prices or the database schema changes.

- **The ledge** (`commerce/Ledge`) is one empty photograph, one vial's shadow and the catalogue's cut-outs, all measured in vial heights, so any bag can stand on it. Made by `scripts/photo/scenes/bolsa.py` and `scripts/photo/bag.mjs`; the originals are in `3d assets/photo/compra-2026-12` (git-ignored). Its shadows are multiplied onto the stone: a `clip-path` or anything else that isolates them paints a white box.
- **The steps** are one sheet: what is done folds to a line with "Editar", what is left is listed below.
- **A declined card** brings its reason into view and says what is still safe to do.
- **Reviewing it:** `bash revision-compra/abrir.sh`, then http://localhost:3160. Mercado Pago and Skydropx are simulated there and nothing leaves the computer; its values are invented and the site never loads it. Before and after of 26 states: `node revision-compra/comparar.mjs`.
- **Not tested:** Mercado Pago's real card fields (Preview with test credentials), Safari, a real phone. With JavaScript off altogether, `checkout/loading.tsx` leaves the page on its waiting screen, as before.

## 8cj. The homepage, lighter (2026-12-31)

The owner: "The homepage feels very laggy". Nothing changes in the design.

- **The cause.** Six stylesheets had rules on the page's root with `:has()` (the checkout's shell, the homepage's mark, the gallery's dialog). In Chrome, each element added to the page then restyled all of it, about 2,350 elements. Next prefetches the CSS of linked pages, so the checkout's rules were active on the homepage.
- **The fix.** The same results without `:has()` on the root: a `<style>` the checkout brings with it, `data-gallery-open` on `<html>`, and `--hero-lands` with a style query. The rule is in CONVENTIONS §4, and `check:output` now fails if one ships.
- **Explora.** Its cuts are no longer inherited, so opening a panel restyles about 98 elements per frame instead of 161. The gain is small.
- **Measured** in Chrome slowed four times, old and new builds alternated (two runs each). The evidence section: longest block 61–75 ms before, 24–38 after. The closing catalogue: 57–64 before, 14–15 after. Load: blocking time about 660 ms before, 550 after; largest picture at 1.23 s before, 1.12 after.
- **Compared with the old build:** the homepage at 1440 and 390, every state of Explora, the header's mark (also after going back), the gallery's dialog, and the bag and checkout. Same positions and sizes. Not tried in Safari, Firefox or on a real phone.
- **Merged with Research (2027-01-01).** Its header's two `html:has([data-joins-header])` rules are gone: the page says so with `--opens-dark` and a style query (CONVENTIONS §17d).

## 8ck. Research, four prototypes and the chosen design (2026-12-31)

Built on `explora/investigacion`, merged into local `main` on 2027-01-01 with the owner's yes. The owner saw three directions (A the gallery, B the question, C the scale), asked for a mix, and **approved the mix, D, the same day**. Decisions I1 to I10 in `docs/redesign/DECISIONS.md`.

- **The prototypes** are at `/investigacion.lab/{a,b,c,d}`, in folders of their own (`app/investigacion.lab`, `components/investigacion-lab`, `public/investigacion-lab`, `scripts/investigacion-lab`). They read the real registries. On the public site they answer 404.
- **Reviewing them:** `bash revision-investigacion/abrir.sh`, then http://localhost:3142. `HUB=` and `SITIO=` choose other ports. Its captures are git-ignored: `node revision-investigacion/capturas.mjs`.
- **Pictures** are illustrations rendered in Blender, not micrographs, and the pages say so. D's are made by `scripts/investigacion-lab/mezcla.py`; the originals are in `3d assets/photo/investigacion-2026-12` (git-ignored).
- **The 62 compound pages are built on the real site, approved by the owner on 2026-12-31 (I5),** in design D, both languages, same addresses and anchors (`CONVENTIONS` §17d). They open on the approved effects text and started at the statements while I3 and I4 were held; approving those two batches (2027-01-01) added the one-sentence depth, the three columns, Retatrutide's receptors and its placebo guess. Approving BATCH_7 also changes Research's homepage, its search and Vista rápida, and nothing in the shop (§8cq, "The summaries stay in Research").
- **Texts to read, numbered:** `docs/reviews/research-texts.md`.
- **Research's homepage is built on the real site, approved by the owner on 2027-01-01 (I6):** the zoom, the sentence the reader finishes, the search over 164 questions, the areas, the guides, the tools and the map. Same address and anchors. Removed from the old homepage: the archive plate, the three-way chooser, the row of counts, the documentation sheets and the sample of references (the references page is linked instead). The map kept its old look then (now §8cq).
- **The article** ("¿Qué es un péptido?", approved by the owner on 2027-01-01, I7, and merged into local `main` with their yes): same address as the guide, `notas/que-es-un-peptido`. Six steps where the scroll builds one molecule (one piece, three, one changed, a few dozen, a protein, the two meeting), then the approved guide on white with three figures: the length of the chain, a peptide built from three pieces, and the order that fits a receptor. Research's "¿Primera vez aquí?" leads to it and still offers the start page. Rules in CONVENTIONS §17d.
- **Fixed on the way:** on a phone, a link to `#calidad` on Research's homepage landed far below it, because the folded map above shrinks after the page lands. `PhoneCollapse` now keeps the reader's place.
- **Not tested:** Safari, a real phone, a screen reader.
- **I3 and I4 were approved by the owner on 2027-01-01** (§8cq). Not tested: Safari, a real phone.

## 8cl. The panel's four launch blockers (2027-01-01)

From the audit of `/ops` (`docs/auditoria-ops`, section 6). Built on `panel/bloqueos`; the owner asked for these four and nothing else from the report.

- **A refund without cancelling left the label alive.** It now marks the label for cancellation and keeps the order in "Necesitan tu ayuda", by the same path as cancelling (`stopShipment`). Nobody can mark a live label cancelled by hand.
- **A paid order without a label was missing from the help list** on Postgres, though the order's own page flagged it. The rule is now in the query, and `check:operations` compares both on 18 kinds of order. Parcels recorded by hand are no longer flagged.
- **An address can be corrected** until the parcel leaves (Envío → "Corregir la dirección o el contacto"). The old label is cancelled first; if the carrier refuses, nothing is saved. The new label is quoted again and bought by an operator.
- **Estado del sistema** on Inicio: payments, labels, refunds, emails and database, each on, test or off. With labels or live refunds off, the order says so instead of offering a button that fails. Failures are no longer shown in green.
- **Checked** in an isolated copy with invented orders and simulated providers, test and live modes, 1440 and 390 px. **Not tested:** a real cancellation or re-quote at Skydropx, or a real refund at Mercado Pago.
- **Known limits.** If the carrier refuses to cancel a stopped order's label, the order stays flagged with no way to close it here. A confirmation already sent to a wrong email is not sent again.

## 8cm. Privacy, shipping and returns drafted, and a box for promotions (2026-12-31)

Built on `lanzamiento/politicas`. The owner asked for the drafts, and to collect email and phone for promotions.

- **Three texts** (`content/legal/privacy.ts`, `shipping.ts`, `returns.ts`), ES and EN, status `owner-review`: readable in `next dev` and on Preview, a 404 in Production. Written from what the code does and the federal privacy and consumer laws. Counsel has not read them.
- **The returns rule is the owner's:** free cancellation before dispatch, no refunds once shipped. The text keeps one exception, which consumer law does not let a shop remove: an order that arrives damaged, wrong or incomplete, or is lost (replacement or refund, the customer chooses). **For counsel:** whether the five business days of LFPC art. 56 reach online sales, which would undo the no-change-of-mind part. "Refunds made within 5 business days" is Claude's proposal. Its one-paragraph form is `siteConfig.legal.returnsTerms`, printed in the Terms.
- **Seller, address and courts** given by the owner (`siteConfig.legal`). No blanks are left; approval is.
- **No cold chain** (owner). The compounds ship as powder; only the waters are liquid. **The pictures still show liquid in every vial**, which the owner had confirmed on 2026-12-22 and 2026-12-30: the owner chose a note beside them over new pictures (2027-01-01; `shipsAsPowder`, `LAUNCH_PLAN.md` B16). Cards, bag and checkout do not carry it.
- **Promotions box** (`marketing` in `domain/acknowledgements`), at the contact step: optional, never pre-ticked, kept on the order as `marketing@0`, shown in `/ops` and on the receipt. A box and not a line in the Terms because the law treats advertising as a separate purpose the customer can refuse. Unticking it on a second visit withdraws it. **Nothing sends promotions** (`LAUNCH_PLAN.md` D16).
- **Short privacy notice** under the contact fields, wherever the full one can be read.
- **`siteConfig.contact.email`** is `soporte@neogenpeptides.mx`. Only the legal texts print it.
- **To approve:** as in §8by, for each policy; `marketing` goes to `approved`, version "1", with the privacy notice. Then update the "none is approved" assertions in `check:checkout` and `check:output`.
- **Checked** on `next dev` with simulated providers: an order from contact to the payment step with the box ticked, its receipt and its `/ops` page; the four pages; 390 and 1440 px.

## 8cn. The wait after the address, shortened (2027-01-01)

The owner noticed it in the rehearsal: after the address, the delivery step
waits for Skydropx's live rates (up to 20 s).

- **Asked early.** `EarlyQuote` (in the address form) asks the server to start
  the quote once postal code, state, city and colonia are in, through
  `POST /api/shipping/quote`, which always answers 204. `quoteForDraft` then
  finds it ready or waits only for what is left.
- **The address form changed order:** postal code, state, city and colonia now
  come before street and numbers. Before, they came last and there was nothing
  left to type while the quote ran.
- **Kept apart.** The early quote has its own record (`<draft id>.quote`, same
  table, no migration) so it can never overwrite the address being sent. Its
  limit is separate too (10 per 15 min per IP). Prices, the choice of rate and
  the 4 s / 20 s rules are unchanged.
- **Measured** on a production build with a simulated 9 s carrier: 9 s with no
  head start, 4 s after 5 s of typing, immediate after 10 s. Not yet measured
  against Skydropx.
- The privacy text says these four facts are sent while the address is typed.

## 8co. The homepage's first visit on a phone (2027-01-01)

The owner: "En el cel se laggeo un poco". Nothing changes in how it looks.

- **The cause.** On a first visit Safari compiled the live vial's shader programs on the main thread, in three pieces: the reflection map, the first draw at the hero, and again at GLOW. It keeps them afterwards, so a second visit hardly showed it, and Chrome never did.
- **The fix.**
  - `compileScene` waits for every program, not only each material's last one. It also compiles the glass's far side, which three made at the first draw.
  - The reflection map's programs are compiled before it is drawn (`prepareReflections`).
  - Every homepage stage has the same lights, GLOW's at zero elsewhere. The number of lights is part of every program, so GLOW used to compile a whole set of its own.
  - On a touch screen the 3D starts, and first draws, after a second with no scroll and no touch (`whenReaderRests`). The stage's photograph stands there meanwhile.
- **Measured** in Safari on an iPhone 17 simulator, iOS 26.3, shader cache emptied before each run, the page scrolling itself with pauses. Before: freezes of about 1.2–1.6 s on opening, 0.5 s at the first scroll and 0.4–0.6 s at GLOW. After: none over 0.13 s with short pauses; one of 0.34 s, the first draw, with long ones. A simulator exaggerates the times.
- **Checked:** the live vial still takes over from its photograph in the four stages, at 390 and 1440, and its GPU cost is the same. On the owner's phone: better, "lo demás creo que es lag normal".

**The letters** (same day; the owner: "las letras de NEOGEN que bajan se traban mucho").

- **The cause.** `HeroHandoff` cancelled the scroll by script, letter by letter. A phone scrolls without waiting for script, so each letter went up with the page and came back a frame later. And Safari's bar, hiding on the first scroll, made the hero 40 px taller over some ten frames, each a layout of the whole page.
- **The fix, on a touch screen below 48rem only.** The browser holds both copies of each letter (`position: sticky`); script only sizes, inks and nudges them sideways. The hero is measured in `svh`, so the bar no longer changes it. A computer runs the old code at every window size, a narrow one included.
- **What looks different.** The opening and the landed letters are the same. In between, the letters stand still instead of rising and falling, GEN waits for its own row and so lands after NEO, and with the bar hidden the hero is 40 px shorter.
- **Measured** in the same simulator, the same slow drag, one letter's edge read from the screen recording for about a second: 15 reversals and jumps of up to 10 px before, none after.
- **On the owner's phone** (2027-01-01): accepted. "Se ven raras tbh pero prefiero eso a que se traben."
- **A computer is unchanged** (the owner asked for it). Compared with the build before this work, in Chrome with a mouse wheel, at 600, 768, 1280, 1440 and 1920 px wide: the letters' place, size and ink, the page's height and the pixels (the live 3D put aside) are the same.

## 8cp. Announcements, and a panel that needs no training (2027-01-01)

Built on `panel/anuncios` and merged into local `main` with the owner's yes.

- **Payments:** "Consultar a Mercado Pago" only asks. Cancelling an overdue
  payment is its own step and is confirmed.
- **Panel:** search by name, phone, email, order or tracking number; oldest work
  first; what cannot be undone asks first, and the server refuses it without
  that answer; late parcels and low stock are flagged.
- **Anuncios:** how it works is in `OPERATIONS.md` §3.2.
- **The shop's window** (`src/components/announcement`) downloads its code and its
  photograph only when there is an announcement this browser has not closed.
- **Checked** on production builds with fictitious orders and simulated
  providers, in Chromium at 1440 and 390 px and in Safari on a simulated iPhone:
  publishing, scheduling, expiry on its minute, conflicts, closing in every way,
  missing and invalid photographs, drafts and pages without a session, the
  homepage's 3D with and without it (layout shift 0 in both), and a purchase up
  to the contact step. With the database away the shop works without one.
- **Not checked:** a real phone, Vercel, or a real Postgres (PGlite was used).
- **Known limits:** one announcement for everybody, no audiences and no count of
  who saw it. Without an English version, English pages show the Spanish text.
- **Redrawn the same day** at the owner's request: the photograph is now the
  background and melts into its own colour under a large centred title, and an
  announcement can be a photograph alone. Migration 004 gained a column (`tone`)
  before it ran on any real database.
- **Effects, the same day**, asked for by the owner: eight to switch on and off,
  each over the window, over the homepage or both (`OPERATIONS.md` §3.2). Merged
  into local `main` with the owner's yes. This is the owner's exception to "nothing
  moves unless it communicates state". Measured over the homepage while it
  scrolls: 60 frames a second in Chrome on a phone's screen with the processor
  four times slower, and no pause over 27 ms in Safari on a simulated iPhone
  with snow. Not checked on a real phone.
- **Left for the owner:** migration 004 (`LAUNCH_PLAN.md`, C12).

## 8cq. Research, the remaining pages in design D (2027-01-01)

Built on `explora/investigacion`. **Approved by the owner the same day** (I8 in `docs/redesign/DECISIONS.md`) and merged into local `main` with their yes. §8cp belongs to `panel/anuncios`.

- **What changes:** glossary, references, handling, lines and each line, start here, the short guides, the compounds index and its quick view, quality, the map, and the section's menu and trail. The menu and the trail also change on the pages already approved (compounds, homepage, article); nothing else on those does, apart from the map. Same addresses and anchors. Rules in `CONVENTIONS` §17d, "The white pages".
- **New:** the references open with a chart of one dot per source by year. The glossary's search and topics stay beside the words on a wide screen.
- **No scientific text changes.** Compared word by word in both languages, what left is decoration and repeats: the small headings above titles ("Glosario // Vocabulario"), the numbers before sections, and the count of lines per group. Start here also loses the tag "sin documento público" at the end of its four steps, as Research's homepage did in I6.
- **Quality** still exists only in development, until there is a public document. Its table was checked with invented rows, in a scratch copy only. On a phone the table scrolls sideways to reach "Ver documento".
- **The shop does not change.** Three things had moved and were put back: the sources' fold on product pages (12px taller on a phone, because it shares a piece with the map), the spacing of labels on the area pages and of the sources' list, and TB500's subtitle. The cause of the last two is in `CONVENTIONS`. Every Spanish product and area page, the homepage, catalogue, bag, tracking and questions measure the same as `f3b9d7e`, element by element, at 1440 and 390.
- **Checked:** 14 kinds of page, two languages, five widths (1440 to 360): no errors, no overflow. 62 checks of use. One accessibility notice remains, as before: the map's dots at 768px are smaller than 24px. They are not pressed there; the line that holds them opens instead.
- **Not tested:** Safari, a real phone, a screen reader.
- **Before and after:** `revision-investigacion/paginas/antes-y-despues.html` (git-ignored).

**The way back up** (same day; the owner: "se rompe un poco cuando haces scroll hasta arriba muy rápido"). Two causes, both in `research/home/Zoom.tsx`, both seen frame by frame in a recording.

- **A black cut over the white page.** The white after the last picture is a circle four screens wide, and a fast scroll brought it back before the browser had drawn it, so the dark scene showed. Once all is white, the scene itself is now white (`data-paper`) and the pictures and the circle are off. Measured with a fast wheel in Chrome: in 3 of 18 frames before, in 0 of 36 after.
- **The pictures arrived after the page.** They ease behind the scroll, and from the end they had six steps to catch up, so dark pictures and half-shown words kept passing with the page already at the top. They may now be 0.3 of a step behind at most (`BEHIND`), and no words show while they race.
- **At rest nothing changes:** 18 positions on a computer, 18 on a phone and 18 with reduced motion, compared pixel by pixel. Not tried in Safari or on a real phone.

**«Péptidos» is the guide** (same day; the owner: "solo hay que hacer que redirija a la explicación de qué es un péptido"; I9). The old page, `/peptidos`, still had the previous look and said what the guide says.

- The header, the footer, Start here, the questions and the glossary link straight to `/investigacion/notas/que-es-un-peptido`. The old address redirects there for good (308, `next.config.ts`), in both languages, and leaves the sitemap.
- On the guide the header marks "Péptidos" only, although the guide lives inside Research.
- **What is gone with the page:** the table comparing amino acid, peptide and protein, and the chain diagram. The rest is said elsewhere: the condition of sale in its own guide and in the questions, the documents on request in the questions and the terms, handling in its page.
- Removed with it, because nothing else used them: `PeptideDiagram`, `RouteList`, `NoteIndex` and the page's texts.
- Removing a page changed the order in which the stylesheets load, and with it the spacing of three labels in `ContinueExploring` on the area pages. They no longer depend on it (the rule in `CONVENTIONS` §17d).

**The summaries stay in Research** (same day, with the owner's yes). I3 itself was approved later that day (below); this decided where it shows.

- Approving `BATCH_7_PLAIN_SUMMARIES` shows the sentences in Research: the record, its homepage and search, and Vista rápida. Cards and product pages read `shopStudiedFor`, which has its own switch, `PLAIN_SUMMARIES_IN_SHOP` in `content/review.ts`, off. **Why:** beside a price, "body weight in adults with obesity" can read as an offer of treatment. Turning it on waits for a legal review and a separate yes.
- `check:output` now refuses a build in which a summary leaves its place: nowhere while held, only in Research once approved. Tried on scratch builds: approved with the shop off, it passes and 99 shop pages measure as they do today; built with the shop on and checked as off, it fails.
- **Found on the way:** the prototypes (`/investigacion.lab`) answer 404 on the public site, but the held summaries travelled inside the source of that answer. In a production build they no longer read them.

**I3 and I4 approved** (same day; the owner: "Apruebo los textos de I3 e I4"). Both switches in `content/review.ts` are on, so the 62 records open on their sentence and show how far the evidence goes, the three columns and, on Retatrutide, its receptors and the placebo guess. Research's homepage, its search and Vista rápida use them too. `PLAIN_SUMMARIES_IN_SHOP` stays off.

- **Nobody with scientific training has read them.** The owner approved with the wording concerns of §8bc listed first on the review page.
- **Checked** in Chrome: each of the 124 records (62, ES and EN) shows its sentence and its evidence on a phone, with nothing added to the product card at its foot; the shop measures the same as before on 99 pages at two sizes. Not tested: Safari, a real phone, a screen reader.
- **For the legal review:** the cards and product pages already carry the older, approved effects text (`content/effects`), which names topics such as appetite and weight. Keeping the summaries out of the shop does not change that.

## 8cr. The area pages, redesigned (2027-01-01)

The owner: "las pestañas de cada categoría siguen estando en un estado muy antiguo, hay que actualizarlas". Built in the main checkout, committed to local `main` at the owner's request the same day; not pushed.

- **What was old:** `/productos/area/<area>` still had the October look: a dark masthead, numbered sections, the drawn vial in "Compuestos de entrada", and every reference in one list. Metabolismo was 12,916 px tall at 1440; it is 5,400 now.
- **The opening** is the homepage's "Explora por área" opened out: the eight areas as tabs, the area's symbol and name, its count and lowest price, and up to five of its own vials (three on a phone), each a link to its product.
- **The products come right after**, with the catalogue's shelf and its filters. "Compuestos de entrada" is gone: it repeated products of the shelf. The search field is gone too: the largest area has 16 products; the catalogue keeps its own.
- **Research** stands on two plates; three sources are open and the rest unfold.
- **The close** is one block: the areas that share products, and the doors onward.
- **No scientific text changes.** Headings above titles and section numbers left; the door to Materiales now says "Consumibles" above its name.
- **Removed, used nowhere else:** `AreaMasthead`, `EntryCompounds`, the old `RelatedAreas` and `ContinueExploring`, `featuredCount` and `featuredInArea`. `PresentationLadder` is now unused and kept; its `ladderStep` is used.
- **Checked** in Chrome: the eight areas at 1440 and 390, others at 1920, 1024, 768 and 360, English, and the design preview. Not tested: Safari, a real phone, a screen reader.

## 8cs. Why Mercado Pago said no (2027-01-01)

The rehearsal met two refusals the panel could not explain: a refund answered
422, twice, and a cancellation of a card payment still being processed.
Approved by the owner; on `lanzamiento/politicas`.

- **The code is kept.** Mercado Pago's own error code, or `http_<status>`,
  goes to the log, the order's history and the refund. Only something shaped
  like a code is stored, never its message.
- **A refusal is not an outage.** Any 4xx that is not a repeat is a refusal;
  5xx, 408, 429 or no answer is an outage, and only that invites a retry.
- **The panel says it.** A stuck payment now reads that Mercado Pago is still
  processing it and that it cannot be cancelled meanwhile. Noting the refusal
  leaves `updatedAt` alone, so the order stays under "Necesita tu ayuda".
- **Unchanged:** when a refund is sent, its amount and its idempotency key.
- **On staging it gave the code:** `operation_not_available` for the refund of
  `NG-MXWWIUM2-J9Y`, eleven days after paying. Not in Mercado Pago's published
  refund errors, so its cause is a question for them (`REHEARSAL.md`, case D).
- **Joined with the panel's work** when `main` was merged in (2027-01-01):
  "Consultar a Mercado Pago" only asks; a refused cancellation is told by
  "Cancelar el pago pendiente" (`payment_cancel_refused`); `refundError` is the
  one wording for a failed refund, and it shows the code.

## 8ct. A label retried after its rate expired (2027-01-01)

Found in the rehearsal (`REHEARSAL.md`, case E), approved by the owner; on
`lanzamiento/politicas`. Tested in the checks and in a local panel with a
simulated carrier. On staging (`fc1c99d`) replacing a cancelled label works; an
expired rate has not been met again at Skydropx.

- **Re-quoted when the rate is past its validity** and Skydropx refuses without
  a reason NEOGEN recognises. Before, only `errors.rate_id` did it. A refusal
  with a known cause (credit, Carta Porte, address) still is not re-quoted.
- **Never after an attempt without an answer** (`requote_unanswered`): a label
  may exist. The panel gives the steps instead of a retry button.
- **The refusal's reason is kept** in the history and the log, as codes only.
- **An older bug, fixed here:** two processes re-quoting at once (two clicks on
  "Comprar la guía", or the job and a person) each bought on their own rate, and
  one paid label was on no order. Both now buy on the saved rate.
- **A voided shipment** no longer offers, nor accepts, another retry.
- No migration: `rateExpiresAt` is optional on a booking. What the customer
  pays does not change; a dearer new rate is NEOGEN's cost, as before.

## 8cu. Ordering without stock (2027-01-01)

Owner: "Las personas sí pueden pedir lo que sea cuando sea, aunque no haya
inventario. Lo que cambia es el envío." In stock: normal shipping. Without
stock: the order is taken and arrives in about 2 weeks.

- **One state, reused:** a counted product with fewer units than asked for is
  `made-to-order` ("Sobre pedido"). Only `unavailable`, set by hand in
  `data/commerce/availability.ts`, stops a sale. The figure is
  `siteConfig.fulfilment.madeToOrderWeeks`.
- ~~Uncounted products claim nothing and ship as normal.~~ Replaced the same
  day: they are sold as made to order (§8cx).
- **Said before paying:** product page, bag, every checkout step, the order page
  and the email. If it runs out while someone pays, nothing is charged, the page
  says so, and paying again accepts the wait.
- **The order ships whole**, when the product arrives (Claude's choice; the owner
  may prefer two parcels). Priority shipping is not offered on it.
- **The label is not bought on payment** for these orders: its rate would
  expire. "Empezar a preparar" buys it.
- **Inventory may owe units** ("Faltan 2"). What arrives goes to the oldest order
  first, and `/ops` says which orders already have their product.
- **The policy drafts and the FAQ** say "unas 2 semanas". Still drafts.
- No migration. Order lines carry `madeToOrder`.
- Tests in `check:checkout`, `check:payments`, `check:operations` and
  `check:shipping`; walked in a local copy of the shop, except a card payment.

## 8cv. The panel, clearer still (2027-01-01)

Owner: someone should be able to walk in with no training and know what to do,
without losing or changing any function. Presentation only: the same server
actions, form fields, views and anchors.

- **Inicio is a numbered list** of what to do today, with one black button: the
  first thing.
- **The order page says each step in numbered lines**, with its button beside the
  line that needs it (`todo` in `lifecycle.ts`).
- **The order page was then rebuilt around what a person wants to do** (owner:
  cancelling, refunding, cancelling a label and preparing were not obvious).
  "Qué hacer ahora" holds every control of the step and never sends the reader
  to another section. Six fixed cards below it (`pedidos/[id]/Intents.tsx`)
  cover everything else, each with a window (`Sheet` in `ui.tsx`) that says what
  will happen first. Product pictures come from the bag's own (`bagPictures`).
- **The order list shows the four stages in order**, and "Qué hacer" is a button
  that opens the order.
- **The menu says what each section is for.** Each section has "¿Cómo se usa?",
  and there is a new page, `/ops/ayuda`. The words are in `src/app/ops/help.tsx`.
- **Inventario** opens by asking which product to change. **Anuncios** numbers
  its parts. **Textos** reads as blocks on a phone, and warns at the top when this
  copy of the site cannot save.
- Checked with two short walks in a local copy, against simulated payments,
  labels and emails; the 282 order actions offered across its 39 test orders are
  the same before and after. Also the payment, content, announcement, operations
  and effects checks, and a build. The full browser suites were not repeated, at
  the owner's request.
- Found, not changed: without JavaScript the panel cannot be used, not even to
  sign in. Its pages send `Referrer-Policy: no-referrer`, so the browser posts
  forms with a null origin and the server refuses them.

## 8cw. The four policies are approved (2027-01-01)

Owner: counsel approved the current policies, refunds only before dispatch. On
`lanzamiento/politicas`. The repository has no copy of counsel's answer.

- `terms`, `privacy`, `shipping` and `returns` are `approved`, dated 2027-01-01
  (the day the owner reported it). No word of the texts changed.
- **Production now shows them**, links them in the footer and checkout, and lists
  them in the sitemap. The Terms box (with 18+) is required to buy and to open an
  order; the promotions box is optional and unticked. Orders record `terms@1` and
  `marketing@1`; version 0 was the draft.
- **Nothing in the code stops sales while a policy is unapproved:** the box and
  the links would simply be absent. Check them before commerce goes on.
- The approval date prints in UTC, so it cannot show the day before.
- `check:output` now requires exactly these eight pages (four texts, two
  languages). Walked in a local copy up to review, then on staging with a paid test
  order (`REHEARSAL.md`, `NG-MYDSEM4S-5J1`).

## 8cx. What nobody has counted is sold as made to order (2027-01-01)

Owner: yes to selling uncounted products as "Sobre pedido, unas 2 semanas", so
only what is on the shelf has to be counted. Production had 147 uncounted
strengths, and all of them promised the normal shipping time.

- **The rule** is in `customerAvailability`: no count means `made-to-order`. A
  curated `unavailable` or `in-stock` still wins.
- **Buying one starts its level at zero** with those units set aside, in both
  stores. Without that the panel would have said "Ya llegó" for a product
  nobody had. Its first count goes to the oldest order waiting for it.
- **The gift water is not affected:** uncounted, it blocks nothing and raises
  no flag. Counted and used up, a paid order is flagged, as before.
- **The panel** says "sin contar: se vende sobre pedido" and asks only for what
  there is. After a count, the shop's pages follow within 5 minutes; the bag and
  checkout at once.
- If the stock cannot be read, pages fall back to the curated map, as before.
- No migration. Tests in `check:operations` (both stores). Walked in a local
  copy from the product page to delivery; payment was not connected there.

## 8cy. The site is public, and "Textos" opens on it (2027-01-01)

- The owner set Vercel to Standard Protection: the shop is public, sales are off.
- **Found by the owner:** the panel's "Textos" said the file could not be read.
  The build did not deploy `simple-effects.json`, which the page opens by a path
  the build cannot follow. `next.config.ts` now names it and `check:output`
  asserts it. The shop's own copy of those texts was never affected.
- Deployed, "Textos" can be read and not edited, as designed (`server/effects/store.ts`).
- **Asked by the owner:** changing prices from the panel. Not built; proposed for
  after the first real order, because it touches what is charged.

## 8cz. Dermorphin is hidden until it has a price (2027-01-01)

Owner: "Ocúltalo por ahora". It was the only one of 147 strengths without a
price, and since §8cx its page also said "Sobre pedido".

- `HIDDEN` in `src/data/catalog/index.ts` takes a product off the whole site:
  shop, search, Research, sitemap, Atlas and the panel's lists. Its address
  answers 404. The site now has 84 products and 414 sitemap addresses.
- Nothing was deleted: texts, references and pictures stay. To bring it back,
  take its line out of `HIDDEN`, give it a price in `prices.ts` and take it off
  `UNPRICED` in `check-catalog`.
- `check:catalog` and `check:content` accept stored texts only for the products
  named there.

## 8da. The shop is open (2027-01-01)

- The owner turned on sales, then real labels and real refunds once both
  webhooks had answered 200 in production.
- The first real order, `NG-MYDVX4R5-LIA`, was paid and refunded. Results and
  what is still to confirm: `REHEARSAL.md`, last section.
- **Agreed for after opening:** discount codes with prices from the panel, then
  customer accounts, then referrals (`LAUNCH_PLAN.md`, F).

## 8db. Large screens, the cancel window and the checkout's steps (2027-01-01)

Three notes from the owner after the opening.

- **A compound's Research page broke on wide windows,** not only on a television:
  past 90rem the words over the picture were squeezed to one letter a line
  (`record.module.css`, a `100%` that meant the window). It had been live since
  the redesign; the earlier checks stopped at 1440px.
- **Past 1920px the site grows with the window** (`globals.css`, `html`): 16px at
  1920, 20 at 2560, 28 at 3840, bounded by the height. Before, a 4K screen
  showed a narrow strip of small type. Nothing changes at 1920px or less.
- **"¿Cancelar el pedido?" looked cut** on a laptop: the last reasons sat under
  the buttons. That window and "Devolver el dinero" are wider, with the reasons
  in three columns, and what is still below fades into the buttons.
- **The checkout's five steps stand at the left** from 75rem
  (`CheckoutStepsMenu`): answered, open and to come. Answered ones are links until
  the order is registered. Narrower screens keep the steps inside the sheet.
- **Checked** in Chrome: ten pages at 1920 and 3840, the record also at 1440 and
  2560, the checkout at 390, 1100, 1200, 1440 and 3840 with simulated payments.
  **Not tested:** a real television, Safari.

## 8dc. The seller's legal name is not shown (2027-01-01)

Owner: it must not be seen. The Terms, the privacy notice and the short notice
at the contact step now say NEOGEN, in both languages; the address, phone and
email stay. The name is gone from `siteConfig`, so no file of the site carries it.

- The Terms are version "2": new orders record `terms@2`.
- **For counsel:** they approved the texts with the name in them. Whether a
  trade name alone is enough to identify the seller and who answers for the
  data has not been confirmed.

## 8dd. Questions in the panel were cut on the right (2027-01-02)

The owner's screenshot: "¿Devolver … al cliente?" with its button and its lines
cut. That window sits inside the order's list of steps and took the list's rules
(15rem buttons, tall ruled lines). "¿El cliente ya recibió el paquete?" and "¿El
paquete ya está de vuelta en NEOGEN?" had the same fault.

- The list's rules now reach its own steps only (`.todo > li`), and a question's
  window no longer depends on where its button is.
- **Measured** in the real panel with invented orders in 22 states, at five sizes
  from 320px to 3840px: every window open, none wider than itself. The fix in 8db
  had been checked on a page apart, which is why it missed this one.

## 8de. Sales in the panel (2027-01-02)

Session 01 of the owner's session list. Built on `panel/ventas` and merged into
local `main` at the owner's request.

- **Inicio has "Ventas"** below the day's work: today, this week, this month and
  this year. `/ops/ventas` shows one period at a time and moves through the past.
- **Counted by the date of the first payment,** once per order, over every order.
  Refunds stand on their own date and are never taken off what was charged. The
  rules and their limits are in `OPERATIONS.md` §3.3.
- **A failed read is not a zero:** it says so, and the rest of Inicio goes on.
- **Checked:** `check:operations` compares invented orders in memory and on a
  Postgres engine with figures written by hand; the panel in Chrome from 320 to
  1440px, with sales, empty, failing and signed out. **Not tested:** the real
  database, nor how long the query takes there.
- **For the owner:** whether to show sales without shipping too, and whether the
  real $150 rehearsal (`NG-MYDVX4R5-LIA`) should count. Today it does, with its
  refund.

## 8df. "Una silla más": the About page (2027-01-02)

`/nosotros`, in the header ("Nosotros"), the footer and the sitemap. The text is
the owner's, word for word and in its order. The page acts it out:

- **The opening.** A desk, a screen turned away and a blue chair apart. The reader
  presses "Preguntar", or scrolls on, and the chair rolls up while the screen
  turns to them. The scroll decides when, never how fast.
- **Three letters** with their names, which fade as the text says they will and
  come back when touched. They are GHK, whose sequence the site already publishes
  (`content/chains.ts`); the close shows KPV.
- **The mark forms** at "Con esa idea creamos NEOGEN".
- **The library's three phrases are links**, each with its picture.
- **The close.** The same room in late sun: the reader moves the chair, with a
  slider (keyboard too) or by dragging the picture.
- With reduced motion the opening shows the chair already there and no letter
  fades. Without script everything can be read.
- **Pictures:** `scripts/about/silla.py` (Blender, the approved light and stone),
  `pantalla.mjs` for the screens, `export.mjs` for the site's sizes. Originals in
  `3d assets/photo/nosotros-2027-01/`, git-ignored, on one disk. It is a set, not
  NEOGEN's laboratory.
- **For the owner:** the English text is a translation they have not read. "4
  años en el mercado" is fixed text and will age. Neither it nor "un equipo de
  expertos" has a source in the repository beyond their own words.

## 8dg. The search, the bag and a three-step checkout (2027-01-02)

The owner's document "Buscador y proceso de compra". Branch
`mejoras/buscador-y-compra`, merged into local `main` at the owner's request. **P0
and P1 are built; P2 (BUS-05, UX-04) is not**, because the document asks to
measure first.

- **Search (BUS-01 to 04).** In the header on every page: a field on a computer, a
  magnifier on a phone. Products and things to read come apart. "TB500",
  "TB-500" and "TB 500" open the same product. Rules: `CONVENTIONS.md` §11b.
- **Catalogue and product page (UX-01 to 03).** "Bag" is now "Carrito" on the
  Spanish site. Cards say "Ver ficha". On a phone the name, presentation, price and
  availability come before the pictures. Coming back from a product returns to the
  same card, also after loading more.
- **Bag (PED-01).** Adding opens an editable summary. It replaces the "Agregado"
  window.
- **Checkout (PED-02, 03).** Five steps are three: details, review, payment. The
  review settles the included delivery by itself. Prices and stock are checked
  again on the server, and a change has to be confirmed. A double press, a second
  tab or a lost answer gives one order.
- **Postal code (PED-04).** It proposes the state, the municipality and the
  colonias: one is filled in, several are chosen from, and "No está en la lista"
  lets any other be written. What the customer wrote is never changed, only
  questioned when it is in another place. An unknown code or a failed lookup says
  so and leaves the form to be written by hand.
  - **The list is GeoNames'** (`MX.txt`, 2 January 2027, 32,448 postal codes; the
    owner approved the download). Its licence, CC BY 4.0, asks for credit, which is
    the last line of the address. It comes "as is": some names lack an accent, and
    they are left as they came.
  - It is 96 static files in `public/postal`, one per first two digits. Only those
    two digits are asked for. To update it: download
    `https://download.geonames.org/export/zip/MX.zip` and run
    `scripts/import-postal-codes.mjs`, which refuses a file it does not recognise.
  - It proposes the **municipality**, so in Cancún it says Benito Juárez. "Cancún"
    is accepted as well. Whether the carrier prefers one of the two is to be seen
    in the sandbox.
- **A customer who bought in the last 24 hours** finds their details filled in and
  lands on the review. The 24 hours are the life of the cookie that already
  existed; longer is a privacy decision.
- **Invoicing fields are not asked:** there is no CFDI flow yet
  (`INVOICING_READINESS.md`).
- **For counsel:** the approved privacy notice still says "tu bag". Not touched.
- **Analytics:** `checkout_progressed` now reports `details` and `review`, and
  `site_searched` is new. No analytics product is connected.
- **Checked** on the production build, in Chrome at 390 and 1440px, with invented
  data, a simulated carrier and a simulated card: the whole purchase. In Safari on
  an iPhone simulator: search, product, bag, the details form and the review.
  **Not tested:** a real iPhone, a real Android, the real carrier and the real card
  fields.
- **At the merge with `main`:** "Nosotros" and the search did not fit in the header
  together below 376px and at 768px. The links stand closer there; nothing was
  taken out. Checked at thirteen widths with 18 units in the bag.
- **Found, not changed:** the homepage's close (`ClosingShelf`) is 353px wide on
  narrower phones, so the page moves sideways there. It is so on the published
  site.
- **Found, not changed:** without JavaScript the checkout's pages stay on their
  loading screen (`checkout/loading.tsx`), so the forms cannot be reached. It was
  already so on the published site, and `CONVENTIONS.md` §12 says otherwise.

## 8dh. The card form does not ask for the email again (2027-01-02)

Mercado Pago's Brick asked for an email the order already had, and what was typed
there was never read: the charge has always used the order's. The Brick is now
given that email when the payment step opens, and hides its field
(`docs/PAYMENTS.md` §7). Nothing new is shared, but it is shared on opening the
step and no longer only on pressing pay.

- **Measured** locally, old against new, interleaved, five purchases each, with
  simulated providers and a simulated typing pace. Median to fill in the card:
  phone 22.5 s to 13.4 s, desktop 14.1 s to 8.1 s. Time up to the form: the same.
- **Not verified:** the real Brick in Mercado Pago's sandbox, or a real phone.
- **Undo it** if the real Brick still shows the field, rejects the email it is
  given, or the form fails to load: remove `payer` from `initialization`.

## 8di. Small notices, "Repisa" (2027-01-02)

Built on `tienda/notificaciones`. **Approved by the owner the same day** and merged
into local `main` with their yes; they push. They had chosen the style from three.

- **How it works** is in `OPERATIONS.md` §3.4: six notices, each with its switch in
  the panel, and minimums for the three about orders.
- **Owner's request for high invented numbers:** they are in the panel's preview,
  marked «Simulado». The shop shows counted orders or says nothing. To show
  invented ones to shoppers would be deceptive advertising.
- **Files:** `src/domain/notices`, `src/domain/order/demand.ts`, `src/server/notices.ts`,
  `src/components/notices`, `src/app/ops/anuncios/notificaciones`, migration 005.
- **Not tested:** the real database, a real phone, a screen reader. With real orders
  they have been seen only through the checks, not in a browser.
- **For the owner:** push, run migration 005 (`LAUNCH_PLAN.md`, C13), turn it on.
  Nothing measures yet whether it helps to sell.
