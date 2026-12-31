import { defaultLocale, locales } from "@/i18n/config";

/**
 * Site-level configuration.
 *
 * Anything not yet verified as a business fact is explicitly `null` and flagged
 * TBD. Nothing here may be rendered as a promise to a customer.
 */
export const siteConfig = {
  name: "NEOGEN",

  /** Initial market. Drives Intl formatting defaults, not shipping logic. */
  market: {
    country: "MX",
    currency: "MXN",
    /**
     * The clock customers read. A server renders in UTC (Vercel), so a time
     * formatted without this prints six hours ahead of a customer in Mexico:
     * 8:07 p. m. there is 2:07 a. m. of the NEXT day on the receipt.
     */
    timeZone: "America/Mexico_City",
  },

  locales,
  defaultLocale,

  /**
   * Production origin, used for metadataBase / canonical URLs / hreflang.
   * TODO(pre-launch): replace with the real domain once registered.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /**
   * FULFILMENT — owner-confirmed, and only what was actually confirmed.
   *
   * These are business facts stated by the owner, not inferred and not
   * aspirational. Anything still undecided stays `null` below rather than being
   * given a plausible value, because every field here is a promise to a
   * customer the moment it is rendered.
   */
  fulfilment: {
    /** Ships nationally within Mexico. */
    national: true,
    /**
     * Cities reached faster. NOT same-day — the owner was explicit that it is
     * next-day, and the difference matters if it is ever printed.
     */
    priorityCities: ["Guadalajara", "Durango"],
    /** Business days, by route. */
    estimateDays: {
      priority: 1,
      national: 7,
      madeToOrder: 14,
    },
    /**
     * Shipping is ALWAYS included (owner, 2026-12-30): NEOGEN pays the standard
     * service on every order, whatever its size. A customer in a hurry can pay
     * the difference for a faster one. See `domain/checkout/shipping.ts`.
     */
    included: true,
    /** No local pickup. */
    pickup: false,
  },

  /**
   * THE FREE WATER (owner, 2026-12-30): one with every vial sold, except with
   * the waters themselves. Sold on its own too, at the price in
   * `data/commerce/prices.ts`. Counted in `domain/gift`.
   */
  gift: {
    variantId: "bac-water-3ml",
    slug: "bac-water",
    presentation: "3 ml",
    name: { es: "Agua bacteriostática", en: "Bacteriostatic water" },
    perUnit: 1,
    notWith: ["bac-water", "sterile-water", "aa-water"],
  },

  /**
   * UNRESOLVED BUSINESS FACTS.
   *
   * Kept as explicit nulls so the UI can render a neutral pending state rather
   * than anyone inventing a value. See docs/NEOGEN_MVP_SCOPE.md.
   */
  tbd: {
    /** National courier not selected. */
    nationalCourier: null,
    /**
     * Whether any product needs temperature-controlled shipping. The owner's
     * answer was "shouldn't need it, unsure" — which is not a determination,
     * and getting it wrong is a product-integrity question rather than a
     * logistics one.
     */
    coldChain: null,
    /** Payment processor pending product/regulatory review. Never activate here. */
    paymentProvider: null,
    /** No support email yet; the phone number below is the only channel. */
    supportEmail: null,
  },

  /**
   * WHO SELLS, for the legal texts (`content/legal`).
   *
   * All null: nobody has stated them. While one is null, a document that uses
   * it cannot be approved, so the Terms cannot go to Production with a blank.
   */
  legal: {
    /** Razón social, or the person's full name: whoever is on the invoice. */
    sellerName: null as string | null,
    /** Physical address of the seller, as it should be printed. */
    sellerAddress: null as string | null,
    /**
     * The cancellation and returns rule, one paragraph per locale: whether an
     * order can be cancelled before dispatch, whether a sealed vial can come
     * back, within how many days, and who pays the return shipping.
     */
    returnsTerms: null as Readonly<Record<"es" | "en", string>> | null,
    /** City and state whose courts have jurisdiction. */
    venue: null as string | null,
  },

  /**
   * CONTACT — the only channel that currently exists.
   *
   * A Mexican mobile number, given by the owner. Rendered as a `tel:` link and
   * nothing more: the number was supplied without saying whether it also takes
   * WhatsApp, and labelling it as such would be inventing a capability.
   */
  contact: {
    phone: "+523320655447",
    phoneDisplay: "+52 33 2065 5447",
  },
} as const;

export type SiteConfig = typeof siteConfig;
