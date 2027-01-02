"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import styles from "./about.module.css";

/** Long enough to read three names, and then they begin to go. */
const REMEMBERED = 2200;

/**
 * THE THREE LETTERS, EXPLAINED AND FORGOTTEN. They arrive with their names, and
 * fade as the sentence beside them says they will. A letter that is touched
 * comes back and stays. With reduced motion, none of them leaves.
 */
export function Letters({ letters }: { letters: readonly { letter: string; name: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fading, setFading] = useState(false);
  const [kept, setKept] = useState<readonly number[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let timer = 0;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        timer = window.setTimeout(() => setFading(true), REMEMBERED);
      },
      { threshold: 0.75 },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      window.clearTimeout(timer);
    };
  }, [reduced]);

  return (
    <div ref={ref} className={styles.letters}>
      {letters.map(({ letter, name }, i) => (
        <button
          key={letter}
          type="button"
          className={styles.letter}
          data-faded={fading && !kept.includes(i) ? "" : undefined}
          onClick={() => setKept((all) => (all.includes(i) ? all : [...all, i]))}
        >
          <span>{letter}</span> <small>{name}</small>
        </button>
      ))}
    </div>
  );
}
