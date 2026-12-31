import { getImageProps } from "next/image";
import Link from "next/link";

import { Wordmark } from "@/components/brand/Wordmark";
import { AreaIcon } from "@/components/ui";

import { fill } from "./fill";
import styles from "./Quarry.module.css";
import RECTS from "./quarry.json";

import type { CSSProperties } from "react";
import type { GatewayCopy, GatewayData } from "@/components/home/HomeGateway";

const VERSION = "v1";
const LAMPS = ["products", "research", "search", "areas", "worlds"] as const;
const STONE = { reta: "reta", glow: "glow", "ghk-cu": "ghk" } as const;

type Name = keyof (typeof RECTS)["wide"];

/** Where a block's face is, in per cent of the picture: read from the set, not typed. */
const face = (name: Name) => {
  const [x, y, w, h] = RECTS.wide[name];
  const [tx, ty, tw, th] = RECTS.tall[name];
  return {
    "--x": x,
    "--y": y,
    "--w": w,
    "--h": h,
    "--tx": tx,
    "--ty": ty,
    "--tw": tw,
    "--th": th,
  } as CSSProperties;
};

/**
 * EXPLORA, DIRECTION B — "Cantera": the blocks are blocks.
 *
 * Travertine, basalt, plaster, eight cubes of pigment, blue steel, amber and
 * copper, built as one set and photographed square on, so each face is an exact
 * rectangle of the page and its words are set on the stone itself.
 *
 * Point at a block and the day ends: the sun goes and one lamp finds it. Those
 * are five more photographs of the same set, loaded once the section is near.
 */
export function Quarry({ copy, data }: { copy: GatewayCopy; data: GatewayData }) {
  const { counts, links } = data;
  const common = { alt: "", loading: "lazy" as const };
  const wide = getImageProps({
    ...common,
    src: `/images/explora/quarry-${VERSION}.webp`,
    width: 2600,
    height: 1369,
    sizes: "100vw",
  }).props;
  const tall = getImageProps({
    ...common,
    src: `/images/explora/quarry-tall-${VERSION}.webp`,
    width: 1400,
    height: 2870,
    sizes: "100vw",
  }).props;

  return (
    <section className={styles.section} aria-labelledby="gateway-title">
      <div className={styles.stage}>
        <picture>
          <source media="(min-width: 64rem)" srcSet={wide.srcSet} sizes={wide.sizes} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- art direction through getImageProps, which carries the alt */}
          <img {...tall} className={styles.day} />
        </picture>
        {LAMPS.map((name) => (
          <picture key={name} className={styles.lamp} data-lamp={name}>
            <source
              media="(min-width: 80rem) and (hover: hover)"
              srcSet={
                getImageProps({
                  ...common,
                  src: `/images/explora/quarry-${name}-${VERSION}.webp`,
                  width: 2200,
                  height: 1159,
                  sizes: "100vw",
                }).props.srcSet
              }
              sizes="100vw"
            />
            {/* Nothing to load where nothing hovers. */}
            <img
              src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
              alt=""
              loading="lazy"
            />
          </picture>
        ))}

        <header className={styles.head}>
          <h2 id="gateway-title" className={styles.title}>
            {copy.label} <Wordmark label="NEOGEN" />
          </h2>
          <p>{copy.lede}</p>
        </header>

        <article className={styles.face} data-block="products" style={face("products")}>
          <h3>
            <Link href={links.catalog} className={styles.cover}>
              {copy.products.name}
            </Link>
          </h3>
          <p className={styles.body}>{copy.products.body}</p>
          <p className={styles.foot}>
            {data.lowestPrice ? (
              <b>
                {copy.products.from} {data.lowestPrice}
              </b>
            ) : null}
            <span>
              {fill(copy.products.facts, {
                products: counts.products,
                presentations: counts.presentations,
              })}
            </span>
          </p>
        </article>

        <article className={styles.face} data-block="research" style={face("research")}>
          <h3>
            <Link href={links.research} className={styles.cover}>
              {copy.research.name}
            </Link>
          </h3>
          <ol className={styles.refs}>
            {data.recentReferences.slice(0, 2).map((ref) => (
              <li key={ref.title}>{ref.title}</li>
            ))}
          </ol>
          <p className={styles.foot}>
            <span>
              {counts.profiles} {copy.research.profiles.toLowerCase()}
            </span>
            <span>
              {counts.references} {copy.research.references.toLowerCase()}
            </span>
          </p>
        </article>

        <div className={styles.face} data-block="search" style={face("search")}>
          <h3>{copy.search.name}</h3>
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
        </div>

        <nav className={styles.areas} data-block="areas" aria-label={copy.areas.name}>
          <ul>
            {data.areas.map((area, k) => (
              <li key={area.id}>
                <Link
                  prefetch={false}
                  href={area.href}
                  className={styles.face}
                  style={face(`area-${k}` as Name)}
                >
                  <AreaIcon id={area.id} />
                  <span>{area.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className={styles.worlds} data-block="worlds" aria-label={copy.worlds.name}>
          {data.worlds.map(({ world, label, href, price }) => (
            <li key={world}>
              <Link prefetch={false} href={href} className={styles.face} style={face(STONE[world])}>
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
    </section>
  );
}
