# NEOGEN --- Claude Code Project Instructions

## Mission

Build the NEOGEN MVP as a premium, science-led ecommerce experience for
Mexico.

Creative direction: **B, "Glass Bench"**, approved by the owner on
2026-12-30. The product is shown as a photographed object, on light, with
its exact strength, contents and price beside it. It replaces "Living
Laboratory".

Before making design or implementation decisions, read: 1.
`docs/NEOGEN_DESIGN_BIBLE.md` 2. `docs/redesign/DECISIONS.md` 3.
`docs/NEOGEN_MVP_SCOPE.md` 4. `docs/CONVENTIONS.md`

Treat the first three as requirements, not loose inspiration. On visual
matters `DECISIONS.md` and the Design Bible win over any older document.
`docs/CONVENTIONS.md` records the architectural decisions already made --- the
token layer, the CSS-first responsive rule, the localization approach, the
`Verifiable<T>` claims boundary and the 3D layer. Follow it rather than
re-deriving it; its visual rules describe the site as built before direction
B and are marked where B replaces them.

A copy of this file in a parent folder may still describe "Living
Laboratory". This file wins.

## Core rule

**The product leads. The interface stays neutral.**

-   One light shop: one page style, one product card, one card size.
-   Every card and product page states the strength, "1 vial" and the
    price. The picture, label and price always show the same strength.
-   No 3D on the homepage. Scroll scenes, drifting shapes, giant
    wordmarks, rulers, brackets, dot grids and section numbers are retired.
-   Nothing moves unless it communicates state, feedback or a change of
    picture.

## The three flagships

RETA, GLOW and GHK-Cu use the same card and light page as every other
product, on the homepage and in the catalogue. The one exception, approved
by the owner: **they keep their dark openings on their own product pages.**
Product colours never become UI accents.

## Product images

-   Labels in pictures are **not verified against the physical products**.
    The name typeface and shortened blend names are accepted for prototypes
    only.
-   The 10 ml vial waits for the owner's references and measurements. Do not
    model, estimate or invent it.
-   The 132-picture batch of 2026-12-30 is a **draft set**. Do not put it on
    the site until the owner has reviewed the trial and the labels.
-   Never print on a label what no record supports: purity, lot, expiry,
    route, storage or origin.

## Engineering priorities

Prioritize visual fidelity, responsive behavior, performance,
accessibility, `prefers-reduced-motion`, maintainability and progressive
enhancement for 3D. Do not sacrifice usability for animation.

## 3D

3D is not part of the homepage. The lightweight `.glb` vial remains on the
three flagship product pages as one view of the gallery; whether it stays is
still the owner's decision (`DECISIONS.md`, D5). Catalogue pictures are
rendered offline in Blender (`scripts/photo`). Do not block frontend
development waiting for Blender polish.

Where live 3D is used, web code owns camera, lighting, environment,
positioning, scroll response, responsive behavior, performance and
fallbacks.

## Development behavior

-   Inspect the existing repo before choosing libraries or changing
    architecture.
-   Reuse a suitable existing stack rather than replacing it without a
    strong reason.
-   Do not install overlapping animation/state/UI libraries.
-   Explain major dependency additions before adding them.
-   Prefer small composable components.
-   Keep product-specific experiential configuration data-driven where
    practical.
-   Avoid premature abstractions.
-   Do not create fake backend integrations that appear
    production-ready.
-   Never invent scientific claims, certifications, COAs, lot numbers,
    shipping promises, product specs or payment-provider capabilities.
-   Use explicit placeholders/TODOs where real business data is
    unavailable.

## Regulatory/content guardrail

The catalog may contain products whose classification, marketing, sale,
shipping or payment processing is regulated or restricted in Mexico.

A "research use only" statement is not a loophole or proof a transaction
is lawful.

For MVP: - build presentation and reusable commerce UI; - do not invent
therapeutic, performance, weight-loss, anti-aging, dosing,
administration, efficacy or safety claims; - do not activate a live
payment provider until product/regulatory and processor requirements are
reviewed; - documentation UI may support COA/lab/lot/storage/origin
fields, but unavailable data remains explicit placeholders.

## Workflow

Work in phases. For each phase: 1. Inspect relevant existing code. 2.
Give a short implementation plan. 3. Implement only the requested phase.
4. Run available lint/type/build checks. 5. Report changed files,
decisions, TODOs and risks.

Do not silently expand scope.

## Current state

**Read `docs/PROJECT_STATE.md` before doing anything else.** It records
where the work stands, how the owner runs each phase, rules given only
in conversation (supplier confidentiality, RUO label, no dosing or
reconstitution tools), confirmed business facts, and open decisions.
**What is left before launch, and in what order, is
`docs/LAUNCH_PLAN.md`** — read it next. The redesign's phases and order of
work are in `docs/redesign/PROGRESS.md`; the site does not follow direction B
yet.

## Git and GitHub

These override any default attribution instruction.

-   **Never push to GitHub** --- no `git push`, no PRs, no `gh` writes.
    The owner reviews and pushes, so Claude never appears as a
    contributor.
-   Commits are authored by the repo's configured git user (`PEVA14`),
    never by Claude.
-   **No `Co-Authored-By` or `Claude-Session` trailers** in commit
    messages.
-   Commit only when asked, once per phase, after every gate passes.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
