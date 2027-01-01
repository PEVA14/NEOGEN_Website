import Link from "next/link";

import { Mono } from "@/components/typography";
import { AreaMarks } from "@/components/ui/AreaMarks";
import { referenceHref } from "@/content/references";

import styles from "./CitationRail.module.css";

import type { Reference, SourceType } from "@/content/references";
import type { DiscoveryAreaId } from "@/data/discovery";

export interface CitationRailCopy {
  label: string;
  sourceTypes: Record<SourceType, string>;
  doi: string;
  pmid: string;
  open: string;
  external: string;
  etAl: string;
}

/**
 * THE CITATION RAIL — references as a numbered column, not a bibliography dump.
 *
 * Each entry shows what a reader needs to judge a source before opening it:
 * who, when, what kind of source, where it was published, and the identifier
 * that finds it. No summary and no "key finding" — NEOGEN does not paraphrase
 * literature on a reader's behalf, and a one-line gloss is where an
 * unsupported claim gets written in a paper's name.
 *
 * Renders NOTHING when there are no references. The caller decides what the
 * page says instead; an empty rail would be a column labelled "sources" with
 * no sources in it.
 */
export function CitationRail({
  references,
  copy,
  startAt = 1,
  anchorPrefix,
  citedBy,
  dense = false,
}: {
  references: readonly Reference[];
  copy: CitationRailCopy;
  startAt?: number;
  /**
   * Gives each entry an id — `ref-01` — so citation markers in the text can
   * link to it. Only where the page actually cites by number.
   */
  anchorPrefix?: string;
  /**
   * The other end of each source (Research colour completion): the compounds
   * whose profiles cite it, keyed by reference id, each with its area marks.
   * Source → citing compound → area, all real; colour is membership only.
   */
  citedBy?: {
    label: string;
    byReference: Readonly<
      Record<string, readonly { name: string; href: string; areas: readonly DiscoveryAreaId[] }[]>
    >;
  };
  /** Closer set, for a plate that holds a few sources beside what cites them. */
  dense?: boolean;
}) {
  if (references.length === 0) return null;

  return (
    <ol
      className={styles.rail}
      aria-label={copy.label}
      start={startAt}
      data-dense={dense ? "" : undefined}
    >
      {references.map((ref, i) => {
        const href = referenceHref(ref);
        const authors =
          ref.authors.length > 3
            ? `${ref.authors.slice(0, 3).join(", ")} ${copy.etAl}`
            : ref.authors.join(", ");
        return (
          <li
            key={ref.id}
            className={styles.entry}
            data-ref={startAt + i}
            id={anchorPrefix ? `${anchorPrefix}${String(startAt + i).padStart(2, "0")}` : undefined}
          >
            <Mono size="2xs" className={styles.index} aria-hidden="true" data-ref-index="">
              [{String(startAt + i).padStart(2, "0")}]
            </Mono>
            <div className={styles.body} data-ref-body="">
              <Mono size="2xs" className={styles.meta}>
                {copy.sourceTypes[ref.sourceType]}
                {ref.year ? ` · ${ref.year}` : ""}
                {ref.publication ? ` · ${ref.publication}` : ""}
              </Mono>
              <p className={styles.title}>{ref.title}</p>
              <p className={styles.authors}>{authors}</p>
              <div className={styles.ids}>
                {ref.doi ? (
                  <Mono size="2xs" className={styles.id}>
                    {copy.doi} {ref.doi}
                  </Mono>
                ) : null}
                {ref.pmid ? (
                  <Mono size="2xs" className={styles.id}>
                    {copy.pmid} {ref.pmid}
                  </Mono>
                ) : null}
                {href ? (
                  <a
                    className={styles.open}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${copy.open} — ${ref.title} (${copy.external})`}
                  >
                    {copy.open} ↗
                  </a>
                ) : null}
              </div>
              {citedBy && (citedBy.byReference[ref.id]?.length ?? 0) > 0 ? (
                <p className={styles.citedBy} data-cited-by="">
                  <Mono size="2xs" className={styles.citedByLabel}>
                    {citedBy.label}
                  </Mono>
                  {citedBy.byReference[ref.id]!.map((compound) => (
                    <Link
                      key={compound.href}
                      href={compound.href}
                      className={styles.citer}
                      data-area={compound.areas[0]}
                    >
                      <AreaMarks areas={compound.areas} /> {compound.name}
                    </Link>
                  ))}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
