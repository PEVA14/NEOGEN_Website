import type { CompoundRecord, RecordStatement } from "@/content/compendium";
import { forbiddenTermIn } from "@/content/lifecycle";
import { OVERVIEWS } from "@/content/overview";
import { BATCH_8_EVIDENCE_READING } from "@/content/review";

import { PLACEBO_GUESSES, RECEPTOR_LENSES, type PlaceboGuess } from "./features";
import { EVIDENCE_MARKS } from "./marks";
import { EMPTY_SHELF, GENERAL_REACH, OPEN_QUESTION, REACH_EXCEPTIONS } from "./reach";
import { EVIDENCE_MODELS, type Bilingual, type EvidenceModel } from "./types";

import type { Locale } from "@/i18n/config";

export { EVIDENCE_MODELS, type EvidenceModel } from "./types";
export type { PlaceboGuess } from "./features";

/**
 * THE EVIDENCE READING: who each statement was seen in, and how far a
 * compound's cited literature goes. A reading of approved statements, pinned
 * to their own words, that adds no finding.
 *
 * Held as one batch (`BATCH_8_EVIDENCE_READING`): until the owner approves it,
 * `recordEvidence` is null and a record shows its statements, notes and
 * sources as it did before.
 */
export interface StatementEvidence {
  seenIn: readonly { model: EvidenceModel; quote: string }[];
  people: number | null;
  phase: number | null;
}

export interface RecordEvidence {
  reach: string;
  open: string;
  shelves: readonly { model: EvidenceModel; results: number; empty: string }[];
  statements: Readonly<Record<string, StatementEvidence>>;
  lens: {
    intro: string;
    /** Citation numbers, in the record's own list. */
    citations: readonly number[];
    receptors: readonly { id: string; short: string; name: string; text: readonly string[] }[];
  } | null;
  guesses: readonly PlaceboGuess[];
}

const allStatements = (record: CompoundRecord): readonly RecordStatement[] => [
  ...record.mechanism,
  ...record.research,
  ...record.byArea.map((entry) => entry.statement),
];

export function recordEvidence(
  record: CompoundRecord,
  locale: Locale,
  status = BATCH_8_EVIDENCE_READING,
): RecordEvidence | null {
  if (status !== "approved") return null;
  const slug = record.product.slug;
  const list = allStatements(record);
  const marks = list.map((s) => EVIDENCE_MARKS[s.id] ?? {});
  const named = new Set(marks.flatMap((m) => m.seenIn?.map((x) => x.model) ?? []));
  const furthest = [...EVIDENCE_MODELS].reverse().find((m) => named.has(m)) ?? null;
  const exception = REACH_EXCEPTIONS[slug];
  const has = (id: string) => list.some((s) => s.id === id);

  const lens = RECEPTOR_LENSES[slug];
  return {
    reach: (exception?.reach ?? GENERAL_REACH[furthest ?? "none"])[locale],
    open: exception?.open[locale] ?? openQuestion(record, furthest, locale),
    shelves: EVIDENCE_MODELS.map((model) => ({
      model,
      results: marks.filter((m) => m.seenIn?.some((x) => x.model === model && !x.mention)).length,
      empty: (exception?.empty?.[model] ?? EMPTY_SHELF[model])[locale],
    })),
    statements: Object.fromEntries(
      list.map((s, i) => [
        s.id,
        {
          seenIn: (marks[i].seenIn ?? []).map((x) => ({ model: x.model, quote: x.quote[locale] })),
          /* A review counts other people's studies, and a case report is one person. */
          people: marks[i].review || (marks[i].people ?? 0) < 2 ? null : (marks[i].people ?? null),
          phase: marks[i].phase ?? null,
        },
      ]),
    ),
    lens:
      lens && lens.statements.every(has)
        ? {
            intro: lens.intro[locale],
            citations: [
              ...new Set(
                list.filter((s) => lens.statements.includes(s.id)).flatMap((s) => s.citations),
              ),
            ],
            receptors: lens.receptors.map((r) => ({
              id: r.id,
              short: r.short[locale],
              name: r.name[locale],
              text: r.text.map((t) => t[locale]),
            })),
          }
        : null,
    guesses: PLACEBO_GUESSES.filter((g) => has(g.statement)),
  };
}

function openQuestion(
  record: CompoundRecord,
  furthest: EvidenceModel | null,
  locale: Locale,
): string {
  const say = (b: Bilingual) => b[locale];
  /* The record's own note already says it: once is enough. */
  const said = record.notes.some((n) => /ningún ensayo en humanos|no human trial/.test(n));
  if (furthest === "animal" || furthest === "lab") {
    const none = furthest === "animal" ? OPEN_QUESTION.noHuman : OPEN_QUESTION.noOrganism;
    return [said ? "" : say(none), say(OPEN_QUESTION[furthest])].filter(Boolean).join(" ");
  }
  if (furthest === null) return say(OPEN_QUESTION.none);
  const phases = allStatements(record).flatMap((s) => EVIDENCE_MARKS[s.id]?.phase ?? []);
  return say(
    phases.length > 0 && Math.max(...phases) === 2 ? OPEN_QUESTION.phase2 : OPEN_QUESTION.human,
  );
}

/* ---------------------------------------------------------------- checks */

/**
 * What is wrong with the reading, whatever its status: run by
 * `npm run check:content`, so a batch is sound before anybody approves it.
 */
export function evidenceIssues(
  records: readonly { es: CompoundRecord; en: CompoundRecord }[],
): readonly string[] {
  const issues: string[] = [];
  const text = new Map<string, Bilingual>();
  for (const { es, en } of records) {
    const english = new Map(allStatements(en).map((s) => [s.id, s.text]));
    for (const s of allStatements(es)) text.set(s.id, { es: s.text, en: english.get(s.id) ?? "" });
  }

  for (const id of text.keys()) if (!EVIDENCE_MARKS[id]) issues.push(`${id}: no mark`);
  for (const [id, mark] of Object.entries(EVIDENCE_MARKS)) {
    const t = text.get(id);
    if (!t) {
      issues.push(`${id}: marks no public statement`);
      continue;
    }
    for (const locale of ["es", "en"] as const) {
      const quotes = (mark.seenIn ?? []).map((x) => x.quote);
      for (const q of quotes)
        if (!t[locale].includes(q[locale]))
          issues.push(`${id} (${locale}): "${q[locale]}" is not in it`);
      if (
        mark.people &&
        mark.people > 1 &&
        !t[locale].includes(mark.people.toLocaleString("en-US"))
      )
        issues.push(`${id} (${locale}): does not say ${mark.people} people`);
      if (mark.phase && !new RegExp(`(fase|phase) ${mark.phase}`, "i").test(t[locale]))
        issues.push(`${id} (${locale}): does not say phase ${mark.phase}`);
    }
  }

  const slugs = new Set(records.map((r) => r.es.product.slug));
  for (const slug of [...Object.keys(REACH_EXCEPTIONS), ...Object.keys(RECEPTOR_LENSES)])
    if (!slugs.has(slug)) issues.push(`${slug}: has no record`);
  for (const [slug, lens] of Object.entries(RECEPTOR_LENSES))
    for (const id of lens.statements)
      if (!OVERVIEWS[slug]?.mechanismNotes.some((s) => s.id === id))
        issues.push(`${slug}: no ${id}`);
  for (const g of PLACEBO_GUESSES) {
    const t = text.get(g.statement);
    for (const locale of ["es", "en"] as const)
      for (const n of [g.weeks, g.placebo, g.least, g.most])
        if (!t?.[locale].includes(String(n))) issues.push(`${g.statement} (${locale}): no ${n}`);
  }

  for (const s of strings([
    REACH_EXCEPTIONS,
    GENERAL_REACH,
    EMPTY_SHELF,
    OPEN_QUESTION,
    RECEPTOR_LENSES,
  ])) {
    const term = forbiddenTermIn(s);
    if (term) issues.push(`"${s}": forbidden term ${term}`);
  }
  return issues;
}

function strings(value: unknown): readonly string[] {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
}
