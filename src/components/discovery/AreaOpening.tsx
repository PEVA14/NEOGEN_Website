import Image from "next/image";
import Link from "next/link";

import { MarkField } from "@/components/brand/MarkField";
import { Container } from "@/components/primitives";
import { TextLink } from "@/components/ui";
import { AreaSignet } from "@/components/ui/AreaSignet";

import styles from "./AreaOpening.module.css";
import { AreaTabs, type AreaTab } from "./AreaTabs";

import type { DiscoveryAreaId } from "@/data/discovery";

export interface StandingVial {
  slug: string;
  name: string;
  href: string;
  /** The first presentation's vial, cut out (`frontFile`). */
  image: string;
}

/**
 * AN AREA'S OPENING — the homepage's "Explora por área" panel, opened out into
 * a page: the same tabs, the same wash, the same plate with the area's symbol,
 * and the area's own vials standing on it.
 *
 * The vials are real products of the area, each a link to its page: flagships
 * first, then catalogue order (`entryOrder`), which is an order and never a
 * recommendation. Each wears the label of its first presentation, as its card
 * does. Their shadows are the ledge's photographs (`commerce/Ledge`),
 * multiplied onto the wash: nothing between them and the ground may isolate
 * them, or the shadow's paper shows as a white box.
 *
 * Every figure is the registry's: how many compounds are filed here, and the
 * lowest price among them.
 */
export function AreaOpening({
  areaId,
  tabsLabel,
  tabs,
  name,
  framing,
  body,
  count,
  from,
  all,
  vials,
  titleId,
}: {
  areaId: DiscoveryAreaId;
  tabsLabel: string;
  tabs: readonly AreaTab[];
  /** "Metabolismo". */
  name: string;
  /** "Investigación metabólica". */
  framing: string;
  body: string;
  /** "16 compuestos". */
  count: string;
  from: { label: string; price: string } | null;
  all: { label: string; href: string };
  vials: readonly StandingVial[];
  titleId: string;
}) {
  return (
    <header className={styles.opening} data-area={areaId}>
      <MarkField name="area" arms={[0, 3]} className={styles.field} />
      <Container width="full">
        <AreaTabs label={tabsLabel} tabs={tabs} current={areaId} />
        <div className={styles.stage}>
          <div className={styles.copy}>
            <AreaSignet id={areaId} size="lg" tone="plate" className={styles.signet} />
            <div className={styles.names}>
              <h1 id={titleId} className={styles.title}>
                {name}
              </h1>
              <p className={styles.framing}>{framing}</p>
            </div>
            <p className={styles.body}>{body}</p>
            <p className={styles.facts}>
              <span>{count}</span>
              {from ? (
                <span>
                  {from.label} <strong>{from.price}</strong>
                </span>
              ) : null}
            </p>
            <div className={styles.all}>
              <TextLink href={all.href}>{all.label}</TextLink>
            </div>
          </div>
          <ul className={styles.bench} data-count={vials.length}>
            {vials.map((vial) => (
              <li key={vial.slug} className={styles.place} data-tint={vial.slug}>
                <span className={styles.shadow} aria-hidden="true" />
                <Link href={vial.href} className={styles.vial}>
                  <Image
                    src={vial.image}
                    alt=""
                    width={548}
                    height={1347}
                    sizes="(min-width: 64rem) 9rem, 6rem"
                    loading="eager"
                    className={styles.picture}
                  />
                  <span className={styles.name}>{vial.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </header>
  );
}
