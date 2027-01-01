import Link from "next/link";
import { ViewTransition } from "react";

import { MarkField } from "@/components/brand/MarkField";
import { SourceTether } from "@/components/motion/SourceTether";
import { TermLens } from "@/components/motion/TermLens";
import { Container, Section } from "@/components/primitives";
import { CitationMarks, CitationRail } from "@/components/research";
import { PhoneCollapse } from "@/components/research/PhoneCollapse";
import { RECORD_NAVIGATION, recordNames } from "@/components/research/recordTransition";
import { TextLink } from "@/components/ui";
import { AreaSignet } from "@/components/ui/AreaSignet";
import { routes } from "@/config/routes";
import { compoundRecord, lineIds } from "@/content/compendium";
import { termSpans, termsInText } from "@/content/glossary";
import { referencesForProduct } from "@/content/research";
import { localizePath } from "@/i18n/routing";
import { count, fill } from "@/server/knowledge";

import styles from "./ScienceSummary.module.css";

import type { publicOverview } from "@/content/overview";
import type { DiscoveryAreaId } from "@/data/discovery";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

/** `ref-01` — the source entry a citation marker points at. */
const refAnchor = (n: number) => `ref-${String(n).padStart(2, "0")}`;

/**
 * THE SCIENTIFIC SUMMARY, IN ITS AREA'S ATMOSPHERE (owner, 2026-12-31: "que
 * quede más con el estilo que tenemos en la homepage y el catálogo").
 *
 * The product page answers "what is its scientific context?"; the scientific
 * record answers "what does the literature say?". So where a record exists
 * this is a CUT of it — the first two research-context statements and the
 * first mechanism statement, each with its own sources, unchanged — and the
 * head says how much more the record holds and leads to it. Without a record
 * there is nothing deeper to defer to: everything shows.
 *
 * It stands on the area's own wash with the mark behind it, as "Explora por
 * área" does on the homepage: statements on one plate, their sources on the
 * other (folded on a phone). Every sentence carries a public reference. A glossary word
 * is marked and defined where it is read (`TermLens`), never listed again.
 */
export function ScienceSummary({
  slug,
  area,
  locale,
  dict,
  overview,
}: {
  slug: string;
  area: DiscoveryAreaId | null;
  locale: Locale;
  dict: Dictionary;
  overview: NonNullable<ReturnType<typeof publicOverview>>;
}) {
  const copy = dict.pdp.overview;
  const path = (to: string) => localizePath(to, locale);
  const record = compoundRecord(slug, locale);

  const groups = [
    {
      heading: copy.researchContext,
      statements: record ? overview.researchContext.slice(0, 2) : overview.researchContext,
    },
    {
      heading: copy.mechanism,
      statements: record ? overview.mechanismNotes.slice(0, 1) : overview.mechanismNotes,
    },
  ].filter((group) => group.statements.length > 0);
  const shown = groups.flatMap((group) => group.statements);

  /* Only the sources the shown statements cite, numbered in this summary. */
  const cited = new Set(shown.flatMap((st) => st.references.map((r) => r.id)));
  const references = referencesForProduct(slug).filter((r) => cited.has(r.id));
  const citationIndex = (id: string) => references.findIndex((r) => r.id === id) + 1;

  /* The record's own function tags, only the ones with a page. */
  const linkable = new Set(lineIds());
  const lines = (record?.functions ?? []).filter((fn) => linkable.has(fn.id));

  /* The glossary's words in THIS page's sentences, marked at first use. */
  const terms = termsInText(
    [overview.summary ?? "", ...shown.map((st) => st.text), ...overview.technicalNotes].join(" "),
    locale,
  );
  const seen = new Set<string>();
  const termed = (text: string) =>
    /* A figure keeps its percent sign on its line. */
    termSpans(text.replace(/(\d) %/g, "$1\u00a0%"), locale, seen).map((span, i) =>
      span.term ? (
        <Link key={i} href={path(routes.glossaryTerm(span.term.id))} data-term={span.term.id}>
          {span.text}
        </Link>
      ) : (
        span.text
      ),
    );

  const counts = dict.knowledge.counts;
  return (
    <Section
      mode="quiet"
      rhythm="record"
      aria-labelledby="overview-title"
      data-area={area ?? undefined}
      className={styles.science}
    >
      <MarkField name="profile" arms={[0, 3]} className={styles.field} />
      <Container width="full">
        <header className={styles.head}>
          {area ? <AreaSignet id={area} size="lg" tone="plate" className={styles.signet} /> : null}
          <div className={styles.names}>
            <h2 id="overview-title" className={styles.title}>
              {copy.title}
            </h2>
            <p className={styles.depth}>
              {fill(copy.depth, {
                shown: shown.length,
                total: overview.researchContext.length + overview.mechanismNotes.length,
              })}
            </p>
          </div>
          <p className={styles.lede}>
            {overview.summary ??
              (record
                ? fill(copy.full, {
                    statements: count(
                      record.mechanism.length + record.research.length + record.byArea.length,
                      counts.statements,
                      counts.statement,
                    ),
                    references: count(
                      record.references.length,
                      counts.references,
                      counts.reference,
                    ),
                    lines: count(record.functions.length, counts.lines, counts.line),
                  })
                : null)}
          </p>
          {record ? (
            <Link
              href={path(routes.compound(slug))}
              transitionTypes={[RECORD_NAVIGATION]}
              className={styles.read}
            >
              {copy.read} <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <TextLink href={path(routes.research)}>{dict.pdp.research.hub}</TextLink>
          )}
        </header>

        {/* Claim ↔ source: a marker draws its leader to the sources, a source
            marks the sentences that cite it (`SourceTether`). The plates are
            the record's first magnification: its link opens this frame out
            into the record's own head. */}
        <TermLens>
          <ViewTransition
            name={record ? recordNames(slug).frame : undefined}
            share="vt-record-frame"
            default="none"
          >
            <SourceTether className={styles.plates}>
              <div className={styles.plate}>
                {groups.map((group) => (
                  <div key={group.heading} className={styles.group}>
                    <h3 className={styles.label}>{group.heading}</h3>
                    {group.statements.map((statement) => {
                      const cites = statement.references.map((r) => citationIndex(r.id));
                      return (
                        <p
                          key={statement.id}
                          className={styles.statement}
                          data-cites={cites.join(" ")}
                        >
                          {termed(statement.text)}{" "}
                          <CitationMarks
                            citations={cites}
                            anchor={refAnchor}
                            label={dict.knowledge.record.citation}
                          />
                        </p>
                      );
                    })}
                  </div>
                ))}
                {overview.technicalNotes.length > 0 ? (
                  <div className={styles.group}>
                    <h3 className={styles.label}>{copy.technical}</h3>
                    {overview.technicalNotes.map((note) => (
                      <p key={note} className={styles.statement}>
                        {note}
                      </p>
                    ))}
                  </div>
                ) : null}
                {lines.length > 0 ? (
                  <nav aria-label={dict.pdp.research.lines} className={styles.lines}>
                    <p className={styles.linesLabel}>{dict.pdp.research.lines}</p>
                    <ul>
                      {lines.map((fn) => (
                        <li key={fn.id}>
                          <Link href={path(routes.line(fn.id))} className={styles.line}>
                            {fn.label[locale]} <span aria-hidden="true">→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}
              </div>
              <div className={`${styles.plate} ${styles.sources}`}>
                <h3 className={`${styles.label} ${styles.wide}`}>{copy.keyReferences}</h3>
                <PhoneCollapse summary={`${copy.keyReferences} (${references.length})`}>
                  <CitationRail
                    references={references}
                    copy={dict.citations}
                    anchorPrefix="ref-"
                    dense
                  />
                </PhoneCollapse>
              </div>
            </SourceTether>
          </ViewTransition>
          {/* The definitions the marked words lift (TermLens). */}
          <div hidden>
            {terms.map((term) => (
              <div key={term.id} data-def={term.id}>
                <p data-def-kind="">{dict.knowledge.glossary.categories[term.category]}</p>
                <p data-def-term="">
                  {term.term[locale]}
                  {term.abbreviation ? ` · ${term.abbreviation}` : ""}
                </p>
                <p data-def-text="">{term.definition[locale]}</p>
                <a href={path(routes.glossaryTerm(term.id))} data-def-link="">
                  {dict.knowledge.record.termOpen} <span aria-hidden="true">→</span>
                </a>
              </div>
            ))}
          </div>
        </TermLens>
      </Container>
    </Section>
  );
}
