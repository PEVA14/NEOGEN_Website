import Link from "next/link";

import { CitationRail, type CitationRailCopy } from "@/components/research/CitationRail";

import { Plate, Plates } from "./AreaPlates";
import styles from "./AreaSources.module.css";

import type { PublicAreaOverview } from "@/content/areas";
import type { Reference } from "@/content/references";

/**
 * THE AREA'S SOURCED SECTIONS — context and research.
 *
 * Both render only from records that passed the Phase 11 content rules, and
 * both are omitted by the page when those records do not exist. Neither has an
 * empty state: an area with no approved context shows no context heading, and
 * an area whose compounds cite nothing shows no research heading. There is no
 * "0 references", no "research coming soon".
 */

export interface AreaContextCopy {
  themes: string;
  pathways: string;
  references: string;
}

/**
 * AREA CONTEXT — sourced statements beside the citations they rest on, as the
 * product page's scientific summary sets them: one plate for what is said,
 * ending in the numbers of its references, and one for the sources.
 */
export function AreaContext({
  overview,
  copy,
  citations,
}: {
  overview: PublicAreaOverview;
  copy: AreaContextCopy;
  citations: CitationRailCopy;
}) {
  const references = uniqueReferences([
    ...overview.themes.flatMap((s) => s.references),
    ...overview.pathways.flatMap((s) => s.references),
    ...overview.keyReferences,
  ]);
  const number = (id: string) =>
    String(references.findIndex((r) => r.id === id) + 1).padStart(2, "0");
  const groups = [
    { heading: copy.themes, statements: overview.themes },
    { heading: copy.pathways, statements: overview.pathways },
  ].filter((group) => group.statements.length > 0);

  return (
    <Plates>
      <Plate>
        {overview.summary ? <p className={styles.summary}>{overview.summary}</p> : null}
        {groups.map(({ heading, statements }) => (
          <div key={heading} className={styles.group}>
            <h3 className={styles.heading}>{heading}</h3>
            {statements.map((statement) => (
              <p key={statement.id} className={styles.statement}>
                {statement.text}{" "}
                <span className={styles.cite}>
                  [{statement.references.map((r) => number(r.id)).join(", ")}]
                </span>
              </p>
            ))}
          </div>
        ))}
      </Plate>
      <Plate label={copy.references}>
        <CitationRail references={references} copy={citations} dense />
      </Plate>
    </Plates>
  );
}

export interface AreaResearchCopy {
  references: string;
  citingCompounds: string;
  /** "Ver las {n} referencias restantes". */
  more: string;
}

/** Shown open; the rest wait behind one line. */
const OPEN = 3;

/**
 * RESEARCH CONNECTION — the area's compounds whose own public overviews cite
 * these references, and the references themselves. A compound appears here only
 * if its overview cites one of them; being filed in the area is not enough.
 *
 * An area can cite more than thirty sources, which used to be five screens of
 * list. The first three stand open and the rest are one native disclosure away,
 * in the page's HTML and numbered in one sequence.
 */
export function AreaResearch({
  references,
  compounds,
  copy,
  citations,
}: {
  references: readonly Reference[];
  compounds: readonly { slug: string; name: string; href: string }[];
  copy: AreaResearchCopy;
  citations: CitationRailCopy;
}) {
  /* Never fold a single source: its line would take the place of the source. */
  const open = references.length > OPEN + 1 ? OPEN : references.length;
  const rest = references.slice(open);
  const rail = (
    <Plate label={copy.references}>
      <div>
        <CitationRail references={references.slice(0, open)} copy={citations} dense />
        {rest.length > 0 ? (
          <details className={styles.more}>
            <summary>
              {copy.more.replace("{n}", String(rest.length))}
              <span className={styles.caret} aria-hidden="true" />
            </summary>
            <CitationRail references={rest} copy={citations} startAt={open + 1} dense />
          </details>
        ) : null}
      </div>
    </Plate>
  );
  if (compounds.length === 0) return rail;

  return (
    <Plates>
      <Plate label={copy.citingCompounds}>
        <ul className={styles.compounds}>
          {compounds.map((compound) => (
            <li key={compound.slug}>
              <Link href={compound.href} className={styles.compound}>
                {compound.name} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Plate>
      {rail}
    </Plates>
  );
}

function uniqueReferences(list: readonly Reference[]): Reference[] {
  const seen = new Set<string>();
  return list.filter((ref) => {
    if (seen.has(ref.id)) return false;
    seen.add(ref.id);
    return true;
  });
}
