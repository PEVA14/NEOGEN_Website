import { closeNames, namesStrength, productRank, topicRank } from "@/lib/search";

/**
 * WHAT THE SEARCH KNOWS AND HOW IT ANSWERS — pure, and tested by
 * `check:catalog`.
 *
 * The index is fetched once, when the search is first opened
 * (`/api/buscar/<locale>`), and every query is answered here, in the browser:
 * what a visitor types is never sent anywhere, and there is no slower answer to
 * an earlier query that could arrive on top of a later one.
 */
export type SearchAvailability = "in-stock" | "made-to-order" | "unavailable";

export interface SearchPresentation {
  /** The variant id — what `?presentacion=` takes. */
  id: string;
  label: string;
  price: string | null;
  amount: number | null;
  availability: SearchAvailability | null;
}

export interface SearchProduct {
  slug: string;
  name: string;
  subtitle: string | null;
  aliases: readonly string[];
  category: string;
  href: string;
  /** The vial, cut out. Null where it has no picture of its own. */
  image: string | null;
  presentations: readonly SearchPresentation[];
}

export const TOPIC_KINDS = ["compound", "guide", "line", "word", "page"] as const;
export type TopicKind = (typeof TOPIC_KINDS)[number];

/** Something to read: a record, a guide, a research line, a word, a document. */
export interface SearchTopic {
  kind: TopicKind;
  name: string;
  aliases?: readonly string[];
  /** More words it may be found by. Not shown. */
  text?: string;
  href: string;
}

export interface SearchIndex {
  products: readonly SearchProduct[];
  topics: readonly SearchTopic[];
}

export interface ProductHit {
  product: SearchProduct;
  /** The presentation the query names, when it names one. */
  named: SearchPresentation | null;
}

export interface SearchAnswer {
  query: string;
  products: readonly ProductHit[];
  topics: readonly SearchTopic[];
  /** Names close to a query no product answers. Offered, never applied. */
  close: readonly string[];
}

/** From here on a query is answered. */
export const MIN_QUERY = 2;

const fields = (product: SearchProduct) => ({
  name: product.name,
  aliases: product.aliases,
  strengths: product.presentations.map((p) => p.label),
  category: product.category,
});

function ranked<T>(items: readonly T[], rank: (item: T) => number | null): T[] {
  return items
    .map((item, at) => ({ item, at, rank: rank(item) }))
    .filter((row): row is typeof row & { rank: number } => row.rank !== null)
    .sort((a, b) => a.rank - b.rank || a.at - b.at)
    .map((row) => row.item);
}

export function answer(index: SearchIndex, typed: string): SearchAnswer {
  const query = typed.trim();
  if (query.length < MIN_QUERY) return { query, products: [], topics: [], close: [] };
  const products = ranked(index.products, (p) => productRank(fields(p), query)).map((product) => ({
    product,
    named: product.presentations.find((p) => namesStrength(query, p.label)) ?? null,
  }));
  return {
    query,
    products,
    topics: ranked(index.topics, (topic) => topicRank(topic, query)),
    close: products.length ? [] : closeNames(index.products.map(fields), query),
  };
}

/** One word for a product's stock: its presentations' state, or that it varies. */
export function stockOf(
  presentations: readonly SearchPresentation[],
): SearchAvailability | "mixed" | null {
  const states = new Set(presentations.map((p) => p.availability));
  if (states.size > 1) return "mixed";
  return [...states][0] ?? null;
}
