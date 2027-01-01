import Link from "next/link";
import { notFound } from "next/navigation";

import { ResearchUseNotice } from "@/components/commerce";
import { Breadcrumbs, CitationMarks, CitationRail } from "@/components/research";
import { OpenWord } from "@/components/research/record/OpenWord";
import { PeopleDots } from "@/components/research/record/PeopleDots";
import { recordPicture } from "@/components/research/record/pictures";
import { PlaceboGuess } from "@/components/research/record/PlaceboGuess";
import { RecordHero } from "@/components/research/record/RecordHero";
import { RecordReader } from "@/components/research/record/RecordReader";
import styles from "@/components/research/record/record.module.css";
import { RecordPageTransition } from "@/components/research/RecordPageTransition";
import { ResearchAnchor } from "@/components/research/ResearchAnchor";
import { AreaMarks } from "@/components/ui/AreaMarks";
import { ProductCard } from "@/components/ui/ProductCard";
import { SimpleEffects } from "@/components/ui/SimpleEffects";
import { routes } from "@/config/routes";
import { compoundRecord, recordSlugs, relatedByLines } from "@/content/compendium";
import { publicSimpleEffects } from "@/content/effects";
import { recordEvidence } from "@/content/evidence";
import { termSpans } from "@/content/glossary";
import { referenceHref } from "@/content/references";
import { productType } from "@/data/catalog";
import { publicAreasFor } from "@/data/discovery";
import { isLocale, localeTags, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { alternates } from "@/lib/alternates";
import { socialMetadata } from "@/lib/meta";
import { catalogCopy, catalogEntries } from "@/server/catalog";
import { count, documentCount, fill, linkableLines, presentationLabels } from "@/server/knowledge";

import type { RecordStatement } from "@/content/compendium";
import type { Reference } from "@/content/references";
import type { DiscoveryAreaId } from "@/data/discovery";
import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * A record exists only for a compound whose sourced profile publishes in both
 * locales. Every other slug is a real 404 — the compendium sends those
 * compounds to their product page instead, so nothing links a record that
 * does not exist.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  return locales.flatMap((locale) => recordSlugs().map((slug) => ({ locale, slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const record = compoundRecord(slug, locale);
  if (!record) return {};
  const dict = await getDictionary(locale);
  const title = `${record.product.name} — ${dict.knowledge.record.label}`;
  const description = fill(dict.meta.descriptions.compound, {
    name: record.product.name,
    statements: record.mechanism.length + record.research.length + record.byArea.length,
    references: record.references.length,
  });
  return {
    title,
    description,
    ...socialMetadata({ locale, path: routes.compound(slug), title, description }),
    alternates: alternates(locale, routes.compound(slug)),
  };
}

/** `ref-01` — the fragment a citation marker points at. */
const refAnchor = (n: number) => `ref-${String(n).padStart(2, "0")}`;

/** The catalogue sells "Retatrutide Research"; a publication writes about the molecule. */
const molecule = (name: string) => name.replace(/ Research$/, "");

/** "Jastreboff et al., 2023" */
const shortSource = (ref: Reference, etAl: string) => {
  const names = ref.authors.map((a) => a.replace(/ [A-Z'-]{1,4}$/, ""));
  const who = names.length > 2 ? `${names[0]} ${etAl}` : names.join(", ");
  return [who, ref.year].filter(Boolean).join(", ");
};

/**
 * ONE COMPOUND, AS DEEP AS THE READER ASKS (design D, approved 2026-12-31).
 *
 * The picture it is seen in and what it is studied for; then how far its
 * evidence goes, its statements, and their sources, each a depth the reader
 * opens (`RecordReader`). The whole record is in the document at every depth.
 *
 * EVERY SENTENCE HERE IS ALREADY PUBLIC ELSEWHERE, or held until the owner
 * approves it: the plain summary (`BATCH_7`) and the evidence reading
 * (`BATCH_8`) are null while they are under review, and the page then opens on
 * the approved effects text and starts at the statements.
 *
 * NO QUALITY STATE IS RENDERED HERE. Documentation is summarised as a count
 * and linked to the product page, the one surface allowed to render
 * `data-evidence-state` (`check:output` counts them against the resolver).
 */
export default async function CompoundRecordPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const record = compoundRecord(slug, locale);
  if (!record) notFound();

  const dict = await getDictionary(locale);
  const copy = dict.knowledge.record;
  const reader = copy.reader;
  const path = (route: string) => localizePath(route, locale);
  const { product, references } = record;
  const name = molecule(product.name);

  const evidence = recordEvidence(record, locale);
  const effects = publicSimpleEffects(product.slug, locale);
  const areas = publicAreasFor(product.slug);
  const linkable = linkableLines();
  const related = relatedByLines(product.slug, 4);
  const withRecord = new Set(recordSlugs());
  const documents = documentCount(product);
  const [card] = await catalogEntries([product], { locale, dict });
  const cards = catalogCopy(dict);
  const picture = recordPicture(product.slug, record.functions[0]?.group);

  /* Each glossary word opens where it is first used. A figure keeps its percent
     sign on its line. */
  const seen = new Set<string>();
  const words = (text: string): ReactNode =>
    termSpans(text.replace(/(\d) %/g, "$1\u00a0%"), locale, seen).map((span, i) =>
      span.term ? (
        <OpenWord
          key={i}
          href={path(routes.glossaryTerm(span.term.id))}
          text={span.text}
          definition={span.term.definition[locale]}
        />
      ) : (
        span.text
      ),
    );

  const limits = record.research.filter((s) => s.aspect === "limits");
  const safety = record.research.filter((s) => s.aspect === "safety");
  const findings = record.research.filter((s) => s.aspect !== "safety" && s.aspect !== "limits");
  const counted = findings.filter((s) => evidence?.statements[s.id]?.people);

  const source = (n: number) => {
    const ref = references[n - 1];
    const href = referenceHref(ref);
    const label = shortSource(ref, dict.citations.etAl);
    return (
      <p key={n}>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        ) : (
          label
        )}
        {ref.publication ? (
          <>
            <br />
            {ref.publication}
          </>
        ) : null}
      </p>
    );
  };
  const statement = (s: RecordStatement, area?: DiscoveryAreaId) => {
    const marks = evidence?.statements[s.id]?.seenIn ?? [];
    const quotes = [...new Set(marks.map((m) => m.quote))];
    return (
      <div key={s.id} className={styles.row} data-cites={s.citations.join(" ")}>
        {area ? (
          <span className={styles.seen}>
            <AreaMarks areas={[area]} /> {dict.discovery.areas[area].title}
          </span>
        ) : marks.length > 0 ? (
          <span className={styles.seen}>
            {marks.map((m) => (
              <span key={m.model} style={{ display: "block" }}>
                {reader.models[m.model].label}
              </span>
            ))}
          </span>
        ) : null}
        <p>
          {words(s.text)}{" "}
          <CitationMarks citations={s.citations} anchor={refAnchor} label={copy.citation} />
        </p>
        <div role="note" aria-label={reader.note.label} className={styles.note}>
          {s.citations.map(source)}
          {quotes.map((quote) => (
            <p key={quote}>
              {reader.note.how} <q>{quote}</q>
            </p>
          ))}
        </div>
      </div>
    );
  };
  const block = (id: string, title: string, children: ReactNode) => (
    <section id={id} aria-labelledby={`${id}-h`} className={styles.block}>
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );

  const shelves = evidence?.shelves.some((s) => s.results > 0) ? evidence.shelves : [];
  const studied = record.studiedFor ?? record.summary;
  const hero = studied ? (
    <p>{words(studied)}</p>
  ) : effects ? (
    <SimpleEffects effects={effects} variant="record" />
  ) : (
    <p>{copy.purpose}</p>
  );

  const lead =
    evidence || record.notes.length > 0 ? (
      <>
        {evidence ? (
          <div className={styles.reach}>
            <p>{evidence.reach}.</p>
            <p>{evidence.open}</p>
          </div>
        ) : null}
        {record.notes.length > 0 ? (
          <div id="notas" className={styles.notes}>
            {record.notes.map((note) => (
              <p key={note}>{words(note)}</p>
            ))}
          </div>
        ) : null}
        {shelves.length > 0 ? (
          <section className={styles.shelves} aria-labelledby="shelves-h">
            <h2 id="shelves-h">{reader.shelves.title}</h2>
            <ul>
              {shelves.map((shelf) => (
                <li key={shelf.model} data-empty={shelf.results === 0 ? "" : undefined}>
                  <h3>{reader.models[shelf.model].label}</h3>
                  <p className={styles.count}>
                    {shelf.results > 0 ? (
                      <>
                        <b>{shelf.results}</b>{" "}
                        {shelf.results === 1 ? reader.shelves.one : reader.shelves.many}
                      </>
                    ) : (
                      shelf.empty
                    )}
                  </p>
                  <p className={styles.small}>{reader.models[shelf.model].meaning}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </>
    ) : null;

  const detail = (
    <>
      {record.mechanism.length > 0
        ? block(
            "mecanismo",
            reader.questions.mechanism,
            record.mechanism.map((s) => statement(s)),
          )
        : null}
      {findings.length > 0
        ? block(
            "investigacion",
            reader.questions.findings,
            findings.map((s) => (
              <div key={s.id}>
                {statement(s)}
                {evidence?.guesses
                  .filter((g) => g.statement === s.id)
                  .map((g) => (
                    <PlaceboGuess
                      key={g.statement}
                      guess={g}
                      name={name.toLowerCase()}
                      copy={reader.guess}
                    />
                  ))}
              </div>
            )),
          )
        : null}
      {counted.length > 0
        ? block(
            "personas",
            reader.questions.people,
            <div className={styles.row}>
              <div className={styles.people}>
                {counted.map((s) => {
                  const { people, phase } = evidence!.statements[s.id];
                  return (
                    <figure key={s.id}>
                      <figcaption>
                        <b>
                          {fill(reader.people.count, {
                            n: people!.toLocaleString(localeTags[locale]),
                          })}
                        </b>{" "}
                        {[
                          shortSource(references[s.citations[0] - 1], dict.citations.etAl),
                          ...(phase ? [fill(reader.people.phase, { n: phase })] : []),
                        ].join(", ")}
                        . {reader.people.dot}
                      </figcaption>
                      <PeopleDots n={people!} id={s.id} />
                    </figure>
                  );
                })}
              </div>
            </div>,
          )
        : null}
      {record.byArea.length > 0
        ? block(
            "por-area",
            reader.questions.areas,
            record.byArea.map((entry) => statement(entry.statement, entry.area)),
          )
        : null}
      {safety.length > 0
        ? block(
            "seguridad",
            reader.questions.safety,
            safety.map((s) => statement(s)),
          )
        : null}
      {limits.length > 0
        ? block(
            "limites",
            reader.questions.open,
            limits.map((s) => statement(s)),
          )
        : null}
    </>
  );

  const sources =
    references.length > 0
      ? block(
          "referencias",
          reader.questions.sources,
          <CitationRail references={references} copy={dict.citations} anchorPrefix="ref-" />,
        )
      : null;

  const identity: readonly { label: string; value: ReactNode; code?: boolean }[] = [
    ...(product.subtitle ? [{ label: copy.identity.alias, value: product.subtitle }] : []),
    { label: copy.identity.type, value: dict.productTypes[productType(product)] },
    ...(product.composition
      ? [{ label: copy.identity.composition, value: product.composition }]
      : []),
    ...(record.identity?.formula
      ? [{ label: copy.identity.formula, value: record.identity.formula, code: true }]
      : []),
    ...(record.identity?.molecularMass
      ? [{ label: copy.identity.mass, value: `${record.identity.molecularMass} g/mol`, code: true }]
      : []),
    ...(record.identity?.sequence
      ? [{ label: copy.identity.sequence, value: record.identity.sequence, code: true }]
      : []),
    ...(record.identity?.cas
      ? [{ label: copy.identity.cas, value: record.identity.cas, code: true }]
      : []),
    { label: copy.identity.presentations, value: presentationLabels(product).join(" · ") },
    ...(areas.length > 0
      ? [
          {
            label: copy.identity.areas,
            value: areas.map((area, i) => (
              <span key={area.id}>
                {i > 0 ? " · " : null}
                <Link href={`${path(routes.compendium)}?area=${area.id}`}>
                  {dict.discovery.areas[area.id].title}
                </Link>
              </span>
            )),
          },
        ]
      : []),
    ...(record.functions.length > 0
      ? [
          {
            label: copy.identity.lines,
            value: record.functions.map((fn, i) => (
              <span key={fn.id}>
                {i > 0 ? " · " : null}
                {linkable.has(fn.id) ? (
                  <Link href={path(routes.line(fn.id))}>{fn.label[locale]}</Link>
                ) : (
                  fn.label[locale]
                )}
              </span>
            )),
          },
        ]
      : []),
    ...(record.identity
      ? [
          {
            label: copy.identity.source,
            value: record.identity.sourceUrl ? (
              <a href={record.identity.sourceUrl} target="_blank" rel="noopener noreferrer">
                {record.identity.sourceLabel}
              </a>
            ) : (
              record.identity.sourceLabel
            ),
          },
        ]
      : []),
  ];

  return (
    <RecordPageTransition>
      {/* This compound becomes the reader's anchor: a line, a term or a
          source opened from here offers the way back to it. */}
      <ResearchAnchor
        anchor={{
          slug: product.slug,
          name: product.name,
          href: path(routes.compound(product.slug)),
        }}
      />
      <div className={styles.page}>
        <RecordHero
          slug={product.slug}
          name={name}
          trail={
            <Breadcrumbs
              className={styles.trail}
              label={dict.knowledge.crumbs.trail}
              crumbs={[
                { label: dict.knowledge.crumbs.research, href: path(routes.research) },
                { label: dict.knowledge.crumbs.compendium, href: path(routes.compendium) },
              ]}
              current={name}
            />
          }
          picture={picture}
          caption={reader.pictures[picture]}
          lens={
            evidence?.lens
              ? {
                  label: reader.lens.label,
                  all: reader.lens.all,
                  source: `${reader.lens.source} ${evidence.lens.citations
                    .map((n) => shortSource(references[n - 1], dict.citations.etAl))
                    .join("; ")}`,
                  intro: evidence.lens.intro,
                  receptors: evidence.lens.receptors,
                }
              : null
          }
        >
          {hero}
        </RecordHero>

        <RecordReader
          copy={reader.depth}
          first={evidence ? 0 : 1}
          lead={lead}
          detail={detail}
          sources={sources}
        >
          <p className={styles.never}>{reader.never}</p>

          {/* Where the literature meets NEOGEN: the product it sells, on the
              shop's own card, so its picture, strength and price agree. */}
          <section id="catalogo" aria-labelledby="catalogo-h" className={styles.product}>
            <ProductCard
              variant="store"
              format={card.world ? "flagship" : "standard"}
              narrow
              slug={card.slug}
              locale={locale}
              world={card.world}
              worldLabel={card.worldLabel}
              areaId={card.areaId as DiscoveryAreaId | null}
              areaLabel={card.areaId ? cards.areaLabels[card.areaId] : undefined}
              eyebrow={card.categoryLabel}
              name={card.name}
              subtitle={card.subtitle}
              studiedFor={card.studiedFor}
              simpleEffects={card.simpleEffects}
              href={card.href}
              price={card.price}
              priceFrom={cards.from}
              presentationRange={card.range}
              presentations={card.presentations}
              ctaLabel={card.ctaLabel}
              headingLevel={3}
              details={card.details}
              detailsCopy={cards.card}
              faces={card.faces}
            />
            <div className={styles.facts}>
              <h2 id="catalogo-h">{copy.sections.product}</h2>
              <p>{copy.product.body}</p>
              <table id="identidad">
                <caption className="sr-only">{copy.identity.caption}</caption>
                <tbody>
                  {identity.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td data-code={row.code ? "" : undefined}>{row.value}</td>
                    </tr>
                  ))}
                  <tr id="documentacion">
                    <th scope="row">{copy.sections.documentation}</th>
                    <td>
                      {documents === 0
                        ? dict.quality.record.emptyTitle
                        : count(documents, copy.documentation.count, copy.documentation.one)}{" "}
                      <Link href={`${path(routes.product(product.slug))}#calidad`}>
                        {copy.documentation.link}
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
              <ResearchUseNotice
                copy={dict.researchUse}
                href={path(routes.article("uso-exclusivo-en-investigacion"))}
              />
            </div>
          </section>

          <section id="relacionados" aria-labelledby="relacionados-h" className={styles.next}>
            <h2 id="relacionados-h">{reader.questions.next}</h2>
            <ul className={styles.links}>
              {related.map(({ product: other }) => (
                <li key={other.slug}>
                  <Link
                    href={path(
                      withRecord.has(other.slug)
                        ? routes.compound(other.slug)
                        : routes.product(other.slug),
                    )}
                  >
                    {fill(reader.questions.compound, { name: molecule(other.name) })}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={path(routes.article("que-es-un-peptido"))}>
                  {reader.questions.peptide}
                </Link>
              </li>
            </ul>
            {related.length > 0 ? (
              <p className={styles.small}>{copy.related.compoundsBody}</p>
            ) : null}
            <Link href={path(routes.compendium)} className={styles.back}>
              {copy.related.back}
            </Link>
          </section>
        </RecordReader>
      </div>
    </RecordPageTransition>
  );
}
