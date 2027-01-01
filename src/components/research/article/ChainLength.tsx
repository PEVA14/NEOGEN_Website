"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import styles from "./article.module.css";

const MOST = 1000;
/** Where "a protein" takes the control: hundreds, as the guide says. */
const HUNDREDS = 300;
const START = 3;

/** The control is logarithmic: from 1 to 10 takes as much of it as from 100 to 1,000. */
const toCount = (v: number) => Math.round(Math.pow(MOST, v));
const toValue = (n: number) => Math.log(n) / Math.log(MOST);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export interface ChainLengthCopy {
  label: string;
  hint: string;
  slider: string;
  value: string;
  picture: string;
  one: string;
  named: string;
  short: string;
  between: string;
  long: string;
  protein: string;
  page: string;
}

/**
 * HOW LONG IS IT? One thread drawn bead by bead: short, it waves; long, it
 * winds round itself until it is a body. The same rule draws 3 and 1,000, so
 * the reader sees that the difference is how much chain there is. The named
 * lengths are the ones our records state (`content/chains.ts`).
 */
export function ChainLength({
  copy,
  locale,
  chains,
}: {
  copy: ChainLengthCopy;
  locale: string;
  chains: readonly { name: string; length: number; href: string }[];
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(toValue(START));
  const redraw = useRef<(() => void) | null>(null);
  const [n, setN] = useState(START);
  const reduced = useReducedMotion();

  const set = (value: number) => {
    target.current = value;
    setN(toCount(value));
    redraw.current?.();
  };

  useEffect(() => {
    const c = canvas.current;
    const ink = c?.getContext("2d");
    if (!c || !ink) return;
    let w = 0;
    let h = 0;
    let now = target.current;
    let frame = 0;
    const px = new Float32Array(MOST + 2);
    const py = new Float32Array(MOST + 2);

    const draw = () => {
      const m = Math.pow(MOST, now);
      const beads = Math.min(MOST, Math.ceil(m));
      const t = clamp((Math.log(m) - Math.log(14)) / (Math.log(90) - Math.log(14)));
      const wound = t * t * (3 - 2 * t);
      const side = Math.min(w * 0.9, h * 1.02);
      const waving = Math.min(h * 0.17, (w * 0.84) / (Math.max(1, m - 1) * 1.75 + 2));
      const rolled = Math.min(h * 0.17, (side * 0.47) / (Math.sqrt(m) * 1.06 + 1.6));
      const r = waving * (1 - wound) + rolled * wound;
      const step = r * 1.72;
      /* Equal steps along an Archimedean spiral. */
      const pitch = (r * 1.9) / (2 * Math.PI);
      let angle = 4.2;
      const sway = Math.min(h * 0.24, r * 1.1 * clamp((m - 2) / 6));
      for (let i = 0; i < beads; i++) {
        const out = pitch * angle;
        const wx = w / 2 + (i - (m - 1) / 2) * step;
        const wy = h / 2 + Math.sin(i * 0.72) * sway;
        px[i] = wx * (1 - wound) + (w / 2 + Math.cos(angle) * out) * wound;
        py[i] = wy * (1 - wound) + (h / 2 + Math.sin(angle) * out) * wound;
        angle += step / Math.hypot(out, pitch);
      }
      const grown = clamp((m - 60) / 60);
      const color = `rgb(${29 - 6 * grown} ${63 - 38 * grown} ${191 - 163 * grown})`;
      ink.clearRect(0, 0, w, h);
      ink.strokeStyle = ink.fillStyle = color;
      ink.lineWidth = Math.max(1, r * 0.55);
      ink.lineJoin = "round";
      ink.beginPath();
      for (let i = 0; i < beads; i++) ink.lineTo(px[i], py[i]);
      ink.stroke();
      ink.beginPath();
      for (let i = 0; i < beads; i++) {
        /* The last bead grows in. */
        const own = (i === beads - 1 ? r * (m - Math.floor(m) || 1) : r) * 0.86;
        ink.moveTo(px[i] + own, py[i]);
        ink.arc(px[i], py[i], own, 0, Math.PI * 2);
      }
      ink.fill();
    };
    const tick = () => {
      const d = target.current - now;
      now += reduced || Math.abs(d) < 0.0008 ? d : d * 0.16;
      draw();
      frame = now === target.current ? 0 : requestAnimationFrame(tick);
    };
    redraw.current = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const resized = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * ratio;
      c.height = h * ratio;
      ink.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    resized.observe(c);
    return () => {
      resized.disconnect();
      cancelAnimationFrame(frame);
      redraw.current = null;
    };
  }, [reduced]);

  const count = (text: string) => text.replace("{n}", n.toLocaleString(locale));
  const named = chains.filter((chain) => chain.length === n);
  const says =
    n === 1
      ? copy.one
      : named.length
        ? count(copy.named).replace("{name}", named.map((chain) => chain.name).join(", "))
        : n < 60
          ? copy.short
          : n < 120
            ? copy.between
            : copy.long;

  return (
    <figure className={styles.figure} aria-label={copy.label}>
      <p className={styles.hint}>{copy.hint}</p>
      <div className={styles.state}>
        <output data-long={n >= 90 ? "" : undefined}>{n.toLocaleString(locale)}</output>
        <p aria-live="polite">
          {says}{" "}
          {named.length === 1 ? (
            <Link href={named[0].href} prefetch={false} className={styles.link}>
              {copy.page}
            </Link>
          ) : null}
        </p>
      </div>
      <canvas ref={canvas} role="img" aria-label={count(copy.picture)} />
      <input
        type="range"
        min={0}
        max={1}
        step={0.001}
        value={toValue(n)}
        onChange={(event) => set(Number(event.target.value))}
        onKeyDown={(event) => {
          /* A key always adds or takes at least one piece. */
          const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
          if (!d) return;
          event.preventDefault();
          const by = Math.max(1, Math.round(n * 0.05));
          set(toValue(Math.min(MOST, Math.max(1, n + d * by))));
        }}
        aria-label={copy.slider}
        aria-valuetext={count(copy.value)}
      />
      <div className={styles.picks}>
        {chains.map((chain) => (
          <button
            key={chain.name}
            type="button"
            aria-pressed={chain.length === n}
            onClick={() => set(toValue(chain.length))}
          >
            {chain.name}
          </button>
        ))}
        <button type="button" aria-pressed={n === HUNDREDS} onClick={() => set(toValue(HUNDREDS))}>
          {copy.protein}
        </button>
      </div>
    </figure>
  );
}
