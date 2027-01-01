"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import { useSelectedPresentation } from "@/components/commerce/usePresentation";
import { CanvasErrorBoundary } from "@/components/experience/CanvasErrorBoundary";
import { REDUCED_MOTION_QUERY } from "@/lib/reducedMotion";

import type { Bench } from "./benches";

import styles from "./RibbonBench.module.css";

const RibbonOverlay = dynamic(() => import("./RibbonOverlay"), { ssr: false });

export interface RibbonStep {
  id: string;
  /** "10 mg" — as the label prints it. */
  strength: string;
  /** The same, split for the ladder's figure: "10" and "mg". */
  value: string;
  unit: string;
  /** Formatted, or null where the catalogue gives none. */
  price: string | null;
  /** What one purchase of it holds. */
  contents: string;
  /** A stated availability; null when stock is not being reported. */
  availability: string | null;
}

export interface RibbonCopy {
  /** "Presentaciones y precios de {name}" — the ladder's accessible name. */
  caption: string;
  contents: string;
  priceNote: string;
  noPrice: string;
}

/**
 * THE SPECIFICATIONS, UNROLLED (owner's sketches, 2026-09-30; back on the
 * product page on 2026-12-31: "antes teníamos un vial de donde salía la
 * etiqueta con la info").
 *
 * A vial stands against the bench's edge. Its label comes off it and is the
 * panel that holds the section: the product's name and the strength chosen,
 * every presentation with its price, and what each purchase contains. The
 * strengths are chosen here too — it is the buy box's own choice
 * (`useSelectedPresentation`), so the label, the picture above and the price
 * always state the same one.
 *
 * The page arrives with the label already laid out, in the HTML. Where motion
 * and WebGL 2 are available a canvas takes over before the bench is in view,
 * winds the band back round the vial and, the first time it is seen, unrolls
 * it: once, in under two seconds, never wound back.
 */
export function RibbonBench({
  bench: config,
  title,
  titleId,
  name,
  alias,
  steps,
  rows,
  notice,
  containerNote,
  copy,
}: {
  bench: Bench;
  /** The section's heading, standing beside the vial's shoulder. */
  title: string;
  titleId: string;
  name: string;
  /** The product's other designation, under its name. */
  alias: string | null;
  steps: readonly RibbonStep[];
  /** What is true of every presentation: classification, composition, container. */
  rows: readonly { key: string; value: string }[];
  notice: string;
  /** Said where the vial drawn is not the one some presentation comes in. */
  containerNote: string | null;
  copy: RibbonCopy;
}) {
  const { run, upright } = useRibbonAllowed();
  const bench = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hairline = useRef<HTMLSpanElement>(null);
  const stripe = useRef<HTMLParagraphElement>(null);
  const lockup = useRef<HTMLSpanElement>(null);
  const nameText = useRef<HTMLParagraphElement>(null);
  const strengthText = useRef<HTMLParagraphElement>(null);
  const vial = useRef<HTMLImageElement>(null);
  /** It has unrolled: never again, not even when the window turns. */
  const played = useRef(false);
  const near = useNear(bench, run);

  const [selected, choose] = useSelectedPresentation(steps.map((step) => step.id));
  const chosen = steps.find((step) => step.id === selected) ?? steps[0];
  const priced = steps.some((step) => step.price !== null);
  const choice = steps.length > 1;

  const { vial: still } = config;
  const look = {
    "--vial-radius": still.radius,
    "--vial-body": (still.bodyTop + still.bodyBottom) / 2,
    "--stripe-a": config.stripe[0],
    "--stripe-b": config.stripe[1],
    "--stripe-c": config.stripe[2],
    "--ribbon-ink": config.ink,
  } as CSSProperties;

  return (
    <div className={styles.stage} style={look}>
      <h2 id={titleId} className={styles.heading}>
        {title}
      </h2>
      <div ref={bench} className={styles.bench}>
        {/* eslint-disable-next-line @next/next/no-img-element -- sized by the bench, decorative */}
        <img
          ref={vial}
          className={styles.vial}
          src={still.src}
          width={still.width}
          height={still.height}
          alt=""
          loading="lazy"
          decoding="async"
        />
        {/* The label still on the vial, until the canvas draws it (or for good). */}
        <span className={styles.wrap} aria-hidden="true" />

        {near ? (
          <CanvasErrorBoundary fallback={null}>
            <RibbonOverlay
              marks={{
                bench,
                panel,
                hairline,
                stripe,
                lockup,
                vial,
                name: nameText,
                range: strengthText,
              }}
              stripe={config.stripe}
              upright={upright}
              playedRef={played}
              strength={chosen.strength}
            />
          </CanvasErrorBoundary>
        ) : null}

        <div ref={panel} className={styles.panel}>
          <span ref={hairline} className={styles.hairline} aria-hidden="true" />
          <span ref={lockup} className={styles.lockup} aria-hidden="true" />
          <div
            className={styles.content}
            style={
              {
                "--steps": steps.length,
                "--chars": Math.max(...steps.map((step) => step.value.length)),
              } as CSSProperties
            }
          >
            <div className={styles.identity}>
              <p
                ref={nameText}
                className={styles.name}
                style={
                  {
                    "--word-chars": Math.max(...name.split(" ").map((word) => word.length)),
                  } as CSSProperties
                }
              >
                {name.split(" ").map((word, i) => (
                  <span key={i}>
                    {i > 0 ? " " : null}
                    <span className={styles.word}>{word}</span>
                  </span>
                ))}
              </p>
              {alias ? <p className={styles.alias}>{alias}</p> : null}
              <p ref={strengthText} className={styles.range}>
                {strengthEnds(chosen.strength).map((end, i) => (
                  <span key={i}>
                    {i > 0 ? " " : null}
                    <span className={styles.end}>{end}</span>
                  </span>
                ))}
              </p>
            </div>

            <div className={styles.ladder}>
              <ol
                aria-label={copy.caption}
                /* "15+50+50+5+1", "5000 mg / 10 ml": the price goes under it, upright. */
                data-long={
                  steps.some((step) => step.value.length > 6 || step.unit.includes(" "))
                    ? ""
                    : undefined
                }
              >
                {steps.map((step) => {
                  const face = (
                    <>
                      <span
                        className={styles.stepValue}
                        data-stacked={step.unit.includes(" ") || undefined}
                      >
                        <span>{step.value}</span>{" "}
                        <span className={styles.stepUnit}>{step.unit}</span>
                      </span>
                      <span className={styles.leader} aria-hidden="true" />
                      <span
                        className={styles.stepPrice}
                        data-none={step.price === null ? "" : undefined}
                      >
                        {step.price ?? copy.noPrice}
                      </span>
                      {step.availability ? (
                        <span className={styles.stepStock}>{step.availability}</span>
                      ) : null}
                    </>
                  );
                  return (
                    <li key={step.id}>
                      {choice ? (
                        <button
                          type="button"
                          className={styles.step}
                          aria-pressed={step.id === chosen.id}
                          onClick={() => choose(step.id)}
                        >
                          {face}
                        </button>
                      ) : (
                        <div className={styles.step} data-only="">
                          {face}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
              {/* Tax is said of a price: with none published there is nothing to say. */}
              {priced || containerNote ? (
                <p className={styles.note}>
                  {[priced ? copy.priceNote : null, containerNote].filter(Boolean).join(" ")}
                </p>
              ) : null}
            </div>

            <dl className={styles.facts}>
              <div>
                <dt className={styles.key}>{copy.contents}</dt>
                <dd>{chosen.contents}</dd>
              </div>
              {rows.map((row) => (
                <div key={row.key}>
                  <dt className={styles.key}>{row.key}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p ref={stripe} className={styles.stripe}>
            {notice}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * A strength in its parts — "5 mg +", "5 mg" — each set as one box (`.end`),
 * so a line breaks between them first, and inside one only after a sign when
 * it is longer than the line (Lipo-C's five components): never between a
 * number and its unit, nor before a sign.
 */
function strengthEnds(strength: string): string[] {
  return strength
    .split(/(?<=[–·]) /)
    .map((end) => end.replace(/ (?=[^\d\s])/g, "\u00a0").replace(/(\d) /g, "$1\u00a0"));
}

/**
 * Motion allowed and WebGL 2 — decided on the client, after hydration. A wide
 * screen runs the band across the page; anything narrower, down it (`upright`,
 * where the stylesheet turns the bench).
 */
function useRibbonAllowed(): { run: boolean; upright: boolean } {
  const [state, setState] = useState({ run: false, upright: false });
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const still = window.matchMedia(REDUCED_MOTION_QUERY);
    const webgl = (() => {
      try {
        return document.createElement("canvas").getContext("webgl2") !== null;
      } catch {
        return false;
      }
    })();
    const update = () => setState({ run: webgl && !still.matches, upright: !wide.matches });
    update();
    wide.addEventListener("change", update);
    still.addEventListener("change", update);
    return () => {
      wide.removeEventListener("change", update);
      still.removeEventListener("change", update);
    };
  }, []);
  return state;
}

/**
 * The band's canvas — its WebGL context, its shader — is made only once the
 * bench is within a screen of the window, not with the page. It has drawn the
 * band at rest well before the bench is in view.
 */
function useNear(bench: RefObject<HTMLElement | null>, run: boolean): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = bench.current;
    if (!run || !node) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watch.disconnect();
        setNear(true);
      },
      { rootMargin: "100% 0px" },
    );
    watch.observe(node);
    return () => watch.disconnect();
  }, [bench, run]);
  return near && run;
}
