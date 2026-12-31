import Link from "next/link";

import type React from "react";

import { Container } from "@/components/primitives";
import { AreaCap, AreaIcon } from "@/components/ui";

import { RowScene, type RowMotion } from "./RowScene";
import { SearchAware, StoreSearch } from "./StoreSearch";
import styles from "./Storefront.module.css";

import type { DiscoveryAreaId } from "@/data/discovery";

/**
 * THE STOREFRONT — /productos as NEOGEN's primary store.
 *
 * The UI stays quiet; the products get loud. The page opens on the brand's
 * charcoal with the store's count and its one search field on the left and
 * the three signature products standing on their own world grounds on the
 * right — the only coloured grounds on the page. Then eight ways in by area,
 * each shown by a real product from it. Then the whole catalogue.
 *
 * Every figure is counted from the registry, every object is the product
 * object drawn from registry data, and every price is the catalogue's own.
 * There is no photography yet, so none is shown.
 */

export interface StoreArea {
  id: DiscoveryAreaId;
  href: string;
  label: string;
  count: number;
}

export interface StoreCopy {
  eyebrow: string;
  title: string;
  stats: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchSubmit: string;
  browseAll: string;
  /** What the opening photograph shows. */
  rowAlt: string;
}

/**
 * THE CATALOGUE OPENS IN THE DARK: the row of vials running back out of the
 * light, the page's name and its one search field. No second heading, no list
 * of benefits (the strip above the header says them), and the three signature
 * products are where they are sold, in the grid.
 */
export function StoreMasthead({
  copy,
  resultsId,
  notice,
  motion,
}: {
  copy: StoreCopy;
  resultsId: string;
  motion?: RowMotion;
  /** The condition of use, on the store front itself. */
  notice?: React.ReactNode;
}) {
  return (
    <section className={styles.masthead} data-surface="dark" aria-labelledby="catalog-title">
      {/* While a search is typed the scene steps back so its results start
          right under the field (`SearchAware`). */}
      <SearchAware className={styles.mastheadStage}>
        <RowScene alt={copy.rowAlt} motion={motion} />
        <Container width="full" className={styles.mastheadCopy}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h1 id="catalog-title" className={styles.title}>
              {copy.title}
            </h1>
            <p className={styles.stats}>{copy.stats}</p>
            <StoreSearch
              label={copy.searchLabel}
              placeholder={copy.searchPlaceholder}
              submit={copy.searchSubmit}
              resultsId={resultsId}
            />
            <a href={`#${resultsId}`} className={styles.browseAll}>
              {copy.browseAll} <span aria-hidden="true">↓</span>
            </a>
          </div>
          {notice ? <div className={styles.notice}>{notice}</div> : null}
        </Container>
      </SearchAware>
    </section>
  );
}

/**
 * EIGHT WAYS IN. Compact doors (owner direction, 2026-09-19): each area is
 * its number, name and count over its own tint, and the top of a NEOGEN vial
 * rising from the tile's foot with its cap in the area's colour — a shelf of
 * these, without showing any one product. No price: the tile opens the area,
 * and the area's own page carries the prices. One row on a wide screen, four
 * across on a tablet, two across on a phone.
 */
export function AreaShelf({
  areas,
  copy,
  allHref = "#catalogo",
  id,
  filter,
}: {
  areas: readonly StoreArea[];
  copy: { index: string; label: string; title: string; count: string; all: string };
  /** Where "see all" goes. The storefront scrolls to its own collection; the
      homepage opens the catalogue. */
  allHref?: string;
  /** Anchor for the section, so another part of the page can point at it. */
  id?: string;
  /** The catalogue: the heading only. Its tiles outlive this section, because
      they stay with the results (`AreaRow`). */
  filter?: boolean;
}) {
  if (areas.length === 0) return null;
  return (
    <section
      className={styles.areas}
      data-filter={filter ? "" : undefined}
      aria-labelledby="store-areas-title"
      id={id}
    >
      {/*
       * THE HANDOFF. The area heading stays on the masthead's charcoal and the
       * tiles rise out of it onto the paper: the dark store front hands the
       * visitor to the shelves instead of stopping at a hard edge.
       */}
      <div className={styles.areasBand} data-surface="dark">
        <Container width="full">
          <StoreSectionHead
            index={copy.index}
            label={copy.label}
            title={copy.title}
            id="store-areas-title"
            action={{ href: allHref, label: copy.all }}
          />
        </Container>
      </div>
      {filter ? null : (
        <Container width="full">
          <ul className={styles.areaList}>
            {areas.map((area, i) => (
              <li key={area.id} className={styles.areaItem} data-area={area.id}>
                <Link prefetch={false} href={area.href} className={styles.area} data-symbol-host="">
                  <span className={styles.areaHead}>
                    <AreaIcon id={area.id} className={styles.areaIcon} />
                    <span className={styles.areaIndex}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={styles.areaName}>{area.label}</span>
                    <span className={styles.areaCount}>
                      {copy.count.replace("{n}", String(area.count).padStart(2, "0"))}
                    </span>
                  </span>
                  <span className={styles.areaFoot} aria-hidden="true">
                    <AreaCap className={styles.areaCap} />
                    <span className={styles.arrow}>→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      )}
    </section>
  );
}

/** The storefront's section head: rule, index, condensed title, one action. */
export function StoreSectionHead({
  index,
  label,
  title,
  id,
  action,
}: {
  index: string;
  label: string;
  title: string;
  id: string;
  action?: { href: string; label: string };
}) {
  return (
    <header className={styles.sectionHead}>
      <p className={styles.sectionIndex}>
        {index} <span>/ {label}</span>
      </p>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      {action ? (
        <a href={action.href} className={styles.sectionAction}>
          {action.label} <span aria-hidden="true">{action.href.startsWith("#") ? "↓" : "→"}</span>
        </a>
      ) : null}
    </header>
  );
}

/** The areas and the results they filter: the tiles stay for as long as it lasts. */
export function StoreAisle({ children }: { children: React.ReactNode }) {
  return <div className={styles.aisle}>{children}</div>;
}

/** The collection: the whole catalogue, under its own head. */
export function StoreCollection({
  head,
  resultsId,
  after,
  children,
}: {
  head: { title: string };
  resultsId: string;
  /** The conditions of the sale, at the end of the shelf. */
  after?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.collection} aria-labelledby="store-collection-title">
      <Container width="full">
        {/* Its heading is for the outline: on screen the areas lead straight in. */}
        <h2 id="store-collection-title" className={styles.srOnly}>
          {head.title}
        </h2>
        <div id={resultsId} className={styles.collectionBody}>
          {children}
        </div>
        {after ? <div className={styles.conditions}>{after}</div> : null}
      </Container>
    </section>
  );
}
