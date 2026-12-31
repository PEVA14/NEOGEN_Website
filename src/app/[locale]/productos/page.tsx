import { notFound } from "next/navigation";

import { CatalogBrowser } from "@/components/catalog";
import { AreaRow } from "@/components/catalog/AreaRow";
import {
  AreaShelf,
  StoreAisle,
  StoreCollection,
  StoreMasthead,
  type StoreArea,
} from "@/components/catalog/Storefront";
import { HideWhileSearching } from "@/components/catalog/StoreSearch";
import { OfferNote, ResearchUseNotice, ShippingNote } from "@/components/commerce";
import { PageTransition } from "@/components/vial-transition/PageTransition";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { isPublishable, products, publishedProducts } from "@/data/catalog";
import { formatPrice, getPrices } from "@/data/commerce";
import { publicAreas } from "@/data/discovery";
import { isLocale, localeTags } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { alternates } from "@/lib/alternates";
import { fillTemplate, socialMetadata } from "@/lib/meta";
import { catalogCopy, catalogEntries } from "@/server/catalog";

import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  const description = fillTemplate(dict.meta.descriptions.catalog, {
    count: String(publishedProducts.length),
  });
  return {
    title: dict.products.catalog.title,
    description,
    ...socialMetadata({
      locale,
      path: routes.products,
      title: dict.products.catalog.title,
      description,
    }),
    alternates: alternates(locale, routes.products),
  };
}

/** The results region every "browse" affordance on the page lands on. */
const RESULTS_ID = "catalogo";
/** Rounded up to a full row at every width (`arrange.ts`). */
const PAGE_SIZE = 24;

/**
 * THE STOREFRONT — NEOGEN's primary store, and the visual reference for V1.
 *
 * The UI stays quiet; the products get loud:
 *
 *   1. masthead   — black. The row of vials, the name, the one search field.
 *   2. areas      — eight ways in, each a compact door capped in its hue. A
 *                   door filters, and stays under the header closed down
 *                   to its symbol and name (`AreaRow`).
 *   3. collection — the whole catalogue: search, sort, the register view, the
 *                   secondary filters in a panel, and the storefront card with
 *                   its presentations. The signature products take two columns.
 *
 * While a search is typed the merchandising steps aside, so the results sit
 * right under the field. The whole catalogue is in the server-rendered HTML
 * (paged cards are `hidden`, not absent), so it is indexable and works before
 * hydration.
 */
/* Re-rendered at most every 5 minutes so "Agotado" follows the stock counts (B4). */
export const revalidate = 300;

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const catalog = dict.products.catalog;
  const store = catalog.store;
  const areas = publicAreas();
  const path = (to: string) => localizePath(to, locale);

  const published = products.filter(isPublishable);
  const entries = await catalogEntries(published, { locale, dict });

  /* Each area as a compact door: its name, its count, its capped vial. */
  const areaShelf: StoreArea[] = areas.map((area) => ({
    id: area.id,
    href: path(routes.area(area.slug)),
    label: dict.discovery.areas[area.id].short,
    count: entries.filter((entry) => entry.areas.includes(area.id)).length,
  }));

  /* Each area as the results' scope once the reader narrows to it: its
     page and its research, one step away (areas identity pass). */
  const scope = dict.discovery.scope;
  const areaScopes = {
    several: scope.several,
    areas: Object.fromEntries(
      areaShelf.map((area) => [
        area.id,
        {
          name: dict.discovery.areas[area.id].title,
          detail: fillTemplate(scope.products, { n: String(area.count) }),
          links: [
            { href: area.href, label: scope.toProducts },
            { href: `${path(routes.compendium)}?area=${area.id}`, label: scope.toResearch },
          ],
        },
      ]),
    ),
  };

  const stats = fillTemplate(store.stats, {
    products: String(published.length),
    presentations: String(published.reduce((n, p) => n + p.variants.length, 0)),
    areas: String(areas.length),
  });

  const water = (await getPrices([siteConfig.gift.variantId])).get(siteConfig.gift.variantId);
  const giftPrice = water ? formatPrice(water, localeTags[locale]) : null;

  return (
    <PageTransition>
      <StoreMasthead
        copy={{
          eyebrow: store.eyebrow,
          title: catalog.title,
          stats,
          searchLabel: store.searchLabel,
          searchPlaceholder: store.searchPlaceholder,
          searchSubmit: store.searchSubmit,
          browseAll: store.browseAll,
          rowAlt: store.rowAlt,
        }}
        resultsId={RESULTS_ID}
        notice={
          <ResearchUseNotice
            copy={dict.researchUse}
            href={localizePath(routes.article("uso-exclusivo-en-investigacion"), locale)}
          />
        }
      />

      <StoreAisle>
        <HideWhileSearching>
          <AreaShelf areas={areaShelf} copy={store.areas} filter />
        </HideWhileSearching>
        <AreaRow areas={areaShelf} copy={store.areas} resultsId={RESULTS_ID} />

        <StoreCollection
          head={store.collection}
          resultsId={RESULTS_ID}
          after={
            <>
              <OfferNote copy={dict.offer} giftPrice={giftPrice} />
              <ShippingNote copy={dict.shipping} />
            </>
          }
        >
          <CatalogBrowser
            products={entries}
            copy={catalogCopy(dict)}
            localeTag={localeTags[locale]}
            areaOrder={areas.map((area) => area.id)}
            search={false}
            pageSize={PAGE_SIZE}
            moreCopy={store.more}
            variant="store"
            cardHeadingLevel={3}
            areaScopes={areaScopes}
          />
        </StoreCollection>
      </StoreAisle>
    </PageTransition>
  );
}
