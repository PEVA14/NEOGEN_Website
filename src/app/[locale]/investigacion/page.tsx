import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArchiveMap,
  type ArchiveCompound,
  type ArchiveStatements,
} from "@/components/research/ArchiveMap";
import styles from "@/components/research/home/home.module.css";
import { groupAnchor, LEVELS, LIGHT_LIMIT, SHORT_CHAINS } from "@/components/research/home/levels";
import { QuestionSearch, SearchButton } from "@/components/research/home/QuestionSearch";
import { Sentence, type SentenceTopic } from "@/components/research/home/Sentence";
import { Zoom } from "@/components/research/home/Zoom";
import { PhoneCollapse } from "@/components/research/PhoneCollapse";
import { OpenWord } from "@/components/research/record/OpenWord";
import { PICTURE_FILE } from "@/components/research/record/pictures";
import { ResearchAnchor } from "@/components/research/ResearchAnchor";
import { AreaMarks } from "@/components/ui/AreaMarks";
import { routes } from "@/config/routes";
import { compendiumStats, hasRecord, linesByGroup } from "@/content/compendium";
import { PEPTIDE_ARTICLE, publicArticles } from "@/content/editorial";
import { RESEARCH_FUNCTION_GROUPS } from "@/content/functions";
import { termSpans } from "@/content/glossary";
import { getProduct, publishedProducts } from "@/data/catalog";
import { publicAreas, publicAreasFor } from "@/data/discovery";
import { publicEvidenceIndex } from "@/domain/quality";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { alternates } from "@/lib/alternates";
import { socialMetadata } from "@/lib/meta";
import { count, fill, libraryEntries, linkableLines } from "@/server/knowledge";
import { homeGroups, researchQuestions } from "@/server/researchHome";

import type { Metadata } from "next";
import type { ReactNode } from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  const description = dict.meta.descriptions.research;
  return {
    title: dict.research.title,
    description,
    ...socialMetadata({ locale, path: routes.research, title: dict.research.title, description }),
    alternates: alternates(locale, routes.research),
  };
}

/** Where a finished sentence goes on: a guide, or the line of a group. */
const GUIDE = {
  peptide: PEPTIDE_ARTICLE,
  certificate: "como-leer-un-certificado-de-analisis",
  storage: "manejo-y-almacenamiento-en-laboratorio",
} as const;

/** "Receptores incretínicos" inside a sentence; an acronym keeps its capitals. */
const inSentence = (text: string) =>
  /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text;

/**
 * NEOGEN RESEARCH — the entry point to the knowledge system (design D,
 * approved 2026-12-31).
 *
 *   THE WAY IN    a zoom from a vial in the sun to three amino acids in the
 *                 dark, each distance with the compounds studied there
 *   A SENTENCE    "I want to understand ___": nine endings, each answered
 *   SEARCH        every question Research answers, and every compound
 *   BY AREA       the catalogue's areas, each opening into its compounds
 *   FIRST VISIT   the path from scratch, and the short guides
 *   DEEPER        the archive's tools, the map (`#mapa`) and how quality is
 *                 documented (`#calidad`)
 *
 * Every count is derived; every link goes to a page that exists — the
 * reference index and the documentation explorer are linked only while they
 * do (`check:output` asserts both). While the plain summaries and the evidence
 * reading are held (`BATCH_7`, `BATCH_8`), `homeGroups` leaves them out.
 */
export default async function ResearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const hub = dict.research.hub;
  const counts = dict.knowledge.counts;
  const path = (to: string) => localizePath(to, locale);
  const notes = publicArticles();
  const stats = compendiumStats();
  const groups = homeGroups(locale);
  const library = libraryEntries(locale, dict);

  /* Each glossary word opens where it is first used in its own text. */
  const words = (text: string, seen = new Set<string>()): ReactNode =>
    termSpans(text, locale, seen).map((span, i) =>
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

  /* ---- the way in ---- */
  const inZoom = new Set<string>(["vial", "peptido"]);
  const levels = LEVELS.map((level) => {
    const copy = hub.zoom.levels[level.id];
    return {
      ...level,
      short: copy.short,
      name: copy.name,
      size: copy.size,
      text: words(copy.text, inZoom),
      links:
        level.id === "aminoacidos"
          ? SHORT_CHAINS.filter(hasRecord).map((slug) => ({
              href: path(routes.compound(slug)),
              name: getProduct(slug)?.name ?? slug,
              note: hub.zoom.chains[slug],
            }))
          : [],
    };
  });
  const zoomGroups = groups.map((group) => {
    const seen = new Set<string>();
    return {
      id: group.id,
      anchor: groupAnchor(group.id),
      name: group.name,
      count: count(group.count, counts.compounds, counts.compound),
      href: `${path(routes.lines)}#${groupAnchor(group.id)}`,
      sheet: group.lines
        .filter((line) => line.compounds.length > 0)
        .map((line) => (
          <section key={line.id} className={styles.line}>
            <h3>{line.name}</h3>
            <p>{words(line.hint, seen)}</p>
            {line.compounds.map((c) => (
              <Link key={c.slug} href={c.href} prefetch={false} className={styles.entry}>
                <b>{c.name}</b>
                {c.text ? <span>{c.text}</span> : null}
                {c.reach ? <em>{c.reach}</em> : null}
              </Link>
            ))}
          </section>
        )),
    };
  });

  /* ---- the sentence ---- */
  const said = hub.sentence;
  const { topics } = said;
  const guide = (id: keyof typeof GUIDE): SentenceTopic => ({
    id,
    phrase: topics[id].phrase,
    plain: words(topics[id].plain),
    studies: words(topics[id].studies),
    href: path(routes.article(GUIDE[id])),
    link: topics[id].link,
  });
  const sentence: SentenceTopic[] = [
    guide("peptide"),
    {
      id: "known",
      phrase: topics.known.phrase,
      plain: words(topics.known.plain),
      studies: words(topics.known.studies),
      href: path(routes.compound("bpc157")),
      link: topics.known.link,
    },
    ...RESEARCH_FUNCTION_GROUPS.flatMap(({ id }) => {
      const group = groups.find((g) => g.id === id);
      if (!group) return [];
      return [
        {
          id,
          phrase: topics[id].phrase,
          plain: words(topics[id].plain),
          studies: words(
            [
              fill(said.group.count, { n: group.count }),
              group.people === null
                ? null
                : group.people > 0
                  ? fill(said.group.some, { n: group.people })
                  : said.group.none,
              fill(said.group.lines, {
                lines: group.lines
                  .slice(0, 4)
                  .map((l) => inSentence(l.name))
                  .join(", "),
              }),
            ]
              .filter(Boolean)
              .join(" "),
          ),
          href: `${path(routes.lines)}#${groupAnchor(id)}`,
          link: said.group.link,
        },
      ];
    }),
    guide("certificate"),
    guide("storage"),
  ];

  /* ---- by area: inside Research; the catalogue is the one way into the shop ---- */
  const areas = publicAreas().map((area) => ({
    id: area.id,
    title: dict.discovery.areas[area.id].title,
    body: dict.discovery.areas[area.id].body,
    compendiumHref: `${path(routes.compendium)}?area=${area.id}`,
    catalogHref: path(routes.area(area.slug)),
    /* A compound without a record opens in the compounds index. */
    roster: library
      .filter((entry) => entry.areas.some((a) => a.id === area.id))
      .map((entry) => ({
        slug: entry.slug,
        name: entry.name,
        href: entry.recordHref ?? `${path(routes.compendium)}?area=${area.id}&ficha=${entry.slug}`,
      })),
  }));

  const linkable = linkableLines();
  const lineGroups = linesByGroup(locale)
    .map((g) => ({ ...g, lines: g.lines.filter((l) => linkable.has(l.fn.id)) }))
    .filter((g) => g.lines.length > 0);

  /*
   * THE ARCHIVE MAP's data — every linkable line, every compound placed in
   * one by a sourced statement, and that statement. Columns are filed by the
   * compound's first area, then by name: catalogue facts, never a grouping
   * by likeness.
   */
  const areaOrder = publicAreas().map((a) => a.id);
  const placed = new Map<string, { product: (typeof publishedProducts)[number] }>();
  for (const g of lineGroups)
    for (const l of g.lines) for (const c of l.compounds) placed.set(c.product.slug, c);
  const mapCompounds: ArchiveCompound[] = [...placed.values()]
    .map(({ product }) => {
      const area = publicAreasFor(product.slug)[0]?.id ?? null;
      return {
        slug: product.slug,
        name: product.name,
        area,
        /* Inside Research: the record, or the quick view where there is none. */
        href: hasRecord(product.slug)
          ? path(routes.compound(product.slug))
          : `${path(routes.compendium)}?ficha=${product.slug}`,
      };
    })
    .sort((a, b) => {
      const ia = a.area ? areaOrder.indexOf(a.area) : 99;
      const ib = b.area ? areaOrder.indexOf(b.area) : 99;
      return ia - ib || a.name.localeCompare(b.name, locale);
    });
  const column = new Map(mapCompounds.map((c, i) => [c.slug, i]));
  const mapStatements: Record<string, { text: string; sources: number }> = {};
  const mapGroups = lineGroups.map(({ group, lines }) => ({
    id: group,
    label: RESEARCH_FUNCTION_GROUPS.find((g) => g.id === group)?.label[locale] ?? group,
    lines: lines.map((line) => {
      for (const c of line.compounds) {
        const sources = new Set(c.statements.flatMap((st) => st.references.map((r) => r.id)));
        mapStatements[`${line.fn.id}|${c.product.slug}`] = {
          text: c.statements.map((st) => st.text).join(" "),
          sources: sources.size,
        };
      }
      return {
        id: line.fn.id,
        label: line.fn.label[locale],
        href: path(routes.line(line.fn.id)),
        members: line.compounds
          .map((c) => column.get(c.product.slug) ?? -1)
          .filter((i) => i >= 0)
          .sort((a, b) => a - b),
      };
    }),
  }));
  const mapAreaNames = Object.fromEntries(
    areaOrder.map((id) => [id, dict.discovery.areas[id].short]),
  );

  /* ---- deeper: the same places the Research navigation offers ---- */
  const hasPublicDocuments = publicEvidenceIndex(publishedProducts).length > 0;
  const { paths } = hub;
  const tools = [
    {
      href: path(routes.lines),
      title: paths.explore.lines.title,
      body: fill(paths.explore.lines.body, { n: stats.lines }),
    },
    {
      href: "#mapa",
      title: paths.evaluate.map.title,
      body: fill(paths.evaluate.map.body, { n: Object.keys(mapStatements).length }),
    },
    ...(stats.references > 0
      ? [
          {
            href: path(routes.researchReferences),
            title: paths.evaluate.references.title,
            body: fill(paths.evaluate.references.body, { n: stats.references }),
          },
        ]
      : []),
    {
      href: path(routes.glossary),
      title: paths.begin.glossary.title,
      body: fill(paths.begin.glossary.body, { n: stats.terms }),
    },
    { href: "#calidad", ...paths.evaluate.quality },
    { href: path(routes.handling), ...paths.evaluate.handling },
  ];
  const chain = dict.quality.record.chain;

  return (
    <div className={styles.page}>
      {/* The overview is the top of Research: arriving here is starting
          again, so the compound being investigated is let go. */}
      <ResearchAnchor anchor={null} />
      <QuestionSearch
        copy={hub.search}
        source={`/api/preguntas/${locale}`}
        compounds={path(routes.compendium)}
      >
        <Zoom
          copy={hub.zoom}
          levels={levels}
          groups={zoomGroups}
          limit={LIGHT_LIMIT}
          skipHref="#areas-title"
          search={
            <SearchButton href={path(routes.compendium)} className={styles.door}>
              {hub.zoom.search}
            </SearchButton>
          }
        />

        <div className={styles.reading}>
          <Sentence copy={said} topics={sentence} />
          <div className={styles.margin}>
            <SearchButton href={path(routes.compendium)} className={styles.bar}>
              {fill(hub.search.open, { n: researchQuestions(locale, dict).length })}
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.75" />
                <path d="M13 13l4.5 4.5" />
              </svg>
            </SearchButton>
          </div>

          <section className={`${styles.margin} ${styles.block}`} aria-labelledby="areas-title">
            <div className={styles.blockHead}>
              <div>
                <h2 id="areas-title">{hub.areas.title}</h2>
                <p className={styles.lede}>{hub.areas.lede}</p>
              </div>
              <Link href={path(routes.compendium)} className={styles.more}>
                {hub.areas.all} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ul className={styles.areas}>
              {areas.map((area) => (
                <li key={area.id}>
                  <details>
                    <summary className={styles.area}>
                      <AreaMarks areas={[area.id]} />
                      <span className={styles.areaName}>{area.title}</span>
                      <span className={styles.areaBody}>{area.body}</span>
                      <span className={styles.areaCount}>
                        {count(area.roster.length, counts.compounds, counts.compound)}
                      </span>
                      <i aria-hidden="true">+</i>
                    </summary>
                    <div className={styles.roster}>
                      <ul>
                        {area.roster.map((c) => (
                          <li key={c.slug}>
                            <Link href={c.href} prefetch={false}>
                              {c.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className={styles.rosterLinks}>
                        <Link href={area.compendiumHref} prefetch={false} className={styles.more}>
                          {hub.areas.compendium} <span aria-hidden="true">→</span>
                        </Link>
                        <Link href={area.catalogHref} prefetch={false} className={styles.more}>
                          {hub.areas.catalog} <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.visit} data-surface="dark" aria-labelledby="first-title">
            <div className={styles.visitPicture}>
              <Image
                src={PICTURE_FILE.receptor}
                alt=""
                fill
                sizes="(max-width: 60rem) 100vw, 50vw"
              />
            </div>
            <div className={styles.visitText}>
              <h2 id="first-title">{hub.first.title}</h2>
              <p>{hub.first.body}</p>
              <Link href={path(routes.article(PEPTIDE_ARTICLE))} className={styles.door}>
                {hub.first.start} <span aria-hidden="true">→</span>
              </Link>
              <h3>{hub.first.guides}</h3>
              <ul className={styles.guides}>
                <li>
                  <Link href={path(routes.start)}>{hub.first.archive}</Link>
                </li>
                {notes
                  .filter((note) => note.slug !== PEPTIDE_ARTICLE)
                  .map((note) => (
                    <li key={note.slug}>
                      <Link href={path(routes.article(note.slug))}>{note.title[locale]}</Link>
                    </li>
                  ))}
              </ul>
            </div>
          </section>

          <section
            id="profundizar"
            className={`${styles.margin} ${styles.block}`}
            aria-labelledby="deeper-title"
          >
            <div className={styles.blockHead}>
              <div>
                <h2 id="deeper-title">{hub.deeper.title}</h2>
                <p className={styles.lede}>{hub.deeper.lede}</p>
              </div>
            </div>
            <ul className={styles.tools}>
              {tools.map((tool) => (
                <li key={tool.href}>
                  <Link href={tool.href}>
                    <b>{tool.title}</b>
                    <span>{tool.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {lineGroups.length > 0 ? (
            <section
              id="mapa"
              className={`${styles.margin} ${styles.block}`}
              aria-labelledby="map-title"
            >
              <div className={styles.blockHead}>
                <div>
                  <h2 id="map-title">{hub.lines.title}</h2>
                  <p className={styles.lede}>{hub.lines.lede}</p>
                </div>
                <Link href={path(routes.lines)} className={styles.more}>
                  {hub.lines.all} <span aria-hidden="true">→</span>
                </Link>
              </div>
              <PhoneCollapse summary={hub.lines.show}>
                <ArchiveMap
                  groups={mapGroups}
                  compounds={mapCompounds}
                  statements={mapStatements as ArchiveStatements}
                  copy={{ ...hub.lines.map, areas: mapAreaNames }}
                />
              </PhoneCollapse>
            </section>
          ) : null}

          <section
            id="calidad"
            className={`${styles.margin} ${styles.block}`}
            aria-labelledby="quality-title"
          >
            <div className={styles.blockHead}>
              <div>
                <h2 id="quality-title">{hub.quality.title}</h2>
                <p className={styles.lede}>{hub.quality.lede}</p>
              </div>
              {/* Only a link to a page that exists: the explorer 404s in
                  production until a public document does. */}
              {hasPublicDocuments ? (
                <Link href={path(routes.qualityExplorer)} className={styles.more}>
                  {hub.quality.explorer} <span aria-hidden="true">→</span>
                </Link>
              ) : null}
            </div>
            {/* The rule, never that a document exists. */}
            <ol className={styles.chain} aria-label={chain.label}>
              {(["product", "variant", "lot", "document"] as const).map((step) => (
                <li key={step}>
                  <h3>{chain.steps[step].title}</h3>
                  <p>{chain.steps[step].rule}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className={`${styles.margin} ${styles.foot}`}>
            <p>{hub.note}</p>
          </div>
        </div>
      </QuestionSearch>
    </div>
  );
}
