import Link from "next/link";

import { referenceHref } from "@/content/references";

import styles from "./ReferenceIndex.module.css";

import type { Reference, SourceType } from "@/content/references";

export interface ReferenceIndexEntry {
  reference: Reference;
  /** The compounds whose public profile cites it. */
  products: readonly { slug: string; name: string; href: string }[];
}

export interface ReferenceIndexCopy {
  sourceTypes: Record<SourceType, string>;
  doi: string;
  pmid: string;
  open: string;
  external: string;
  etAl: string;
  citedBy: string;
  /** Announced on each year's list. */
  listLabel: string;
  /** The timeline's name: "Ir al año". */
  years: string;
}

/**
 * THE REFERENCE INDEX — the whole registry, read from both ends.
 *
 * The sources under a compound answer "what does this page rest on". This
 * answers the other direction: for every source, which compounds cite it. Both
 * read the same records, so a corrected DOI is corrected in both places.
 *
 * It opens on its own timeline: one dot a source, in the year it was published,
 * empty years included, and each year a way down to its sources. The dots are
 * counted from the registry, never drawn.
 */
export function ReferenceIndex({
  entries,
  copy,
}: {
  entries: readonly ReferenceIndexEntry[];
  copy: ReferenceIndexCopy;
}) {
  if (entries.length === 0) return null;

  const dated = entries.flatMap((e) => (e.reference.year === null ? [] : [e.reference.year]));
  const last = Math.max(...dated);
  const timeline = Array.from({ length: last - Math.min(...dated) + 1 }, (_, i) => last - i)
    .reverse()
    .map((year) => ({ year, n: dated.filter((y) => y === year).length }));
  const groups = [...new Set(entries.map((e) => e.reference.year))]
    .sort((a, b) => (b ?? 0) - (a ?? 0))
    .map((year) => ({ year, rows: entries.filter((e) => e.reference.year === year) }));
  const anchor = (year: number | null) => `ano-${year ?? "sin-fecha"}`;

  return (
    <div>
      {groups.length > 2 ? (
        <nav aria-label={copy.years} className={styles.timeline}>
          <ol>
            {timeline.map(({ year, n }) =>
              n > 0 ? (
                <li key={year}>
                  <a href={`#${anchor(year)}`} aria-label={`${year}: ${n}`}>
                    <span className={styles.dots} aria-hidden="true">
                      {Array.from({ length: n }, (_, i) => (
                        <i key={i} />
                      ))}
                    </span>
                    {year}
                  </a>
                </li>
              ) : (
                <li key={year} className={styles.gap} aria-hidden="true" />
              ),
            )}
          </ol>
        </nav>
      ) : null}
      {groups.map(({ year, rows }) => (
        <section key={year ?? "undated"} id={anchor(year)} className={styles.year}>
          <h2>{year ?? "—"}</h2>
          <ol className={styles.rows} aria-label={`${copy.listLabel}, ${year ?? "—"}`}>
            {rows.map(({ reference: ref, products }) => {
              const href = referenceHref(ref);
              return (
                <li key={ref.id} className={styles.row}>
                  <div>
                    <h3>{ref.title}</h3>
                    <p>
                      {ref.authors.length > 3
                        ? `${ref.authors.slice(0, 3).join(", ")} ${copy.etAl}`
                        : ref.authors.join(", ")}
                    </p>
                    <p>
                      {copy.sourceTypes[ref.sourceType]}
                      {ref.publication ? ` · ${ref.publication}` : ""}
                    </p>
                    <p className={styles.ids}>
                      {ref.doi ? (
                        <span>
                          {copy.doi} {ref.doi}
                        </span>
                      ) : null}
                      {ref.pmid ? (
                        <span>
                          {copy.pmid} {ref.pmid}
                        </span>
                      ) : null}
                      {href ? (
                        <a
                          href={href}
                          className={styles.open}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {copy.open} <span aria-hidden="true">↗</span>
                          <span className="sr-only"> {copy.external}</span>
                        </a>
                      ) : null}
                    </p>
                  </div>
                  {/* The other end: every compound whose profile cites this. */}
                  <div className={styles.cited}>
                    <p>{copy.citedBy}</p>
                    <ul>
                      {products.map((product) => (
                        <li key={product.slug}>
                          <Link href={product.href} prefetch={false}>
                            {product.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
