import type { NextConfig } from "next";

import { routes } from "./src/config/routes";
import { securityHeaders } from "./src/config/securityHeaders";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  /* Nothing is gained by announcing the framework to every response. */
  poweredByHeader: false,

  /*
   * A branded 404 for URLs that match no route. With two root layouts
   * (`[locale]` and `/ops`) there is no single layout to compose one from, so
   * Next's documented convention is `app/global-not-found.tsx`. Without it an
   * unmatched address showed Next's own unbranded English page with no `lang`.
   */
  experimental: {
    globalNotFound: true,
  },

  /*
   * IMAGE OPTIMISATION — configured for product photography that does not
   * exist yet, so the first photograph lands on a pipeline rather than
   * starting a conversation about one.
   *
   * Next's own optimizer does the work: it generates a `srcSet` from each
   * call's `sizes`, which is what serves a 2x file to a retina phone and a
   * small one to a slow connection, and it is why no custom pipeline is
   * needed here.
   */
  images: {
    /*
     * AVIF first, WebP second, original as the last resort. The default is
     * WebP only; AVIF is typically 20-30% smaller again on the kind of
     * photography this catalogue will carry — glass, metal, controlled
     * lighting, large smooth gradients — which is exactly where it wins most.
     * The cost is encode time on the first request for each variant, paid
     * once and cached.
     */
    formats: ["image/avif", "image/webp"],
    /*
     * Assets are versioned by FILENAME (see public/images/README.md), so a
     * given URL never changes content and there is nothing to revalidate.
     */
    minimumCacheTTL: 31536000,
  },

  /*
   * The panel's "Textos" reads this file when the page is opened, by a path the
   * build cannot follow (`server/effects/store`), so it has to be named here.
   * Without it the deployed panel said the file could not be read. It can be
   * read there, never written.
   */
  outputFileTracingIncludes: {
    "/ops/contenido/**": ["./src/content/effects/simple-effects.json"],
  },

  /* The old beginner's page; the guide took its place (owner, 2027-01-01). */
  async redirects() {
    return [
      {
        source: "/:locale(es|en)/peptidos",
        destination: `/:locale${routes.peptides}`,
        permanent: true,
      },
      /* Contact, address and delivery were three steps; they are one form now. */
      {
        source: "/:locale(es|en)/checkout/:step(contacto|envio|entrega)",
        destination: `/:locale${routes.checkoutStep("details")}`,
        permanent: false,
      },
    ];
  },

  // Phase 2 will load .glb assets from /public/models. They are served as static
  // files, so no loader config is required — but they are large and immutable,
  // so give them a long-lived cache header. Security headers: see
  // `src/config/securityHeaders.ts`.
  async headers() {
    return [
      ...securityHeaders({
        dev: process.env.NODE_ENV !== "production",
        preview: process.env.VERCEL_ENV === "preview",
      }),
      {
        source: "/models/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      /* Postal codes: they change a few times a year, under the same address. */
      {
        source: "/postal/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
