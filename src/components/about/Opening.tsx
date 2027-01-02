"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import styles from "./about.module.css";
import { chairFrames } from "./chairFrames";

/** How long the chair takes to arrive, and to go back. */
const COME = 2900;
const GO = 1300;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/**
 * THE FIRST DAY. A screen turned to somebody else, and a chair apart. The reader
 * asks, with the button or by scrolling on, and someone brings the chair over
 * and turns the screen to them.
 *
 * The scroll decides WHEN, never how fast: the chair moves in its own time, so a
 * quick scroll cannot tear it. With reduced motion, or without script, the two
 * texts stand one under the other beside the finished picture.
 */
export function Opening({
  picture,
  first,
  ask,
  second,
}: {
  picture: ReactNode;
  first: ReactNode;
  ask: string;
  second: ReactNode;
}) {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const play = useRef<((to: 0 | 1) => void) | null>(null);
  const [asked, setAsked] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    if (!el || reduced) return;
    const frames = chairFrames(el, "day");
    let at = 0;
    let frame = 0;
    play.current = (to) => {
      cancelAnimationFrame(frame);
      const from = at;
      const lasts = Math.abs(to - from) * (to ? COME : GO);
      let begun = 0;
      const tick = (now: number) => {
        begun ||= now;
        const t = lasts ? Math.min(1, (now - begun) / lasts) : 1;
        at = from + (to - from) * ease(t);
        frames.set(at);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    /* After the page's own first paint: the still is already the first frame. */
    const start = () => frames.load();
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      cancelAnimationFrame(frame);
      frames.dispose();
      play.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const measure = () => {
      const el = track.current;
      if (!el) return;
      const gone = (el.offsetTop - window.scrollY) / -window.innerHeight;
      setAsked((was) => (was ? gone > 0.06 : gone > 0.2));
    };
    const first = requestAnimationFrame(measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", measure);
    };
  }, [reduced]);

  useEffect(() => {
    play.current?.(asked ? 1 : 0);
  }, [asked, reduced]);

  const askNow = () => {
    const el = track.current;
    if (!el) return;
    window.scrollTo({ top: el.offsetTop + window.innerHeight * 0.45, behavior: "smooth" });
  };

  return (
    <section
      ref={track}
      className={styles.opening}
      data-asked={asked ? "" : undefined}
      aria-labelledby="about-title"
    >
      <div className={styles.scene} data-light="day">
        <div className={styles.shot}>
          {picture}
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        </div>
        <div className={styles.words}>
          <div className={styles.beat}>
            {first}
            <button
              type="button"
              className={styles.ask}
              onClick={askNow}
              tabIndex={asked ? -1 : undefined}
            >
              {ask}
            </button>
          </div>
          <div className={styles.beat}>{second}</div>
        </div>
      </div>
    </section>
  );
}
