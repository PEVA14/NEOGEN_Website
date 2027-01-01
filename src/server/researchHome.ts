import "server-only";

import { routes } from "@/config/routes";
import { compoundRecord, linesByGroup, recordSlugs } from "@/content/compendium";
import { publicArticles } from "@/content/editorial";
import { publicSimpleEffects } from "@/content/effects";
import { recordEvidence } from "@/content/evidence";
import { RESEARCH_FUNCTION_GROUPS, type ResearchFunctionGroup } from "@/content/functions";
import { publicGlossary, termSpans } from "@/content/glossary";
import { publicStudiedFor } from "@/content/overview";
import { localizePath } from "@/i18n/routing";
import { fill, linkableLines } from "@/server/knowledge";

import type { Question } from "@/components/research/home/questions";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

/** The catalogue sells "Retatrutide Research"; a publication writes about the molecule. */
const molecule = (name: string) => name.replace(/ Research$/, "");

export interface HomeCompound {
  slug: string;
  name: string;
  href: string;
  /** What it is studied for; while the plain summaries are held, the approved effects text. */
  text: string | null;
  /** How far its cited texts go. Null while the evidence reading is held. */
  reach: string | null;
  /** Whether those texts give a result in people. Null while held. */
  people: boolean | null;
}

export interface HomeGroup {
  id: ResearchFunctionGroup;
  name: string;
  count: number;
  /** Null while the evidence reading is held. */
  people: number | null;
  lines: readonly {
    id: string;
    name: string;
    hint: string;
    /** Each compound once, under its record's first line in this group. */
    compounds: readonly HomeCompound[];
    /** Every compound a sourced statement places in the line. */
    members: readonly string[];
  }[];
}

/** The five groups of research lines, and the compounds with a record filed in each. */
export function homeGroups(locale: Locale): readonly HomeGroup[] {
  const path = (route: string) => localizePath(route, locale);
  const linkable = linkableLines();
  const records = recordSlugs().flatMap((slug) => {
    const record = compoundRecord(slug, locale);
    return record ? [{ slug, record }] : [];
  });
  return linesByGroup(locale).map(({ group, lines }) => {
    const shown = lines.filter((l) => linkable.has(l.fn.id));
    const own = records.filter(({ record }) => record.functions[0]?.group === group);
    const compounds = own.map(({ slug, record }) => {
      const evidence = recordEvidence(record, locale);
      return {
        line: record.functions[0].id as string,
        slug,
        name: molecule(record.product.name),
        href: path(routes.compound(slug)),
        text:
          publicStudiedFor(slug, locale)?.text ??
          publicSimpleEffects(slug, locale)?.description ??
          null,
        reach: evidence?.reach ?? null,
        people: evidence
          ? evidence.shelves.some((s) => s.model === "human" && s.results > 0)
          : null,
      };
    });
    return {
      id: group,
      name: RESEARCH_FUNCTION_GROUPS.find((g) => g.id === group)?.label[locale] ?? group,
      count: compounds.length,
      people: compounds.some((c) => c.people === null)
        ? null
        : compounds.filter((c) => c.people).length,
      lines: shown.map((line) => ({
        id: line.fn.id,
        name: line.fn.label[locale],
        hint: line.fn.hint[locale],
        compounds: compounds.filter((c) => c.line === line.fn.id),
        members: line.compounds.map((c) => molecule(c.product.name)),
      })),
    };
  });
}

/**
 * EVERY QUESTION RESEARCH ANSWERS: one per guide, compound, line and word, each
 * answered with a text that is already public on its own page. Served as static
 * JSON (`/api/preguntas/<locale>`) when the search is opened, so the page does
 * not carry it.
 */
export function researchQuestions(locale: Locale, dict: Dictionary): readonly Question[] {
  const copy = dict.research.hub.search;
  const path = (route: string) => localizePath(route, locale);
  const spans = (text: string): Question["answer"] =>
    termSpans(text, locale, new Set()).map((s) =>
      s.term
        ? {
            text: s.text,
            definition: s.term.definition[locale],
            href: path(routes.glossaryTerm(s.term.id)),
          }
        : { text: s.text },
    );
  const groups = homeGroups(locale);
  const compounds = groups.flatMap((g) =>
    g.lines.flatMap((l) => l.compounds.map((c) => ({ ...c, group: g.name }))),
  );
  return [
    ...publicArticles().map((note) => ({
      id: `guide-${note.slug}`,
      kind: "guide" as const,
      question: note.title[locale],
      answer: spans(note.summary[locale]),
      also: "",
      href: path(routes.article(note.slug)),
    })),
    ...compounds
      .sort((a, b) => a.name.localeCompare(b.name, locale))
      .map((c) => ({
        id: `compound-${c.slug}`,
        kind: "compound" as const,
        question: fill(copy.ask.compound, { name: c.name }),
        answer: spans([c.text, c.reach ? `${c.reach}.` : null].filter(Boolean).join(" ")),
        also: `${c.group} ${c.slug}`,
        href: c.href,
      })),
    ...groups.flatMap((g) =>
      g.lines.map((l) => ({
        id: `line-${l.id}`,
        kind: "line" as const,
        question: fill(copy.ask.line, { name: l.name }),
        answer: spans(`${l.hint} ${fill(copy.members, { names: l.members.join(", ") })}`),
        also: g.name,
        href: path(routes.line(l.id)),
      })),
    ),
    ...publicGlossary().map((term) => ({
      id: `word-${term.id}`,
      kind: "word" as const,
      question: fill(copy.ask.word, { name: term.term[locale] }),
      answer: [{ text: term.definition[locale] }],
      also: "",
      href: path(routes.glossaryTerm(term.id)),
    })),
  ];
}
