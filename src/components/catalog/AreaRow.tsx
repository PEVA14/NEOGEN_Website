"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { Container } from "@/components/primitives";
import { AreaCap, AreaIcon } from "@/components/ui";
import { prefersReducedMotion } from "@/lib/reducedMotion";

import { goToResults, useAreaChoice } from "./areaChoice";
import styles from "./AreaRow.module.css";

import type { StoreArea } from "./Storefront";

/** From here on a tile is its symbol and its name. */
const COMPACT_AT = 0.6;

/**
 * THE EIGHT AREAS, ONE SET OF TILES FOR THE WHOLE PAGE.
 *
 * They open as doors: number, symbol, name, count, capped vial. When the page
 * scrolls they stay where they are, under the header, and close down to their
 * symbol and their name. The reader's own scroll drives it: the foot of the
 * tiles keeps to the top of the results, pixel for pixel, so nothing is
 * covered, nothing jumps, and scrolling back opens them again.
 *
 * How: a sticky box as tall as the CLOSED tiles, from which the open ones
 * overflow, and a spacer that holds the difference in the page. How much of
 * the spacer has gone by is `--p`, 0 open to 1 closed; the stylesheet does the
 * rest. Without JavaScript they are the open shelf, not sticky.
 *
 * A tile narrows the results and goes to them; its arrow, while open, goes to
 * the area's own page.
 */
export function AreaRow({
  areas,
  copy,
  resultsId,
}: {
  areas: readonly StoreArea[];
  copy: {
    /** Names the group. */
    title: string;
    /** "{n} compuestos". */
    count: string;
    /** "Abrir la página de {area}". */
    open: string;
    clear: string;
  };
  resultsId: string;
}) {
  const { chosen, toggle, clear, active, searching } = useAreaChoice();
  const dock = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = dock.current;
    const room = spacer.current;
    if (!box || !room) return;
    const still = prefersReducedMotion();
    let frame = 0;
    let last = -1;
    const update = () => {
      frame = 0;
      const range = room.offsetHeight;
      const rest = parseFloat(getComputedStyle(box).top) + box.offsetHeight;
      const gone = rest - room.getBoundingClientRect().top;
      let p = range > 0 ? Math.min(1, Math.max(0, gone / range)) : 1;
      if (still) p = p > 0.02 ? 1 : 0;
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      box.style.setProperty("--p", p.toFixed(4));
      box.toggleAttribute("data-compact", p > COMPACT_AT);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    box.setAttribute("data-live", "");
    update();
    window.addEventListener("scroll", queue, { passive: true });
    const resize = new ResizeObserver(queue);
    resize.observe(room);
    resize.observe(document.documentElement);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      resize.disconnect();
    };
  }, [searching]);

  return (
    <>
      <div ref={dock} className={styles.dock} data-searching={searching || undefined}>
        <Container width="full">
          <nav className={styles.box} aria-label={copy.title}>
            <ul className={styles.list} data-area-row="">
              {areas.map((area, i) => {
                const on = chosen.includes(area.id);
                return (
                  <li key={area.id} className={styles.item} data-area={area.id}>
                    <div className={styles.tile} data-symbol-host="" data-on={on || undefined}>
                      <button
                        type="button"
                        className={styles.button}
                        aria-pressed={on}
                        onClick={() => {
                          toggle(area.id);
                          goToResults(resultsId);
                        }}
                      >
                        <AreaIcon id={area.id} className={styles.icon} />
                        <span className={styles.index}>{String(i + 1).padStart(2, "0")}</span>
                        <span className={styles.name}>{area.label}</span>
                        <span className={styles.count}>
                          {String(area.count).padStart(2, "0")}
                          <span className={styles.unit}>{copy.count.replace("{n}", "")}</span>
                        </span>
                      </button>
                      <span className={styles.foot} aria-hidden="true">
                        <AreaCap className={styles.cap} />
                      </span>
                      <Link
                        prefetch={false}
                        href={area.href}
                        className={styles.open}
                        aria-label={copy.open.replace("{area}", area.label)}
                      >
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
            {active > 0 ? (
              <button type="button" className={styles.clear} onClick={clear}>
                {copy.clear} <span aria-hidden="true">×</span>
              </button>
            ) : null}
          </nav>
        </Container>
      </div>
      <div
        ref={spacer}
        className={styles.spacer}
        style={{ display: searching ? "none" : undefined }}
      />
    </>
  );
}
