import { ACTIVITY } from "./types";

import type { ProductDemand } from "@/domain/order/demand";
import type { ActivityKind, NoticeSettings, PublicNotice } from "./types";

/** The days counted by "month" and "popular", and by the minimum of "recent". */
export const DEMAND_DAYS = 30;
export const RECENT_DAYS = 7;
/** An order older than this is not a recent one. */
const RECENT_HOURS = 48;
export const TOP = 5;
const HOUR = 60 * 60 * 1000;

/** The words, from the dictionaries (`dict.notices`). */
export interface NoticeCopy {
  shipping: { title: string; text: string };
  gift: { title: string; text: string };
  range: { title: string; text: string };
  popular: { title: string; text: string };
  month: { exactly: string; more: string; text: string };
  recent: { title: string; now: string; hour: string; hours: string; day: string };
}

/** What the notices need to know of the catalogue. */
export interface NoticeCatalogue {
  products: Readonly<Record<string, { name: string; image: string }>>;
  compounds: number;
  presentations: number;
  images: { shipping: string; gift: string; range: string };
}

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_m, key: string) => String(values[key] ?? ""));

const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

/** Rounded DOWN, so the sentence is true: 47 orders are "more than 40". */
export function atLeast(n: number): { shown: number; more: boolean } {
  const step = n < 10 ? 1 : n < 100 ? 10 : n < 1000 ? 50 : 100;
  const shown = Math.floor(n / step) * step;
  return { shown, more: n > shown };
}

/** Which kinds may speak of each product: switched on, and over its minimum. */
export function eligible(
  settings: NoticeSettings,
  demand: readonly ProductDemand[],
  now: number,
): { demand: ProductDemand; kinds: ActivityKind[] }[] {
  const may: Record<ActivityKind, (d: ProductDemand) => boolean> = {
    /* With a tie at the edge nobody in it is named: "among the 5" has to be true. */
    popular: (d) =>
      d.orders >= settings.min.popular &&
      demand.filter((other) => other.orders >= d.orders).length <= TOP,
    month: (d) => d.orders >= settings.min.month,
    recent: (d) => {
      const age = now - Date.parse(d.lastPaidAt);
      return d.recent >= settings.min.recent && age >= 0 && age < RECENT_HOURS * HOUR;
    },
  };
  return demand
    .map((d) => ({ demand: d, kinds: ACTIVITY.filter((k) => settings.on[k] && may[k](d)) }))
    .filter((e) => e.kinds.length > 0)
    .sort((a, b) => b.demand.orders - a.demand.orders || (a.demand.slug < b.demand.slug ? -1 : 1));
}

function ago(copy: NoticeCopy["recent"], name: string, iso: string, now: number): string {
  const hours = Math.floor((now - Date.parse(iso)) / HOUR);
  if (hours < 1) return fill(copy.now, { name });
  if (hours === 1) return fill(copy.hour, { name });
  return hours < 24 ? fill(copy.hours, { name, n: hours }) : fill(copy.day, { name });
}

/**
 * EVERYTHING THE STOREFRONT MAY SAY at this moment, in one language: activity
 * first, by orders, then the facts. `demand: null` means the orders could not
 * be read, and then nothing is said about them.
 */
export function publicNotices(
  settings: NoticeSettings,
  demand: readonly ProductDemand[] | null,
  catalogue: NoticeCatalogue,
  copy: NoticeCopy,
  now: number,
): PublicNotice[] {
  if (!settings.enabled) return [];
  const out: PublicNotice[] = [];
  /* A product no longer published is not counted among the five either. */
  const listed = (demand ?? []).filter((d) => Object.hasOwn(catalogue.products, d.slug));
  for (const { demand: d, kinds } of eligible(settings, listed, now)) {
    const { name, image } = catalogue.products[d.slug];
    for (const kind of kinds) {
      const { shown, more } = atLeast(d.orders);
      const words = {
        popular: () => [copy.popular.title, fill(copy.popular.text, { name })],
        month: () => [
          fill(more ? copy.month.more : copy.month.exactly, { n: thousands(shown) }),
          fill(copy.month.text, { name }),
        ],
        recent: () => [copy.recent.title, ago(copy.recent, name, d.lastPaidAt, now)],
      }[kind]();
      out.push({
        id: `${kind}:${d.slug}`,
        kind,
        slug: d.slug,
        title: words[0],
        text: words[1],
        image,
      });
    }
  }
  const { compounds, presentations, images } = catalogue;
  const fact = (kind: "shipping" | "gift" | "range", values: Record<string, number> = {}) => {
    if (!settings.on[kind]) return;
    out.push({
      id: kind,
      kind,
      slug: null,
      title: fill(copy[kind].title, values),
      text: fill(copy[kind].text, values),
      image: images[kind],
    });
  };
  fact("shipping");
  fact("gift");
  fact("range", { compounds, presentations });
  return out;
}

/** At most this many in a visit, and this many about products elsewhere. */
export const PER_VISIT = 6;
const PRODUCTS_ELSEWHERE = 3;

/**
 * WHAT TO SHOW ON ONE PAGE. A product's page speaks of that product and of the
 * shop, never of another product; any other page names a few, each once.
 */
export function noticesFor(
  all: readonly PublicNotice[],
  productSlug: string | null,
  seen: readonly string[],
): PublicNotice[] {
  const facts = all.filter((n) => n.slug === null);
  const named = all.filter((n) => n.slug !== null);
  const chosen =
    productSlug !== null
      ? named.filter((n) => n.slug === productSlug)
      : named
          .filter((n, i) => named.findIndex((other) => other.slug === n.slug) === i)
          .slice(0, PRODUCTS_ELSEWHERE);
  return [...chosen, ...facts]
    .filter((n) => !seen.includes(n.id))
    .slice(0, Math.max(0, PER_VISIT - seen.length));
}
