/**
 * TEXT MATCHING FOR COMPOUND NAMES — shared by every search box on the site.
 *
 * A reader writes the same compound in several ways, and all of them are the
 * same query (owner's requirements, January 2027, BUS-02):
 *
 *   case, accents        "ghk-cu" · "GHK-CU"
 *   spaces and hyphens   "TB500" · "TB-500" · "TB 500"
 *   the Spanish ending   "tirzepatida" for "Tirzepatide": a word is also
 *                        compared by its STEM, without one trailing a/e/o on
 *                        words longer than five letters, where INNs sit
 *
 * What is NOT the same is kept apart: a sign ("NAD+"), a decimal ("2.5" is not
 * "25") and a unit. "10 mg" and "10 ml" are different questions and neither is
 * ever converted into the other.
 *
 * Pure and dependency-free, so a client component can import it without
 * dragging a registry into the browser. `check:catalog` drives it.
 */
export function fold(value: string): string {
  return value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

const stemWord = (word: string) => (word.length > 5 ? word.replace(/[aeo]$/, "") : word);

export function stem(value: string): string {
  return fold(value)
    .split(/[\s\-/]+/)
    .map(stemWord)
    .join(" ");
}

/** The words of a text, folded. "+" and the point of a decimal are part of a word. */
function words(value: string): string[] {
  return fold(value)
    .replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2")
    .replace(/(?<!\d)\.|\.(?!\d)/g, " ")
    .split(/[^\p{L}\p{N}+.]+/u)
    .filter(Boolean);
}

/** A text with its spaces and hyphens taken out: "TB-500" and "TB 500" are "tb500". */
export const compact = (value: string) => words(value).join("");

/** How closely a name answers what was typed. Lower is closer. */
const FIT = { whole: 0, start: 1, word: 2, inside: 3 } as const;

/**
 * Where a query falls in a name, spaces and hyphens aside: the whole name, its
 * beginning, the beginning of a later word, or somewhere inside one word.
 * Null when it does not.
 */
function fit(name: string, query: string): number | null {
  const q = words(query);
  const n = words(name);
  if (q.length === 0) return null;
  let best: number | null = null;
  const keep = (value: number) => {
    if (best === null || value < best) best = value;
  };
  for (const form of [(w: string) => w, stemWord]) {
    const parts = n.map(form);
    const needle = q.map(form).join("");
    const all = parts.join("");
    if (all === needle) return FIT.whole;
    let at = 0;
    for (const part of parts) {
      if (all.startsWith(needle, at)) keep(at === 0 ? FIT.start : FIT.word);
      at += part.length;
    }
    if (parts.some((part) => part.includes(needle))) keep(FIT.inside);
  }
  return best;
}

export function matchesText(haystack: string, query: string): boolean {
  const q = query.trim();
  if (!q) return true;
  return (
    fold(haystack).includes(fold(q)) ||
    stem(haystack).includes(stem(q)) ||
    fit(haystack, q) !== null
  );
}

/**
 * Where `query` falls in `text`, compared folded (case and accents), as
 * [start, end) in the ORIGINAL text — so a mark can sit on "Semaglutide"'s
 * own letters when the reader typed "semaglut", and on "TB500" when they typed
 * "TB-500". Null when it does not fall there as a run (a stem-only match is not
 * marked).
 */
export function foldIndex(text: string, query: string): [number, number] | null {
  return runIn(text, fold(query.trim()), () => true) ?? runIn(text, compact(query), isLetter);
}

/** What `compact` keeps: a run is compared without the spaces and hyphens in it. */
const isLetter = (ch: string) => /[\p{L}\p{N}+]/u.test(ch);

function runIn(
  text: string,
  needle: string,
  counts: (ch: string) => boolean,
): [number, number] | null {
  let folded = "";
  const origin: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  for (const ch of text) {
    if (counts(ch)) {
      for (const f of fold(ch)) {
        folded += f;
        origin.push(offset);
        ends.push(offset + ch.length);
      }
    }
    offset += ch.length;
  }
  if (needle.length === 0) return null;
  const at = folded.indexOf(needle);
  return at < 0 ? null : [origin[at], ends[at + needle.length - 1]];
}

/**
 * Whether what was typed names this strength: "60 mg", "60mg" or "tirzepatide
 * 60 mg" do name "60 mg"; "160 mg" and a bare "60" do not.
 */
export function namesStrength(query: string, strength: string): boolean {
  const plain = (value: string) => fold(value).replace(/(\d)\s*([a-z])/g, "$1 $2");
  return ` ${plain(query)} `.includes(` ${plain(strength)} `);
}

/* ---- products ------------------------------------------------------------ */

/** What a search compares a product by: what it IS, never what it was studied for. */
export interface SearchFields {
  name: string;
  /** Approved alternative names (`data/catalog/aliases`). */
  aliases: readonly string[];
  /** Its presentations, as labels: "5 mg", "200 mg / 10 ml". */
  strengths: readonly string[];
  /** Its classification, in the page's language. */
  category?: string;
}

/** Two spellings of one unit. A spelling is not a conversion. */
const UNIT: Record<string, string> = { ug: "mcg", µg: "mcg", μg: "mcg", ui: "iu" };
const unitOf = (raw: string) => UNIT[raw] ?? raw;
const MEASURE = /(?<![\p{L}\d.,])(\d+(?:[.,]\d+)?)\s*(mcg|µg|μg|ug|mg|ml|iu|ui|g)(?![\p{L}\d])/gu;
/** A unit still being typed: "10 m" is on its way to "10 mg" or "10 ml". */
const TYPING = /(?<![\p{L}\d.,-])(\d+(?:[.,]\d+)?)\s*(mc?|[iuµμ])$/u;

const numeral = (raw: string) => String(Number(raw.replace(",", ".")));

interface Measure {
  value: string;
  unit: string;
}

function measuresIn(value: string): Measure[] {
  return [...fold(value).matchAll(MEASURE)].map(([, n, unit]) => ({
    value: numeral(n),
    unit: unitOf(unit),
  }));
}

const withoutMeasures = (value: string) => fold(value).replace(MEASURE, " ");

/** Ranks, from the closest answer to the loosest: exact, alias, then partial. */
const RANK = {
  name: 0,
  alias: 1,
  partial: 2,
  aliasPartial: 5,
  words: 6,
  other: 7,
} as const;

/**
 * How well a product answers a query, or null when it does not. Lower is
 * better: its name exactly, one of its approved aliases exactly, then part of
 * either. A strength in the query narrows to the products that come in it.
 */
export function productRank(fields: SearchFields, query: string): number | null {
  const folded = fold(query.trim());
  if (!folded) return 0;
  const typing = folded.match(TYPING);
  const ranks = [rankFor(fields, withoutMeasures(folded), measuresIn(folded), null)];
  if (typing) {
    ranks.push(
      rankFor(
        fields,
        withoutMeasures(folded.slice(0, typing.index)),
        measuresIn(folded.slice(0, typing.index)),
        { value: numeral(typing[1]), unit: typing[2] },
      ),
    );
  }
  const found = ranks.filter((r): r is number => r !== null);
  return found.length ? Math.min(...found) : null;
}

function rankFor(
  fields: SearchFields,
  text: string,
  measures: readonly Measure[],
  partial: Measure | null,
): number | null {
  const presentations = fields.strengths.map(measuresIn);
  if (measures.length || partial) {
    /* In ONE presentation: "200 mg / 10 ml" is a vial, not two. */
    const held = presentations.some(
      (own) =>
        measures.every((m) => own.some((o) => o.value === m.value && o.unit === m.unit)) &&
        (!partial ||
          own.some((o) => o.value === partial.value && o.unit.startsWith(unitOf(partial.unit)))),
    );
    if (!held) return null;
  }
  const asked = words(text);
  if (asked.length === 0) return measures.length || partial ? RANK.other : null;

  const own = withoutMeasures(fields.name);
  const byName = best([fields.name, own].map((name) => fit(name, text)));
  if (byName === FIT.whole) return RANK.name;
  const byAlias = best(fields.aliases.map((alias) => fit(alias, text)));
  if (byAlias === FIT.whole) return RANK.alias;
  if (byName !== null) return RANK.partial + byName - FIT.start;
  if (byAlias !== null) return RANK.aliasPartial;

  /* Each word on its own: "bpc tb", "reta 10", "ghk blend". */
  const names = [fields.name, ...fields.aliases];
  const every = asked.every(
    (word) =>
      word === "+" ||
      names.some((name) => fit(name, word) !== null) ||
      (/^\d/.test(word) && presentations.some((p) => p.some((m) => m.value === numeral(word)))) ||
      presentations.some((p) => p.some((m) => m.unit === unitOf(word))) ||
      (fields.category !== undefined && matchesText(fields.category, word)),
  );
  return every ? RANK.words : null;
}

const best = (ranks: readonly (number | null)[]) =>
  ranks.reduce<number | null>((a, b) => (b === null ? a : a === null || b < a ? b : a), null);

/**
 * The same, for what is not a product: a record, a guide, a page. It has no
 * presentations, so a strength in the query is set aside — "TB500 10 mg" still
 * finds TB500's record. `text` is what its words may also be found in.
 */
export function topicRank(
  topic: { name: string; aliases?: readonly string[]; text?: string },
  query: string,
): number | null {
  return rankFor(
    { name: topic.name, aliases: topic.aliases ?? [], strengths: [], category: topic.text },
    withoutMeasures(query),
    [],
    null,
  );
}

/* ---- corrections --------------------------------------------------------- */

/** Letters inserted, dropped, changed or swapped to turn one word into another. */
function distance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]
          ? before[j - 2] + 1
          : Infinity,
      );
    }
    before = row;
    row = next;
  }
  return row[b.length];
}

/**
 * NAMES CLOSE TO A SEARCH THAT FOUND NOTHING, closest first — offered, never
 * put in place of what was typed (BUS-04). A word of four letters allows one
 * slip, a longer one two; under three there is nothing to compare.
 */
export function closeNames(
  products: readonly SearchFields[],
  query: string,
  limit = 3,
): readonly string[] {
  const asked = withoutMeasures(query);
  const needle = compact(asked);
  if (needle.length < 3) return [];
  const slips = needle.length < 6 ? 1 : 2;
  const found: { name: string; slips: number }[] = [];
  for (const product of products) {
    /* The name is right and it does not come in that strength. */
    let closest =
      rankFor({ ...product, category: undefined }, asked, [], null) === null ? slips + 1 : 0;
    for (const name of [product.name, ...product.aliases]) {
      const parts = words(name);
      for (const candidate of [parts.join(""), ...parts]) {
        if (candidate.length < 3) continue;
        for (const form of [(w: string) => w, stemWord]) {
          closest = Math.min(closest, distance(form(needle), form(candidate), slips));
        }
      }
    }
    if (closest <= slips) found.push({ name: product.name, slips: closest });
  }
  return found
    .sort((a, b) => a.slips - b.slips)
    .slice(0, limit)
    .map((f) => f.name);
}
