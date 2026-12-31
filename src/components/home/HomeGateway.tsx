import Image from "next/image";
import Link from "next/link";

import { Wordmark } from "@/components/brand/Wordmark";
import { AreaIcon } from "@/components/ui";

import styles from "./HomeGateway.module.css";

import type { WorldId } from "@/config/worlds";
import type { DiscoveryAreaId } from "@/data/discovery";

export interface GatewayCopy {
  index: string;
  label: string;
  title: string;
  lede: string;
  aside: string;
  products: { name: string; body: string; facts: string; from: string };
  research: {
    name: string;
    body: string;
    profiles: string;
    references: string;
    areas: string;
    latest: string;
  };
  areas: { name: string; body: string; all: string; count: string };
  search: {
    name: string;
    label: string;
    placeholder: string;
    submit: string;
    try: string;
    byStrength: string;
    index: string;
  };
  worlds: { name: string; body: string };
  quality: { name: string; body: string };
}

export interface GatewayData {
  counts: {
    products: number;
    presentations: number;
    areas: number;
    profiles: number;
    references: number;
  };
  lowestPrice: string | null;
  areas: readonly { id: DiscoveryAreaId; label: string; count: number; href: string }[];
  worlds: readonly {
    world: WorldId;
    label: string;
    name: string;
    href: string;
    price: string | null;
  }[];
  /** Real searches to try: each area's entry compound, straight to its results. */
  suggestions: readonly { label: string; href: string }[];
  /** The catalogue's most common strengths, as searches ("10 mg"). */
  strengths: readonly { label: string; href: string }[];
  recentReferences: readonly { title: string; publication: string | null; year: number | null }[];
  links: {
    catalog: string;
    /** In-page anchor of the area shelf. */
    areas: string;
    research: string;
    explorer: string | null;
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

/** The hero's own tilted vials, cut out: a decorative still per world. */
const STILLS: Record<WorldId, { src: string; width: number; height: number }> = {
  reta: { src: "/images/home/reta-compact-reta-v12.webp", width: 553, height: 572 },
  glow: { src: "/images/home/glow-full-glow-v9.webp", width: 492, height: 830 },
  "ghk-cu": { src: "/images/home/ghk-cu-full-ghk-cu-v10.webp", width: 373, height: 627 },
};

/**
 * EXPLORA NEOGEN — five blocks, one screen.
 *
 * The section's first idea, doors sized by what they hold, set as a mosaic
 * that fills the window edge to edge. Each block is one picture before it is
 * any text: the catalogue in late sun; the research under a lamp; the areas as
 * eight pigments; the search written on a vial's own blank label; the three
 * flagships, each cropped close in its own light.
 *
 * The photographs are `scripts/photo/scenes/blocks.py`. PROVISIONAL: their
 * labels are not verified against the physical products.
 */
export function HomeGateway({ copy, data }: { copy: GatewayCopy; data: GatewayData }) {
  const { counts, links } = data;
  return (
    <section className={styles.gateway} aria-labelledby="gateway-title">
      <header className={styles.head}>
        <h2 id="gateway-title" className={styles.title}>
          {copy.label} <Wordmark label="NEOGEN" />
        </h2>
        <p>{copy.lede}</p>
      </header>

      <div className={styles.mosaic}>
        {/* 1 — The catalogue. */}
        <article className={styles.block} data-block="products">
          <Image
            src="/images/home/explora-products-v1.webp"
            alt=""
            fill
            sizes="(min-width: 72rem) 60vw, 100vw"
            className={styles.photo}
          />
          <div className={styles.text}>
            <h3>
              <Link href={links.catalog} className={styles.cover}>
                {copy.products.name}
              </Link>
            </h3>
            <p>{copy.products.body}</p>
            <p className={styles.foot}>
              {data.lowestPrice ? (
                <span className={styles.price}>
                  <small>{copy.products.from}</small> {data.lowestPrice}
                </span>
              ) : null}
              <span className={styles.small}>
                {fill(copy.products.facts, {
                  products: counts.products,
                  presentations: counts.presentations,
                })}
              </span>
            </p>
          </div>
          <Arrow />
        </article>

        {/* 2 — The research. */}
        <article className={styles.block} data-block="research">
          <Image
            src="/images/home/explora-research-v1.webp"
            alt=""
            fill
            sizes="(min-width: 72rem) 45vw, 100vw"
            className={styles.photo}
          />
          <div className={styles.text}>
            <h3>
              <Link href={links.research} className={styles.cover}>
                {copy.research.name}
              </Link>
            </h3>
            <dl className={styles.figures}>
              {(
                [
                  [counts.profiles, copy.research.profiles],
                  [counts.references, copy.research.references],
                ] as const
              ).map(([value, label]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{pad(value)}</dd>
                </div>
              ))}
            </dl>
            {data.recentReferences.length > 0 ? (
              <div className={styles.latest}>
                <p className={styles.small}>{copy.research.latest}</p>
                <ol>
                  {data.recentReferences.map((ref) => (
                    <li key={ref.title}>{ref.title}</li>
                  ))}
                </ol>
              </div>
            ) : null}
            {links.explorer ? (
              <Link href={links.explorer} className={styles.aside}>
                {copy.quality.name}
              </Link>
            ) : null}
          </div>
          <Arrow />
        </article>

        {/* 3 — The areas: eight pigments. */}
        <nav className={styles.block} data-block="areas" aria-labelledby="gateway-areas">
          <div className={styles.bar}>
            <h3 id="gateway-areas">{copy.areas.name}</h3>
            <Link href={links.areas} className={styles.aside}>
              {copy.areas.all} <span aria-hidden="true">↓</span>
            </Link>
          </div>
          <ul className={styles.pigments}>
            {data.areas.map((area) => (
              <li key={area.id} data-area={area.id} data-symbol-host="">
                <Link prefetch={false} href={area.href}>
                  <AreaIcon id={area.id} className={styles.symbol} />
                  <span>{area.label}</span>
                  <small>
                    <span aria-hidden="true">{area.count}</span>
                    <span className={styles.srOnly}>
                      {fill(copy.areas.count, { n: area.count })}
                    </span>
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 4 — The search, on the label itself. A plain GET form into the
            catalogue: it works before hydration and without JavaScript. */}
        <div className={styles.block} data-block="search">
          <Image
            src="/images/home/explora-label-v1.webp"
            alt=""
            fill
            sizes="(min-width: 72rem) 34vw, (min-width: 48rem) 50vw, 100vw"
            className={styles.photo}
          />
          <div className={styles.label}>
            <h3 className={styles.srOnly}>{copy.search.name}</h3>
            <search>
              <form action={links.catalog} method="get" className={styles.form}>
                <input
                  id="gateway-search"
                  name="q"
                  type="search"
                  autoComplete="off"
                  aria-label={copy.search.label}
                  placeholder={copy.search.label}
                />
                <button type="submit" aria-label={copy.search.submit}>
                  <span aria-hidden="true">→</span>
                </button>
              </form>
            </search>
            {(
              [
                [copy.search.try, data.suggestions.slice(0, 3)],
                [copy.search.byStrength, data.strengths],
              ] as const
            ).map(([label, items]) =>
              items.length > 0 ? (
                <p key={label} className={styles.tries}>
                  <span className={styles.srOnly}>{label}: </span>
                  {items.map((item) => (
                    <Link key={item.href} prefetch={false} href={item.href}>
                      {item.label}
                    </Link>
                  ))}
                </p>
              ) : null,
            )}
          </div>
        </div>

        {/* 5 — The flagships, each close up in its own light. */}
        <div className={styles.block} data-block="worlds">
          <h3 className={styles.over}>{copy.worlds.name}</h3>
          <ul className={styles.worlds}>
            {data.worlds.map(({ world, label, href, price }) => (
              <li key={world} data-w={world} data-world-tint={world}>
                <Link prefetch={false} href={href}>
                  <Image {...STILLS[world]} alt="" sizes="20rem" />
                  <b>{label}</b>
                  {price ? (
                    <span>
                      {copy.products.from} {price}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const Arrow = () => (
  <span className={styles.arrow} aria-hidden="true">
    →
  </span>
);
