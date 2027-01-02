import "server-only";

import { routes } from "@/config/routes";
import { frontFile, isPhotographed } from "@/content/media/presentationStills";
import { publicArticles } from "@/content/editorial";
import { publicGlossary } from "@/content/glossary";
import { publicPolicies } from "@/content/policies";
import { formatStrength, publishedProducts } from "@/data/catalog";
import { searchAliases } from "@/data/catalog/aliases";
import { formatPrice, getPrices } from "@/data/commerce";
import { localeTags, type Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/routing";
import { bagEnabled } from "@/payments";
import { availabilityFor } from "@/server/availability";
import { homeGroups } from "@/server/researchHome";

import type { SearchIndex, SearchTopic } from "@/components/search/answer";
import type { Dictionary } from "@/i18n/types";

/**
 * THE SITE SEARCH'S INDEX — every published product with its presentations, and
 * every page there is to read.
 *
 * Nothing here is private or new: each name, price and stock state is already
 * printed on the page its entry links to. What a compound was studied for is
 * NOT in it (CONVENTIONS §20.10): a product is found by what it is.
 */
export async function siteSearchIndex(locale: Locale, dict: Dictionary): Promise<SearchIndex> {
  const path = (route: string) => localizePath(route, locale);
  const tag = localeTags[locale];
  const ids = publishedProducts.flatMap((p) => p.variants.map((v) => v.id));
  const [prices, availability] = await Promise.all([getPrices(ids), availabilityFor(ids)]);

  const products = publishedProducts.map((product) => {
    const first = product.variants[0];
    return {
      slug: product.slug,
      name: product.name,
      subtitle: product.subtitle,
      aliases: searchAliases(product),
      category: dict.products.catalog.categoryLabels[product.category] ?? product.category,
      href: path(routes.product(product.slug)),
      image:
        first && (isPhotographed(first.id) || product.variants.length > 1)
          ? frontFile(product.slug, first.id)
          : null,
      presentations: product.variants.map((variant) => {
        const price = prices.get(variant.id) ?? null;
        return {
          id: variant.id,
          label: formatStrength(variant.strength),
          price: price ? formatPrice(price, tag) : null,
          amount: price?.amount ?? null,
          availability: availability.get(variant.id) ?? null,
        };
      }),
    };
  });

  const groups = homeGroups(locale);
  const named = new Map(publishedProducts.map((p) => [p.slug, p]));
  const compounds = groups
    .flatMap((g) => g.lines.flatMap((l) => l.compounds))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  const topics: SearchTopic[] = [
    ...compounds.map((c) => {
      const product = named.get(c.slug);
      return {
        kind: "compound" as const,
        name: c.name,
        aliases: product ? searchAliases(product) : [],
        href: c.href,
      };
    }),
    ...publicArticles().map((note) => ({
      kind: "guide" as const,
      name: note.title[locale],
      text: note.summary[locale],
      href: path(routes.article(note.slug)),
    })),
    ...groups.flatMap((g) =>
      g.lines.map((l) => ({
        kind: "line" as const,
        name: l.name,
        text: g.name,
        href: path(routes.line(l.id)),
      })),
    ),
    ...publicGlossary().map((term) => ({
      kind: "word" as const,
      name: term.term[locale],
      href: path(routes.glossaryTerm(term.id)),
    })),
    ...(
      [
        [dict.footer.links.faq, routes.faq],
        [dict.footer.links.handling, routes.handling],
        ...(bagEnabled() ? [[dict.footer.links.track, routes.orderLookup] as const] : []),
        ...publicPolicies().map(
          (p) => [dict.policies.titles[p.id], routes.policy(p.slug)] as const,
        ),
      ] as const
    ).map(([name, route]) => ({ kind: "page" as const, name, href: path(route) })),
  ];
  return { products, topics };
}
