"use client";

import { useState } from "react";

import styles from "./article.module.css";

type Shape = "round" | "square" | "point";

const OUTLINE: Readonly<Record<Shape, string>> = {
  round: "M-60 0 A60 60 0 0 0 60 0 Z",
  square: "M-60 0 V58 H60 V0 Z",
  point: "M-60 0 L0 74 L60 0 Z",
};
const HOLLOW: Readonly<Record<Shape, string>> = {
  round: "a64 64 0 0 0 128 0",
  square: "v62 h128 v-62",
  point: "l64 79 l64 -79",
};
const WANTED: readonly Shape[] = ["square", "point", "round"];
const place = (i: number) => 150 + i * 150;

export interface FitOrderCopy {
  label: string;
  hint: string;
  picture: string;
  shapes: Readonly<Record<Shape, string>>;
  place: string;
  out: string;
  pick: string;
  in: string;
}

/** A receptor with three hollows. Two touches swap two pieces; one order of the six goes in. */
export function FitOrder({ copy }: { copy: FitOrderCopy }) {
  const [order, setOrder] = useState<readonly Shape[]>(["round", "square", "point"]);
  const [held, setHeld] = useState<Shape | null>(null);
  const fits = order.every((shape, i) => shape === WANTED[i]);

  const touch = (shape: Shape) => {
    if (held === null) return setHeld(shape);
    if (held !== shape) setOrder(order.map((s) => (s === held ? shape : s === shape ? held : s)));
    setHeld(null);
  };

  return (
    <figure className={styles.figure} aria-label={copy.label}>
      <p className={styles.hint}>{copy.hint}</p>
      <svg
        className={styles.receptor}
        viewBox="0 48 600 272"
        role="group"
        aria-label={copy.picture}
      >
        <path
          d={`M40 200 ${WANTED.map((s, i) => `H${place(i) - 64} ${HOLLOW[s]}`).join(" ")} H560 V318 H40 Z`}
          fill="var(--ink)"
        />
        <g className={styles.chain} style={{ transform: `translateY(${fits ? 199 : 82}px)` }}>
          <rect x={90} y={-16} width={420} height={17} fill="var(--blue)" />
          {/* Drawn in a fixed order, so the piece keeps the focus when it moves. */}
          {(["round", "square", "point"] as const).map((shape) => {
            const i = order.indexOf(shape);
            return (
              <g
                key={shape}
                className={styles.chain}
                style={{ transform: `translate(${place(i)}px, ${held === shape ? -10 : 0}px)` }}
                role="button"
                tabIndex={0}
                aria-pressed={held === shape}
                aria-label={copy.place
                  .replace("{shape}", copy.shapes[shape])
                  .replace("{n}", String(i + 1))}
                onClick={() => touch(shape)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  touch(shape);
                }}
              >
                <rect x={-74} y={-40} width={148} height={130} fill="transparent" />
                <path d={OUTLINE[shape]} fill={held === shape ? "#5d7cf0" : "var(--blue)"} />
              </g>
            );
          })}
        </g>
      </svg>
      <p className={styles.verdict} aria-live="polite">
        {fits ? copy.in : held ? copy.pick : copy.out}
      </p>
    </figure>
  );
}
