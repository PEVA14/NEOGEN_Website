"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";

import styles from "./home.module.css";

export interface SentenceTopic {
  id: string;
  /** The end of the sentence. */
  phrase: string;
  plain: ReactNode;
  studies: ReactNode;
  href: string;
  link: string;
}

export interface SentenceCopy {
  start: string;
  hint: string;
  topicLabel: string;
  depthLabel: string;
  depths: { plain: string; studies: string };
}

const DEPTHS = ["plain", "studies"] as const;
type Blank = "topic" | "depth";

/**
 * A SENTENCE THE READER FINISHES, with its answer already under it. Each blank
 * is text that acts as a button: a `<button>` is laid out as a box, so a long
 * answer could not break across lines and left its comma behind.
 */
export function Sentence({
  copy,
  topics,
}: {
  copy: SentenceCopy;
  topics: readonly SentenceTopic[];
}) {
  const [at, setAt] = useState(0);
  const [depth, setDepth] = useState<(typeof DEPTHS)[number]>("plain");
  const [open, setOpen] = useState<Blank | null>(null);
  const blanks = useRef<Record<Blank, HTMLSpanElement | null>>({ topic: null, depth: null });
  const topic = topics[at];

  const choose = (blank: Blank, apply: () => void) => {
    apply();
    setOpen(null);
    blanks.current[blank]?.focus({ preventScroll: true });
  };
  const blank = (id: Blank, text: string) => (
    <span
      ref={(el) => {
        blanks.current[id] = el;
      }}
      role="button"
      tabIndex={0}
      className={styles.blank}
      aria-expanded={open === id}
      aria-controls="sentence-options"
      onClick={() => setOpen(open === id ? null : id)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        setOpen(open === id ? null : id);
      }}
    >
      {text}
    </span>
  );

  return (
    <section
      className={`${styles.margin} ${styles.sentence}`}
      aria-labelledby="sentence-title"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(null);
        blanks.current[open]?.focus({ preventScroll: true });
      }}
    >
      <h2 id="sentence-title" className={styles.said}>
        <span>{copy.start} </span>
        <span>{blank("topic", topic.phrase)}, </span>
        <span>{blank("depth", copy.depths[depth])}.</span>
      </h2>
      <ul
        id="sentence-options"
        className={styles.options}
        aria-label={open === "depth" ? copy.depthLabel : copy.topicLabel}
        hidden={!open}
      >
        {open === "topic"
          ? topics.map((t, i) => (
              <li key={t.id}>
                <button
                  type="button"
                  aria-pressed={i === at}
                  onClick={() => choose("topic", () => setAt(i))}
                >
                  {t.phrase}
                </button>
              </li>
            ))
          : null}
        {open === "depth"
          ? DEPTHS.map((d) => (
              <li key={d}>
                <button
                  type="button"
                  aria-pressed={d === depth}
                  onClick={() => choose("depth", () => setDepth(d))}
                >
                  {copy.depths[d]}
                </button>
              </li>
            ))
          : null}
      </ul>
      <div className={styles.reply}>
        <div aria-live="polite">
          <p key={`${topic.id}-${depth}`}>{topic[depth]}</p>
          <Link href={topic.href} className={styles.more}>
            {topic.link} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className={styles.hint}>{copy.hint}</p>
      </div>
    </section>
  );
}
