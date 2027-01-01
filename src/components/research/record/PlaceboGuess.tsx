"use client";

import { useRef, useState } from "react";

import type { PlaceboGuess as Guess } from "@/content/evidence";

import styles from "./record.module.css";

export type GuessCopy = Record<
  | "ask"
  | "close"
  | "answer"
  | "slider"
  | "value"
  | "show"
  | "legend"
  | "percent"
  | "yours"
  | "said"
  | "placebo"
  | "least"
  | "most",
  string
>;

const MAX = 25;

/**
 * THE READER GUESSES FIRST, so the placebo means something. Their thread grows
 * a bead for each percentage point; then the trial's own hang beside it, the
 * placebo first. The figures are the statement's (`content/evidence`).
 */
export function PlaceboGuess({
  guess,
  name,
  copy,
}: {
  guess: Guess;
  /** The compound, inside a sentence. */
  name: string;
  copy: GuessCopy;
}) {
  const [value, setValue] = useState(12);
  const [done, setDone] = useState(false);
  const line = useRef<HTMLParagraphElement>(null);
  const say = (text: string, n: number | string) => text.replace("{n}", String(n));
  const threads = [
    { n: guess.placebo, label: copy.placebo, blue: false },
    { n: guess.least, label: copy.least.replace("{name}", name), blue: true },
    { n: guess.most, label: copy.most.replace("{name}", name), blue: true },
  ];
  return (
    <div className={styles.guess}>
      <div className={styles.ask}>
        <p ref={line} tabIndex={-1}>
          {done
            ? `${Math.abs(value - guess.placebo) < 2 ? `${copy.close} ` : ""}${say(copy.answer, guess.placebo)}`
            : copy.ask.replace("{weeks}", String(guess.weeks))}
        </p>
        {done ? null : (
          <>
            <input
              type="range"
              min={0}
              max={MAX}
              step={1}
              value={value}
              onChange={(event) => setValue(Number(event.target.value))}
              aria-label={copy.slider}
              aria-valuetext={say(copy.value, value)}
            />
            <button
              type="button"
              className={styles.button}
              onClick={() => {
                setDone(true);
                // The button goes away: the answer takes its place, and is read out.
                line.current?.focus({ preventScroll: true });
              }}
            >
              {copy.show}
            </button>
          </>
        )}
        <p className={styles.small}>{copy.legend}</p>
      </div>
      <div className={styles.rail} data-done={done ? "" : undefined}>
        <figure data-mine="">
          <Thread n={value} />
          <figcaption>
            <b>{say(copy.percent, value)}</b>
            {done ? copy.said : copy.yours}
          </figcaption>
        </figure>
        {done
          ? threads.map((t) => (
              <figure key={t.label}>
                <Thread n={t.n} blue={t.blue} />
                <figcaption>
                  <b>{say(copy.percent, t.n)}</b>
                  {t.label}
                </figcaption>
              </figure>
            ))
          : null}
      </div>
    </div>
  );
}

/** One bead is one percentage point; the last one is cut to the decimal. */
function Thread({ n, blue = false }: { n: number; blue?: boolean }) {
  const radius = 8.5;
  const step = 15.2;
  const whole = Math.floor(n);
  const rest = n - whole;
  const id = blue ? "bead-blue" : "bead-plain";
  const [light, body, dark] = blue
    ? ["#7f97ff", "#2a4fe0", "#0c1f7c"]
    : ["#fbfaf7", "#e6dfd2", "#a89d8b"];
  return (
    <svg viewBox={`0 0 24 ${14 + (whole + 1) * step}`} aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="34%" cy="28%" r="80%">
          <stop offset="0" stopColor={light} />
          <stop offset="0.35" stopColor={body} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <line x1="12" x2="12" y1="0" y2={8 + whole * step} stroke="currentColor" />
      {Array.from({ length: whole }, (_, i) => (
        <circle key={i} cx="12" cy={14 + i * step} r={radius} fill={`url(#${id})`} />
      ))}
      {rest > 0.05 ? (
        <circle
          cx="12"
          cy={14 + whole * step - radius * (1 - Math.sqrt(rest))}
          r={radius * Math.sqrt(rest)}
          fill={`url(#${id})`}
        />
      ) : null}
    </svg>
  );
}
