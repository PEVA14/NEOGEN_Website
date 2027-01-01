import Link from "next/link";

import { TextLink } from "@/components/ui";
import { AreaSignet } from "@/components/ui/AreaSignet";
import { ProductCard } from "@/components/ui/ProductCard";

import styles from "./MoreInArea.module.css";

import type { CatalogProduct } from "@/components/catalog/filters";
import type { CardDetailsCopy } from "@/components/ui/ProductCard";
import type { DiscoveryAreaId } from "@/data/discovery";
import type { Locale } from "@/i18n/config";

/**
 * KEEP LOOKING — the catalogue's own cards, and the door to the rest of the
 * area. One shelf of five: four products and the area's tile, or a flagship's
 * two siblings, each as wide as in the catalogue.
 *
 * The cards are the ones that follow this product in its area, A to Z, and
 * begin again at the top: an order, never a recommendation. Sharing an area
 * does not mean a similar effect, a combination or a substitute, and the line
 * under the title says so. Below the five-card width the shelf is swiped.
 */
export function MoreInArea({
  title,
  lede,
  products,
  areaLabels,
  tile,
  action,
  locale,
  from,
  details,
}: {
  title: string;
  lede: string;
  products: readonly CatalogProduct[];
  /** Each area's short name, for the cards' eyebrows. */
  areaLabels: Readonly<Record<string, string>>;
  /** The area itself: how many products it files, and its page. */
  tile: { id: DiscoveryAreaId; href: string; count: number; label: string } | null;
  action: { label: string; href: string };
  locale: Locale;
  /** "Desde". */
  from: string;
  details: CardDetailsCopy;
}) {
  return (
    <>
      <header className={styles.head}>
        <h2 id="related-title" className={styles.title}>
          {title}
        </h2>
        <p className={styles.lede}>{lede}</p>
        <div className={styles.action}>
          <TextLink href={action.href}>{action.label}</TextLink>
        </div>
      </header>
      <ul className={styles.shelf}>
        {products.map((product) => (
          <li
            key={product.id}
            className={styles.cell}
            data-feature={product.world && products.length < 4 ? "" : undefined}
          >
            <ProductCard
              variant="store"
              format={product.world ? "flagship" : "standard"}
              narrow={products.length >= 4}
              slug={product.slug}
              locale={locale}
              world={product.world}
              worldLabel={product.worldLabel}
              areaId={product.areaId as DiscoveryAreaId | null}
              areaLabel={product.areaId ? areaLabels[product.areaId] : undefined}
              eyebrow={product.categoryLabel}
              name={product.name}
              subtitle={product.subtitle}
              studiedFor={product.studiedFor}
              simpleEffects={product.simpleEffects}
              href={product.href}
              price={product.price}
              priceFrom={from}
              presentationRange={product.range}
              presentations={product.presentations}
              ctaLabel={product.ctaLabel}
              headingLevel={3}
              details={product.details}
              detailsCopy={details}
              faces={product.faces}
            />
          </li>
        ))}
        {tile ? (
          <li className={`${styles.cell} ${styles.door}`} data-area={tile.id}>
            <Link href={tile.href} className={styles.tile} data-symbol-host="">
              <AreaSignet id={tile.id} size="md" tone="line" className={styles.signet} />
              <span className={styles.figure}>{String(tile.count).padStart(2, "0")}</span>
              <span className={styles.label}>{tile.label}</span>
              <span className={styles.go} aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ) : null}
      </ul>
    </>
  );
}
