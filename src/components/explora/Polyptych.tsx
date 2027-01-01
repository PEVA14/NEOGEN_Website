import Link from "next/link";

import { Wordmark } from "@/components/brand/Wordmark";
import { AreaIcon } from "@/components/ui";

import { Light } from "./Light";
import { PolyptychStage } from "./PolyptychStage";
import { fill } from "./fill";
import styles from "./Polyptych.module.css";

import type { GatewayCopy, GatewayData } from "@/components/home/HomeGateway";

/**
 * EXPLORA NEOGEN — "Políptico": one vial, five lights. The owner's choice for
 * every screen (2026-12-31).
 *
 * A single vial lies across the whole window. It was photographed seven times
 * by one fixed camera, each time in another light, so the picture can be cut
 * anywhere and the vial goes on: the cap on the page itself, with no wall behind
 * it (owner, 2026-12-31: "el mismo blanco de la página"), is the catalogue, the neck
 * in the dark is the research, the clean label is the search and the areas, the
 * foot of the glass is the three flagships, each in its own colour.
 *
 * Pointing at a panel moves the cuts, not the picture: its light spreads along
 * the glass and what it holds comes forward. `PolyptychStage` says which panel
 * is pointed at, and CSS moves the cuts; the keyboard opens the same panels.
 */
export function Polyptych({ copy, data }: { copy: GatewayCopy; data: GatewayData }) {
  const { counts, links } = data;
  return (
    <section className={styles.section} aria-labelledby="gateway-title">
      <header className={styles.head}>
        <h2 id="gateway-title" className={styles.title}>
          {copy.label} <Wordmark label="NEOGEN" />
        </h2>
        <p>{copy.lede}</p>
      </header>

      <PolyptychStage className={styles.stage}>
        <Light name="page" at="products" />
        <Light name="night" at="research" />
        <Light name="paper" at="search" />
        <Light name="clay" at="areas" />
        <Light name="reta" at="world-0" />
        <Light name="glow" at="world-1" />
        <Light name="ghk" at="world-2" />

        <article className={styles.pane} data-pane="products">
          <h3>
            <Link href={links.catalog} className={styles.cover}>
              {copy.products.name}
            </Link>
          </h3>
          <p className={styles.more}>{copy.products.body}</p>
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

        <article className={styles.pane} data-pane="research">
          <h3>
            <Link href={links.research} className={styles.cover}>
              {copy.research.name}
            </Link>
          </h3>
          <ol className={styles.more}>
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

        <div className={styles.pane} data-pane="search">
          <h3>{copy.search.name}</h3>
          <div className={styles.label}>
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
            <p>
              {[...data.suggestions.slice(0, 3), ...data.strengths].map((item) => (
                <Link key={item.href} prefetch={false} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </p>
          </div>
        </div>

        <nav className={styles.pane} data-pane="areas" aria-labelledby="gateway-areas">
          <h3 id="gateway-areas">{copy.areas.name}</h3>
          <ul className={styles.areas}>
            {data.areas.map((area) => (
              <li key={area.id} data-area={area.id}>
                <Link prefetch={false} href={area.href}>
                  <AreaIcon id={area.id} />
                  <span>{area.label}</span>
                  <small aria-label={fill(copy.areas.count, { n: area.count })}>{area.count}</small>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.pane} data-pane="worlds">
          <h3>{copy.worlds.name}</h3>
          <ul className={styles.worlds}>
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
        </div>
      </PolyptychStage>
    </section>
  );
}
