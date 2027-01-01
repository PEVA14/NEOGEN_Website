"use client";

import Image from "next/image";
import { useState, ViewTransition, type ReactNode } from "react";

import { recordNames } from "../recordTransition";
import { PICTURE_FILE, RECEPTOR_AT, type RecordPicture } from "./pictures";
import styles from "./record.module.css";

const CLOSER = 2.1;

/**
 * THE PICTURE, AND WHAT IT IS STUDIED FOR. Dark, as an instrument shows it
 * (`DECISIONS.md`, I2). Where the record has a lens, the picture goes to the
 * receptor the reader picks and the text says what is reported of it.
 */
export function RecordHero({
  slug,
  name,
  trail,
  picture,
  caption,
  children,
  lens,
}: {
  slug: string;
  name: string;
  trail: ReactNode;
  picture: RecordPicture;
  caption: string;
  /** What the compound is studied for. */
  children: ReactNode;
  lens: {
    label: string;
    all: string;
    source: string;
    intro: string;
    receptors: readonly { id: string; short: string; name: string; text: readonly string[] }[];
  } | null;
}) {
  const [at, setAt] = useState<number | null>(null);
  const receptor = at === null ? null : (lens?.receptors[at] ?? null);
  const names = recordNames(slug);
  return (
    <ViewTransition name={names.frame} share="vt-record-frame" default="none">
      <section className={styles.hero} data-surface="dark" aria-labelledby="record-title">
        <div className={styles.lens} data-picture={picture}>
          <Image
            src={PICTURE_FILE[picture]}
            alt=""
            fill
            sizes={
              picture === "three"
                ? "(max-width: 60rem) 165vw, 100vw"
                : "(max-width: 60rem) 120vw, 110vw"
            }
            loading="eager"
            fetchPriority="high"
            style={
              at === null
                ? undefined
                : {
                    transform: `translateX(${(0.5 - RECEPTOR_AT[at]) * CLOSER * 100}%) scale(${CLOSER})`,
                  }
            }
          />
        </div>
        <div className={styles.veil} />
        <div className={styles.names}>
          {trail}
          <ViewTransition name={names.title} share="vt-record-title" default="none">
            <h1 id="record-title">{name}</h1>
          </ViewTransition>
          <div className={styles.said} aria-live={lens ? "polite" : undefined}>
            {receptor && lens ? (
              <>
                <h2>{receptor.name}</h2>
                {receptor.text.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className={styles.from}>{lens.source}</p>
              </>
            ) : (
              <>
                {children}
                {lens ? <p>{lens.intro}</p> : null}
              </>
            )}
          </div>
          {lens ? (
            <div className={styles.receptors} role="group" aria-label={lens.label}>
              <button type="button" aria-pressed={at === null} onClick={() => setAt(null)}>
                {lens.all}
              </button>
              {lens.receptors.map((r, i) => (
                <button key={r.id} type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
                  {r.short}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <p className={styles.caption}>{caption}</p>
      </section>
    </ViewTransition>
  );
}
