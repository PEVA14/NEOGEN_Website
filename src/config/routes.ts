import { features } from "./features";

import type { CheckoutStepId } from "@/domain/checkout/types";

/**
 * URL segment per checkout step — Spanish, matching every other route segment.
 *
 * Declared here rather than in the domain so that paths live in one file: the
 * domain owns the ORDER of the steps, this owns what they are called in a URL.
 */
export const checkoutSegments: Record<CheckoutStepId, string> = {
  contact: "contacto",
  shipping: "envio",
  delivery: "entrega",
  payment: "pago",
  review: "revision",
  confirmation: "confirmacion",
};

/**
 * Single source of truth for route paths.
 *
 * Paths here are LOCALE-FREE. Use `localizePath(path, locale)` from
 * `@/i18n/routing` at the point of use. Route segment folder names are Spanish
 * because Mexico is the initial market; the English locale serves the same
 * segments under `/en`.
 *
 * TODO(phase-later): decide whether English should use translated segments
 * (`/en/products`). That requires a segment-mapping table and is deliberately
 * deferred — it is additive, not a rewrite.
 */
export const routes = {
  home: "/",
  products: "/productos",
  product: (slug: string) => `/productos/${slug}`,
  /**
   * A discovery area's listing.
   *
   * Under /productos rather than at the root, because an area is a VIEW of the
   * catalogue and not a separate section — which also keeps the breadcrumb
   * honest and leaves one place that owns product URLs.
   */
  area: (slug: string) => `/productos/area/${slug}`,
  research: "/investigacion",
  /**
   * The public documentation explorer. A 404 in production until at least one
   * public document resolves — see the page for why.
   */
  qualityExplorer: "/investigacion/calidad",
  /** The whole reference registry, read from both ends. Exists once one does. */
  researchReferences: "/investigacion/referencias",
  /**
   * THE EDITORIAL SECTION — NEOGEN's notes.
   *
   * Under `/investigacion`, not at the root and not under a word like "blog",
   * because a note is reading material of the same kind as the reference index
   * that sits beside it. A shop whose educational writing lives in a separate
   * marketing silo is telling you which of the two it takes seriously.
   *
   * Notes are NESTED (`/investigacion/notas/<slug>`) rather than sharing the
   * `[slug]` space with `calidad` and `referencias`. That space is a small set
   * of reserved words, and an editorial slug that happened to collide with one
   * would not 404 — it would silently take over an existing page.
   */
  articles: "/investigacion/notas",
  article: (slug: string) => `/investigacion/notas/${slug}`,
  /*
   * THE KNOWLEDGE SYSTEM. Every page below is a static folder beside
   * `investigacion/[slug]`, so the reserved-slug route keeps owning only
   * `calidad` and `referencias`, and a static segment always wins.
   *
   *   compuestos          the compendium: search, filter, quick view
   *   compuestos/<slug>   a compound's scientific record — built only for
   *                       compounds with a sourced profile in both locales
   *   lineas[/<id>]       research lines: compounds grouped by what the
   *                       literature studies, never by what to combine
   *   glosario            the vocabulary every other page links into
   *   manejo              laboratory handling reference
   *   empezar             the onboarding path for a first-time reader
   */
  compendium: "/investigacion/compuestos",
  compound: (slug: string) => `/investigacion/compuestos/${slug}`,
  lines: "/investigacion/lineas",
  line: (id: string) => `/investigacion/lineas/${id}`,
  glossary: "/investigacion/glosario",
  glossaryTerm: (id: string) => `/investigacion/glosario#${id}`,
  handling: "/investigacion/manejo",
  start: "/investigacion/empezar",
  /**
   * «¿Qué es un péptido?», the guide the reader builds. Linked from the header,
   * because "what is this" is the first question a first-time visitor has and
   * it should not be a footnote. `/peptidos`, the page this replaced
   * (2027-01-01), redirects here (`next.config.ts`).
   */
  peptides: "/investigacion/notas/que-es-un-peptido",
  /** Customer questions, answered from the facts. */
  faq: "/preguntas",
  /**
   * NEOGEN Atlas — the personal research map. A tool that crosses the
   * catalogue and research, so it sits at the root rather than under either.
   */
  atlas: "/atlas",
  cart: "/carrito",
  checkout: "/checkout",
  /**
   * One route per checkout step.
   *
   * A ROUTE, not client-side step state, and that is the load-bearing choice
   * of Phase 10. Each step is a server component rendering a plain form whose
   * action validates on the server, so the whole checkout works with no
   * client JavaScript at all: browser back and forward behave, a step can be
   * linked and reloaded, and the validation a customer meets is the same code
   * that decides whether an order may be created. A single page holding step
   * state in the client would have needed a second, weaker copy of every rule.
   */
  checkoutStep: (step: CheckoutStepId) => `/checkout/${checkoutSegments[step]}`,
  /**
   * PAYING ONE ORDER. Addressed by the order, not the draft: the draft is
   * spent once the order exists, and a declined card must be retryable from a
   * reload, a second visit or the confirmation page without rebuilding
   * anything. Access is by the same ownership cookie as the confirmation.
   */
  orderPayment: (orderId: string) => `/checkout/pago/${orderId}`,
  /** The confirmation for one order. Not indexable, not guessable-by-sequence. */
  orderConfirmation: (orderId: string) => `/checkout/confirmacion/${orderId}`,
  /**
   * Where a customer follows an order after checkout. Private like the
   * confirmation: readable only by the browser that owns the order, or via
   * the signed link in the order's emails (`orderAccess`), which is exchanged
   * for that ownership cookie and never left in the address bar.
   */
  orderStatus: (orderId: string) => `/pedido/${orderId}`,
  orderAccess: (orderId: string) => `/pedido/${orderId}/acceso`,
  /**
   * "Rastrear mi pedido": order number and email, throttled. A match opens
   * that order's status page in this browser, and nothing else.
   */
  orderLookup: "/rastrear",
  /**
   * A policy document.
   *
   * Only documents this deployment can open resolve; the rest are a 404. See
   * `content/policies.ts` for why an empty policy page is worse than none.
   */
  policy: (slug: string) => `/politicas/${slug}`,
  /**
   * PREPARED, NOT BUILT. The reference navigation is
   * `NEOGEN | Products | NEOGEN Research | About NEOGEN | [ BAG: N ]`.
   * The path is declared here so nav and routing are ready for it, but the
   * page is out of scope for Phase 3 — so it is deliberately NOT in
   * `primaryNav` yet. Adding it there before the route exists would ship a
   * link straight to a 404.
   * TODO(phase-later): build /nosotros and move this into primaryNav.
   */
  about: "/nosotros",
} as const;

/** Every header destination the site knows. `primaryNav` is what a release shows. */
const navItems = [
  { key: "products", href: routes.products },
  { key: "research", href: routes.research },
  /*
   * The guide earns a header slot for the same reason Atlas was given one: it
   * is where a visitor who does not yet know what a peptide is can start, and
   * no amount of catalogue design substitutes for that. It sits after
   * Research so the commerce and evidence destinations stay first.
   */
  { key: "peptides", href: routes.peptides },
  /*
   * Atlas earns a header slot: it is the one place a first-time reader can
   * ask "where do I start" and get an answer built from the catalogue, and it
   * belongs to neither Products nor Research alone.
   */
  { key: "atlas", href: routes.atlas },
] as const;

/**
 * Keys into `Dictionary["nav"]`, so navigation carries no hard-coded copy.
 * Filtered by `config/features`: Atlas is V2 and has no header link in V1.
 */
export const primaryNav = navItems.filter((item) => item.key !== "atlas" || features.atlas);

/** Reference nav order, including routes not yet built. Documentation only. */
export const plannedNav = ["products", "research", "about"] as const;

export type NavKey = (typeof navItems)[number]["key"];
