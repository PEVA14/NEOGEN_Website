"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";

import styles from "./article.module.css";

import type { Molecule } from "@/components/experience/molecule/mount";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Whether the texts take turns in one place: the stylesheet decides. */
const swaps = (track: HTMLElement) =>
  getComputedStyle(track).getPropertyValue("--swap").trim() === "1";

export interface MoleculeStep {
  id: string;
  title: string;
  lead: string;
  text: ReactNode;
  next: string;
  still: string;
}

/**
 * THE READER BUILDS THE MOLECULE (design D). One scene stays still while the
 * texts pass beside it: each text holds the screen while its moment is complete,
 * and the chain changes in the gap between two of them. The button in each
 * step does the same as scrolling to the next.
 *
 * ON A PHONE the texts are below the molecule, and one sliding away would cross
 * it. There they all stand in the same place (`--swap` in the stylesheet): the
 * scroll moves the molecule and the text changes without moving.
 *
 * Every step carries a still of its own moment. They are what is painted
 * first, and all there is without script, without WebGL or with reduced
 * motion; the live scene takes their place once it has drawn.
 */
export function MoleculeScroll({
  label,
  turn,
  trail,
  steps,
  after,
}: {
  label: string;
  turn: string;
  trail: ReactNode;
  steps: readonly MoleculeStep[];
  /** Where the last step's button leads. */
  after: string;
}) {
  const scene = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const molecule = useRef<Molecule | null>(null);
  const [live, setLive] = useState(false);
  const [shown, setShown] = useState(0);
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const draws = webgl && !reduced;

  /** Where the page is: for the molecule, and for the text that is shown. */
  const measure = useCallback(() => {
    const box = scene.current;
    const all = track.current;
    if (!box || !all) return;
    const top = parseFloat(getComputedStyle(box).top) || 0;
    const tall = box.clientHeight || 1;
    let at = 0;
    if (swaps(all)) {
      const last = sections.current.length - 1;
      const along = clamp((top - all.getBoundingClientRect().top) / (all.offsetHeight - tall));
      const step = Math.min(last - 1, Math.floor(along * last));
      const part = along * last - step;
      at = step + clamp((part - 0.2) / 0.65);
      setShown(part < 0.5 ? step : step + 1);
    } else {
      for (const section of sections.current.slice(1)) {
        if (!section) continue;
        const t = (section.getBoundingClientRect().top - top) / tall;
        at += clamp((0.95 - t) / 0.85);
      }
    }
    molecule.current?.set(at);
  }, []);

  useEffect(() => {
    const first = requestAnimationFrame(measure);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    const box = scene.current;
    if (!box || !draws) return;
    let gone = false;
    void import("@/components/experience/molecule/mount").then(({ mountMolecule }) => {
      if (gone) return;
      molecule.current = mountMolecule(box, () => setLive(true));
      measure();
    });
    return () => {
      gone = true;
      molecule.current?.dispose();
      molecule.current = null;
      setLive(false);
    };
  }, [draws, measure]);

  const show = (i: number) => {
    const section = sections.current[i];
    const box = scene.current;
    const all = track.current;
    if (!section || !box || !all) return;
    const behavior = reduced ? "instant" : "smooth";
    if (swaps(all)) {
      const top = parseFloat(getComputedStyle(box).top) || 0;
      const step = (all.offsetHeight - box.clientHeight) / (sections.current.length - 1);
      window.scrollBy({ top: all.getBoundingClientRect().top - top + i * step, behavior });
    } else section.scrollIntoView({ behavior, block: "start" });
  };
  const go = (i: number) => {
    show(i);
    sections.current[i]?.focus({ preventScroll: true });
  };

  return (
    <section
      className={styles.build}
      data-live={live ? "" : undefined}
      data-surface="dark"
      data-joins-header=""
      aria-label={label}
    >
      <div ref={scene} className={styles.scene}>
        {live ? <p className={styles.turn}>{turn}</p> : null}
      </div>
      <div
        ref={track}
        className={styles.steps}
        style={{ "--steps": steps.length } as CSSProperties}
      >
        {steps.map((step, i) => {
          const Heading = i ? "h2" : "h1";
          const last = i === steps.length - 1;
          return (
            <section
              key={step.id}
              id={`paso-${step.id}`}
              ref={(el) => {
                sections.current[i] = el;
              }}
              className={styles.step}
              data-shown={i === shown ? "" : undefined}
              /* The keyboard reaches a text that is waiting its turn: show it. */
              onFocus={(event) => {
                if (event.target !== event.currentTarget && i !== shown && swaps(track.current!))
                  show(i);
              }}
              aria-labelledby={`step-${step.id}`}
              tabIndex={-1}
            >
              <div className={styles.held}>
                <div className={styles.still} data-step={i}>
                  <Image
                    src={step.still}
                    alt=""
                    fill
                    sizes="(max-width: 60rem) 80vh, 115vh"
                    loading={i ? "lazy" : "eager"}
                    fetchPriority={i ? undefined : "high"}
                    draggable={false}
                  />
                </div>
                <div className={styles.veil} />
                <div className={styles.words}>
                  {i ? null : trail}
                  <Heading id={`step-${step.id}`}>{step.title}</Heading>
                  {step.lead ? <p className={styles.lead}>{step.lead}</p> : null}
                  <p>{step.text}</p>
                  {last ? (
                    <a href={after} className={styles.add}>
                      {step.next} <span aria-hidden="true">↓</span>
                    </a>
                  ) : (
                    <button type="button" className={styles.add} onClick={() => go(i + 1)}>
                      {step.next} <span aria-hidden="true">{i === 2 || i < 1 ? "+" : "↓"}</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
