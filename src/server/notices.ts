import "server-only";

import { unstable_cache } from "next/cache";

import { siteConfig } from "@/config/site";
import { catalogueFiles } from "@/content/media/catalogueStills";
import { frontFile, isPhotographed } from "@/content/media/presentationStills";
import { publishedProducts } from "@/data/catalog";
import { DEFAULT_NOTICES, DEMAND_DAYS, publicNotices, RECENT_DAYS } from "@/domain/notices";
import { getDictionary } from "@/i18n/getDictionary";
import { TEST_REF_PREFIXES } from "@/payments";
import { signal } from "@/server/observe";
import { noticeStore, orderRepository, storageKind } from "@/server/persistence";

import type { Product } from "@/data/catalog";
import type { NoticeCatalogue, NoticeSettings, PublicNotices } from "@/domain/notices";
import type { ProductDemand } from "@/domain/order";

/**
 * WHAT THE SMALL NOTICES MAY SAY NOW — the settings an operator saved and the
 * count of paid orders, turned into words on the server.
 *
 * Both are read once and kept for five minutes, so a visit costs no query; a
 * save in the panel expires them. Only finished sentences leave this file: no
 * count, no order, no minimum.
 *
 * NEVER THROWS, AND FAILS QUIET. Settings that cannot be read mean no notices
 * at all. Orders that cannot be read mean no notice speaks of orders.
 */
export const NOTICES_TAG = "store-notices";
const DAY = 24 * 60 * 60 * 1000;

/**
 * The vial that stands for a product: its first presentation, front on. Three
 * products sold in one 10 ml presentation have no such picture; theirs is the
 * catalogue's own cut-out, the one their card shows.
 */
function picture(product: Product): string {
  const first = product.variants[0].id;
  return isPhotographed(first) || product.variants.length > 1
    ? frontFile(product.slug, first)
    : catalogueFiles(product.slug).specimen;
}

/** Names, pictures and sizes, from the published catalogue alone. */
export function noticeCatalogue(): NoticeCatalogue {
  const gift = frontFile(siteConfig.gift.slug, siteConfig.gift.variantId);
  const products = Object.fromEntries(
    publishedProducts
      .filter((p) => p.variants.length > 0)
      .map((p) => [p.slug, { name: p.name, image: picture(p) }]),
  );
  return {
    products,
    compounds: publishedProducts.length,
    presentations: publishedProducts.reduce((n, p) => n + p.variants.length, 0),
    images: {
      shipping: products.bpc157?.image ?? gift,
      gift,
      range: products.tb500?.image ?? gift,
    },
  };
}

async function readDemand(): Promise<ProductDemand[]> {
  const now = Date.now();
  return orderRepository().demand({
    since: new Date(now - DEMAND_DAYS * DAY).toISOString(),
    recentSince: new Date(now - RECENT_DAYS * DAY).toISOString(),
    to: new Date(now).toISOString(),
    testRefPrefixes: TEST_REF_PREFIXES,
  });
}

async function readSettings(): Promise<NoticeSettings> {
  return (await noticeStore().read())?.settings ?? DEFAULT_NOTICES;
}

const options = { tags: [NOTICES_TAG], revalidate: 300 };
const cachedSettings = unstable_cache(readSettings, ["store-notices-settings-v1"], options);
const cachedDemand = unstable_cache(readDemand, ["store-notices-demand-v1"], options);

/** Null when it could not be read. Never cached: for the panel. */
export async function demandNow(): Promise<ProductDemand[] | null> {
  try {
    return await readDemand();
  } catch {
    signal("notices.unavailable", "warn", { reason: "orders" });
    return null;
  }
}

export async function visibleNotices(
  locale: "es" | "en",
  now = Date.now(),
): Promise<PublicNotices | null> {
  /* The memory store dies with the process; a cache on disk would outlive it. */
  const memory = storageKind() === "memory";
  let settings: NoticeSettings;
  try {
    settings = memory ? await readSettings() : await cachedSettings();
  } catch {
    signal("notices.unavailable", "warn", { reason: "settings" });
    return null;
  }
  if (!settings.enabled) return null;
  let demand: ProductDemand[] | null = null;
  if (settings.on.popular || settings.on.month || settings.on.recent) {
    try {
      demand = memory ? await readDemand() : await cachedDemand();
    } catch {
      signal("notices.unavailable", "warn", { reason: "orders" });
    }
  }
  const copy = (await getDictionary(locale)).notices;
  const notices = publicNotices(settings, demand, noticeCatalogue(), copy, now);
  const { position, stay, gap } = settings;
  return notices.length > 0 ? { position, stay, gap, notices } : null;
}
