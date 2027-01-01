import "server-only";

import sitemap from "@/app/sitemap";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { publishedProducts } from "@/data/catalog";
import { splitLocaleFromPath } from "@/i18n/routing";

/**
 * WHERE AN ANNOUNCEMENT'S BUTTON MAY LEAD on this site: the pages the sitemap
 * lists, and nothing else — so never the panel, the checkout or a draft, and
 * never a page that does not exist.
 */
const withoutSlash = (path: string) => path.replace(/\/+$/, "") || "/";

export function announcementSite() {
  const pages = new Set(
    sitemap().map(({ url }) => withoutSlash(splitLocaleFromPath(new URL(url).pathname).path)),
  );
  return {
    hosts: [new URL(siteConfig.url).hostname],
    isPage: (path: string) => pages.has(path),
  };
}

/** The usual destinations, offered by name while the operator types. */
export function announcementPages(): { href: string; label: string }[] {
  return [
    { href: routes.products, label: "Todos los productos" },
    { href: routes.research, label: "Investigación" },
    { href: routes.peptides, label: "Péptidos" },
    { href: routes.faq, label: "Preguntas" },
    ...publishedProducts.map((p) => ({ href: routes.product(p.slug), label: p.name })),
  ];
}
