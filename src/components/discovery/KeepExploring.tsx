import Link from "next/link";

import { AreaSignet } from "@/components/ui/AreaSignet";

import styles from "./KeepExploring.module.css";

import type { DiscoveryAreaId } from "@/data/discovery";

export interface RelatedAreaEntry {
  id: DiscoveryAreaId;
  href: string;
  name: string;
  /** "2 en común". */
  shared: string;
  /** The shared compounds themselves, linked. */
  compounds: readonly { slug: string; name: string; href: string }[];
}

/**
 * RELATED AREAS — a fact of the approved assignments, never "you may also
 * like": two areas are related because named compounds are filed under both,
 * and the plate names them. Ranked by how many (`relatedAreas`).
 */
export function RelatedAreas({
  title,
  entries,
}: {
  title: string;
  entries: readonly RelatedAreaEntry[];
}) {
  return (
    <div id="area-related" className={styles.related}>
      <h3 className={styles.subtitle}>{title}</h3>
      <ul className={styles.areas} data-count={entries.length}>
        {entries.map((entry) => (
          <li key={entry.id} className={styles.area} data-area={entry.id}>
            <Link href={entry.href} className={styles.areaLink} data-symbol-host="">
              <AreaSignet id={entry.id} size="md" tone="plate" className={styles.signet} />
              <span className={styles.areaText}>
                <span className={styles.areaName}>{entry.name}</span>
                <span className={styles.shared}>{entry.shared}</span>
              </span>
              <span className={styles.go} aria-hidden="true">
                →
              </span>
            </Link>
            <ul className={styles.compounds}>
              {entry.compounds.map((compound) => (
                <li key={compound.slug}>
                  <Link href={compound.href} className={styles.compound}>
                    {compound.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface ContinueDestination {
  key: string;
  /** "Siguiente área". */
  kind: string;
  /** "Recuperación". */
  name: string;
  /** "15 compuestos". */
  meta: string;
  href: string;
  /** An area destination wears its own symbol and colour. */
  areaId?: DiscoveryAreaId;
}

/**
 * WHERE TO GO NEXT. Which doors exist is decided by `continuePlan` and the
 * page: the next area not already related, the materials, the whole catalogue
 * and Research.
 */
export function ContinueDoors({ destinations }: { destinations: readonly ContinueDestination[] }) {
  return (
    <ul className={styles.doors}>
      {destinations.map((destination) => (
        <li key={destination.key} data-area={destination.areaId}>
          <Link href={destination.href} className={styles.door} data-symbol-host="">
            <span className={styles.kind}>{destination.kind}</span>
            <span className={styles.doorName}>{destination.name}</span>
            <span className={styles.meta}>{destination.meta}</span>
            <span className={styles.go} aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
