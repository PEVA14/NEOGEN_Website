import Link from "next/link";

import { ResearchUseNotice } from "@/components/commerce";
import { Breadcrumbs } from "@/components/research";
import { routes } from "@/config/routes";
import { PIECES, statedChains } from "@/content/chains";
import { hasRecord } from "@/content/compendium";
import { relatedArticles, type Article, type ArticleBlock } from "@/content/editorial";
import { publicGlossary, termSpans } from "@/content/glossary";
import { getProduct } from "@/data/catalog";
import { localeTags, type Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/routing";

import { OpenWord } from "../record/OpenWord";
import styles from "./article.module.css";
import { BuildChain } from "./BuildChain";
import { ChainLength } from "./ChainLength";
import { FitOrder } from "./FitOrder";
import { MoleculeScroll } from "./MoleculeScroll";

import type { Dictionary } from "@/i18n/types";
import type { ReactNode } from "react";

const STEPS = ["one", "three", "changed", "more", "protein", "meet"] as const;

/** Read after the explanation, before the note that closes it. */
const LAST: readonly string[] = ["words", "glossary", "boundary"];

/**
 * "WHAT IS A PEPTIDE?" (design D, 2027-01-01). First the reader builds one, in
 * the dark; then the approved guide on white, whose words open and whose three
 * figures move. The guide is the record in `content/editorial`, block by block:
 * a block added there appears here, and a figure stands after the block it shows.
 */
export function PeptideArticle({
  article,
  locale,
  dict,
}: {
  article: Article;
  locale: Locale;
  dict: Dictionary;
}) {
  const copy = dict.research.article;
  const path = (to: string) => localizePath(to, locale);
  const date = new Intl.DateTimeFormat(localeTags[locale], { dateStyle: "long", timeZone: "UTC" });

  /* Each glossary word opens where it is first used. */
  const seen = new Set<string>(["peptido", "presentacion", "vial"]);
  const words = (text: string): ReactNode =>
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

  const chains = statedChains().map((chain) => ({
    name: chain.name,
    length: chain.length,
    sequence: chain.sequence,
    copper: chain.copper ?? false,
    product: getProduct(chain.slug)?.name ?? chain.name,
    href: path(routes.compound(chain.slug)),
  }));

  const steps = STEPS.map((id, i) => {
    const step = copy.steps[id];
    return {
      id,
      title: "title" in step ? step.title : article.title[locale],
      lead: step.lead,
      text: step.text,
      next: step.next,
      still: `/images/research/peptide-${i + 1}-v1.webp`,
    };
  });

  const figures: Readonly<Record<string, ReactNode>> = {
    definition: (
      <>
        <ChainLength copy={copy.length} locale={localeTags[locale]} chains={chains} />
        <h2>{copy.orderTitle}</h2>
      </>
    ),
    sequence: (
      <BuildChain
        copy={copy.build}
        pieces={PIECES}
        chains={chains.flatMap((chain) =>
          chain.sequence ? [{ ...chain, sequence: chain.sequence }] : [],
        )}
      />
    ),
    "why-body": <FitOrder copy={copy.fit} />,
  };

  const block = (b: ArticleBlock): ReactNode => {
    switch (b.kind) {
      case "heading":
        return <h2 id={b.id}>{b.text[locale]}</h2>;
      case "paragraph":
        return (
          <p className={b.id === "definition" ? styles.opening : undefined}>
            {words(b.text[locale])}
          </p>
        );
      case "list":
        return (
          <ul>
            {b.items[locale].map((item) => (
              <li key={item}>{words(item)}</li>
            ))}
          </ul>
        );
      case "terms":
        return (
          <dl className={styles.terms}>
            {b.terms.map((entry) => (
              <div key={entry.term[locale]}>
                <dt>{entry.term[locale]}</dt>
                <dd>{entry.definition[locale]}</dd>
              </div>
            ))}
          </dl>
        );
      case "note":
        return (
          <p role="note" className={styles.boundary}>
            {b.text[locale]} {copy.schematic}
          </p>
        );
    }
  };
  const body = [
    ...article.body.filter((b) => !LAST.includes(b.id)),
    ...article.body.filter((b) => LAST.includes(b.id)),
  ];

  const next = [
    ...(hasRecord("ghk-cu") ? [{ href: routes.compound("ghk-cu"), text: copy.next.ghk }] : []),
    ...(hasRecord("reta") ? [{ href: routes.compound("reta"), text: copy.next.reta }] : []),
    { href: routes.start, text: copy.next.known },
    ...(publicGlossary().length ? [{ href: routes.glossary, text: copy.next.words }] : []),
    ...relatedArticles(article.slug).map((note) => ({
      href: routes.article(note.slug),
      text: note.title[locale],
    })),
  ];

  return (
    <article className={styles.page}>
      <MoleculeScroll
        label={copy.label}
        turn={copy.turn}
        after="#lectura"
        trail={
          <Breadcrumbs
            className={styles.trail}
            label={dict.knowledge.crumbs.trail}
            crumbs={[
              { label: dict.knowledge.crumbs.research, href: path(routes.research) },
              { label: dict.knowledge.crumbs.guides, href: path(routes.articles) },
            ]}
            current={article.title[locale]}
          />
        }
        steps={steps}
      />

      <div className={styles.reading}>
        <div className={styles.column}>
          <h2 id="lectura" className={styles.turned}>
            {copy.reading}
          </h2>
          {body.map((b) => (
            <div key={b.id} className={styles.block}>
              {block(b)}
              {figures[b.id]}
            </div>
          ))}
        </div>

        <section className={`${styles.column} ${styles.next}`} aria-labelledby="next-title">
          <h2 id="next-title">{copy.next.title}</h2>
          <ul>
            {next.map((item) => (
              <li key={item.href}>
                <Link href={path(item.href)}>{item.text}</Link>
              </li>
            ))}
          </ul>
          <p className={styles.date}>
            {dict.editorial.published}{" "}
            <time dateTime={article.publishedOn}>{date.format(new Date(article.publishedOn))}</time>
          </p>
          <ResearchUseNotice
            copy={dict.researchUse}
            href={path(routes.article("uso-exclusivo-en-investigacion"))}
          />
        </section>
      </div>
    </article>
  );
}
