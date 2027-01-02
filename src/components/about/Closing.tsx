"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import styles from "./about.module.css";
import { chairFrames } from "./chairFrames";

/**
 * NOW IT IS THE READER WHO BRINGS THE CHAIR. The same room, late in the day, with
 * another three letters on the screen. The slider moves the chair and so does a
 * finger or the mouse on the picture; let go past the middle and it settles into
 * place, before it and it rolls back.
 */
export function Closing({
  picture,
  label,
  done,
  children,
}: {
  picture: ReactNode;
  label: string;
  /** What the slider says once the chair is there. */
  done: string;
  children: ReactNode;
}) {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const aim = useRef<(to: number) => void>(() => {});
  const drag = useRef<{ x: number; from: number } | null>(null);
  const [value, setValue] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    const box = scene.current;
    if (!el || !box) return;
    const frames = chairFrames(el, "late");
    let at = 0;
    let to = 0;
    let frame = 0;
    const tick = () => {
      at = Math.abs(to - at) < 0.002 ? to : at + (to - at) * 0.14;
      frames.set(at);
      frame = at === to ? 0 : requestAnimationFrame(tick);
    };
    aim.current = (next) => {
      to = next;
      if (reduced) at = to;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        frames.load();
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(box);
    return () => {
      near.disconnect();
      cancelAnimationFrame(frame);
      frames.dispose();
    };
  }, [reduced]);

  useEffect(() => aim.current(value / 100), [value, reduced]);

  const settle = () => setValue((v) => (v >= 50 ? 100 : 0));

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button) return;
    drag.current = { x: event.clientX, from: value };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const along = (event.clientX - drag.current.x) / (event.currentTarget.clientWidth * 0.36);
    setValue(Math.round(Math.min(100, Math.max(0, drag.current.from + along * 100))));
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    settle();
  };

  const there = value === 100;

  return (
    <section className={styles.closing} aria-labelledby="about-close">
      <div ref={scene} className={styles.scene} data-light="late">
        <div
          className={`${styles.shot} ${styles.pull}`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          {picture}
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        </div>
        <div className={styles.words}>{children}</div>
        <div className={styles.bring} data-there={there ? "" : undefined}>
          <label htmlFor="about-chair" style={{ opacity: Math.max(0, 1 - value / 35) }}>
            {label}
          </label>
          <input
            id="about-chair"
            type="range"
            min={0}
            max={100}
            step={1}
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
            onPointerUp={settle}
            onKeyDown={(event) => {
              const by = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[event.key];
              if (!by) return;
              event.preventDefault();
              setValue((v) => Math.min(100, Math.max(0, v + by)));
            }}
          />
          <p className={styles.said} aria-live="polite">
            {there ? done : null}
          </p>
        </div>
      </div>
    </section>
  );
}
