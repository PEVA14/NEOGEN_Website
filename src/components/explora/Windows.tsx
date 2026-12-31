import Image from "next/image";
import Link from "next/link";

import { glyphPath, WIDTHS, type Glyph } from "@/components/brand/letterforms";
import { Wordmark } from "@/components/brand/Wordmark";
import { AreaIcon } from "@/components/ui";

import { fill } from "./fill";
import styles from "./Windows.module.css";

import type { ReactNode } from "react";
import type { GatewayCopy, GatewayData } from "@/components/home/HomeGateway";

/** The sheet the letters are cut from: far larger than any tile, so its edge is never seen. */
const SHEET = "M-6000 -6000H7000V7000H-6000Z";

/**
 * EXPLORA, DIRECTION C — "Ventanas": NEO / GEN, cut out of paper.
 *
 * Six tiles, edge to edge, and one letter of the name die-cut from each. Behind
 * the paper is a photograph; through the letter you see a piece of it. Point at
 * a tile and its sheet lifts: the letter dissolves into the whole picture and
 * the tile says what it holds.
 */
export function Windows({
  copy,
  data,
  register,
}: {
  copy: GatewayCopy;
  data: GatewayData;
  register: { name: string; body: string };
}) {
  const { counts, links } = data;
  return (
    <section className={styles.section} aria-labelledby="gateway-title">
      <header className={styles.head}>
        <h2 id="gateway-title" className={styles.title}>
          {copy.label} <Wordmark label="NEOGEN" />
        </h2>
        <p>{copy.lede}</p>
      </header>
      <div className={styles.grid}>
        <Tile
          glyph="N"
          photo="shelf"
          name={copy.products.name}
          href={links.catalog}
          fact={data.lowestPrice ? `${copy.products.from} ${data.lowestPrice}` : null}
        >
          <p>{copy.products.body}</p>
        </Tile>
        <Tile
          glyph="E"
          photo="neck"
          dark
          name={copy.research.name}
          href={links.research}
          fact={`${counts.references} ${copy.research.references.toLowerCase()}`}
        >
          <ol>
            {data.recentReferences.slice(0, 2).map((ref) => (
              <li key={ref.title}>{ref.title}</li>
            ))}
          </ol>
        </Tile>
        <Tile
          glyph="O"
          photo="chart"
          name={copy.areas.name}
          href={links.areas}
          fact={String(counts.areas)}
        >
          <ul className={styles.areas}>
            {data.areas.map((area) => (
              <li key={area.id}>
                <Link prefetch={false} href={area.href}>
                  <AreaIcon id={area.id} /> {area.label}
                </Link>
              </li>
            ))}
          </ul>
        </Tile>
        <Tile glyph="G" photo="label" name={copy.search.name} href={links.catalog}>
          <search>
            <form action={links.catalog} method="get">
              <input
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
        </Tile>
        <Tile
          glyph="E"
          photo="three"
          dark
          name={copy.worlds.name}
          href="#insignia"
          fact={data.worlds.map((w) => w.label).join(", ")}
        >
          <ul className={styles.three}>
            {data.worlds.map(({ world, label, href, price }) => (
              <li key={world}>
                <Link prefetch={false} href={href}>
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
        </Tile>
        <Tile
          glyph="N"
          photo="field"
          dark
          name={register.name}
          href={`${links.catalog}?vista=registro`}
          fact={fill("{presentations}", { presentations: counts.presentations })}
        >
          <p>{register.body}</p>
        </Tile>
      </div>
    </section>
  );
}

function Tile({
  glyph,
  photo,
  name,
  href,
  fact,
  dark = false,
  children,
}: {
  glyph: Glyph;
  photo: string;
  name: string;
  href?: string;
  fact?: string | null;
  /** The photograph is dark: once the paper is gone, the words are ivory. */
  dark?: boolean;
  children: ReactNode;
}) {
  const w = WIDTHS[glyph];
  return (
    <article className={styles.tile} data-tile={photo} data-dark={dark || undefined}>
      <Image
        src={`/images/explora/window-${photo}-v1.webp`}
        alt=""
        fill
        sizes="(min-width: 64rem) 34vw, 50vw"
        className={styles.photo}
      />
      <svg className={styles.sheet} viewBox={`${w / 2 - 720} -150 1440 1370`} aria-hidden="true">
        <path fillRule="evenodd" d={`${SHEET}${glyphPath(glyph)}`} />
      </svg>
      <div className={styles.words}>
        <h3>
          {href ? (
            <Link href={href} className={styles.cover}>
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        {fact ? <span className={styles.fact}>{fact}</span> : null}
        <div className={styles.more}>{children}</div>
      </div>
    </article>
  );
}
