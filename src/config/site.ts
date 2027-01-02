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
    },
    /**
     * A presentation that is not on the shelf can still be ordered, and the
     * order takes ABOUT this many weeks to arrive (owner, 2027-01-01). It
     * replaces "up to 14 business days".
     */
    madeToOrderWeeks: 2,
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
     * Temperature-controlled shipping: NO (owner, 2026-12-31). The compounds
     * ship as powder; only the waters are liquid. Never claimed anywhere.
     */
    coldChain: false as boolean,
    /** Payment processor pending product/regulatory review. Never activate here. */
    paymentProvider: null,
  },

  /**
   * WHO SELLS, for the legal texts (`content/legal`).
   *
   * Stated by the owner on 2026-12-31. A null is a fact nobody has stated, and
   * while one is null a document that uses it cannot be approved.
   */
  legal: {
    /* The seller's legal name is not printed anywhere: the texts say NEOGEN
       (owner, 2027-01-01). Do not write it back here; this file ships. */
    /** Physical address of the seller, as it should be printed. */
    sellerAddress:
      "Av. Paseo San Arturo Norte 2000, Valle Real, C.P. 45019, Zapopan, Jalisco, México" as
        string | null,
    /**
     * The cancellation and returns rule, one paragraph per locale. The owner's
     * (2026-12-31): no refunds once shipped. The exception for an order that
     * arrives wrong or never arrives is the law's, not the shop's.
     * The full text is `content/legal/returns.ts`: change both together.
     */
    returnsTerms: {
      es: "Puedes cancelar sin costo mientras el pedido no haya salido. Una vez enviado, no hay cancelaciones, devoluciones ni reembolsos por cambio de opinión. Si el material llega dañado, incompleto o equivocado, o si el paquete se pierde, tú eliges entre reemplazo y reembolso, y nosotros pagamos los envíos. El detalle está en la política de Devoluciones y reembolsos.",
      en: "You can cancel at no cost while the order has not left. Once it has shipped, there are no cancellations, returns or refunds for a change of mind. If the material arrives damaged, incomplete or wrong, or if the parcel is lost, you choose between a replacement and a refund, and we pay the shipping. The details are in the Returns & Refunds policy.",
    } as Readonly<Record<"es" | "en", string>> | null,
    /** City and state whose courts have jurisdiction. */
    venue: "Zapopan, Jalisco" as string | null,
  },

  /**
   * CONTACT — the phone, and the support mailbox.
   *
   * A Mexican mobile number, given by the owner. Rendered as a `tel:` link and
   * nothing more: the number was supplied without saying whether it also takes
   * WhatsApp, and labelling it as such would be inventing a capability.
   *
   * The mailbox forwards to the owner's inbox (live since 2026-12-05). So far
   * only the legal texts print it.
   */
  contact: {
    phone: "+523320655447",
    phoneDisplay: "+52 33 2065 5447",
    email: "soporte@neogenpeptides.mx",
  },
} as const;

export type SiteConfig = typeof siteConfig;
