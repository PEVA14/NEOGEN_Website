"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import ROW from "@/content/media/catalogueRow.json";
import { prefersReducedMotion } from "@/lib/reducedMotion";

import styles from "./RowScene.module.css";

const DIR = "/images/catalogue/row";
const COUNT = ROW.vials.length;

/* Under the mouse, of the vial at its centre. */
const HOVER_LIFT = 5.5; // % of its height
const HOVER_LEAN = 2.4; // degrees, at its edge
const HOVER_LIGHT = 0.6; // brighter by, for the ones in the dark
const REACH = 0.85; // in vials
const FOLLOW = 0.13; // of the distance left, per 60 Hz frame

const CENTRES = ROW.vials.map(([l, , r]) => (l + r) / 2 / ROW.width);

/** Where along the row a point falls, in vials: 0 the front, 1.5 between two. */
function alongRow(x: number): number {
  if (x <= CENTRES[0]) return (x - CENTRES[0]) / (CENTRES[1] - CENTRES[0]);
  for (let i = 1; i < COUNT; i += 1) {
    if (x <= CENTRES[i]) return i - (CENTRES[i] - x) / (CENTRES[i] - CENTRES[i - 1]);
  }
  return COUNT - 1;
}

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;
const place = ([l, t, r, b]: number[], pad = 0): CSSProperties => ({
  left: pct(l - pad, ROW.width),
  top: pct(t - pad, ROW.height),
  width: pct(r - l + pad * 2, ROW.width),
  height: pct(b - t + pad * 2, ROW.height),
});

/**
 * THE ROW — nine vials receding into the dark, and one wave through them.
 *
 * The picture is a photograph, and at rest it is only that: it is in the HTML,
 * it is the whole scene without JavaScript, under reduced motion, on a metered
 * connection or if anything here fails to load.
 *
 * Over it, for a mouse, lies its own depth. The same frame was taken apart into
 * the table and nine vials (`scripts/photo/scenes/export-row.py`), which at rest
 * rebuild the photograph. The vial under the pointer lifts, leans and lights up,
 * its neighbours a little less, the light on the ring sits where the pointer is,
 * and the focus leaves the front vial as the pointer goes back along the row.
 * Leaving puts everything down again. Nothing plays by itself (owner,
 * 2026-12-31), and it runs only while something is still settling.
 */
export function RowScene({ alt }: { alt: string }) {
  /** The layers are decoded and there is a mouse to follow. */
  const [live, setLive] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);

  /* Fetch and decode every layer first: a row with a vial missing is worse
     than a photograph. */
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (prefersReducedMotion()) return;
    const link = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (link?.saveData) return;
    let wanted = true;
    const names = [
      "ground",
      ...ROW.vials.flatMap((_, i) => [`vial-${i}`, `glint-${i}`]),
      "soft-0",
      "soft-1",
    ];
    Promise.all(
      names.map((name) => {
        const image = new window.Image();
        image.src = `${DIR}/${name}.webp`;
        return image.decode();
      }),
    )
      .then(() => {
        if (wanted) setLive(true);
      })
      .catch(() => undefined);
    return () => {
      wanted = false;
    };
  }, []);

  useEffect(() => {
    const root = layers.current;
    const frame = root?.parentElement;
    /* The title lies over the scene, so the pointer is heard on what holds both. */
    const stage = scene.current?.parentElement;
    if (!live || !root || !frame || !stage) return;

    const vials = CENTRES.map((_, i) => ({
      vial: root.querySelector<HTMLElement>(`[data-vial="${i}"]`),
      glint: root.querySelector<HTMLElement>(`[data-glint="${i}"]`),
    }));
    const softs = [...root.querySelectorAll<HTMLElement>("[data-soft]")];
    const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
    /* What is shown, following what the pointer asks for. */
    const at = { x: 0.5, on: 0 };
    const to = { x: 0.5, on: 0 };
    let raf = 0;
    let before = 0;

    const draw = () => {
      const along = alongRow(at.x);
      vials.forEach(({ vial, glint }, i) => {
        if (!vial || !glint) return;
        const near = Math.exp(-(((i - along) / REACH) ** 2)) * at.on;
        const [l, , r] = ROW.vials[i];
        const side = clamp((at.x - CENTRES[i]) / ((r - l) / 2 / ROW.width), -1.4, 1.4);
        vial.style.transform = `translateY(${(-HOVER_LIFT * near).toFixed(3)}%) rotate(${(HOVER_LEAN * side * near).toFixed(3)}deg)`;
        /* The front one is lit already: more would burn its label. */
        vial.style.filter =
          near > 0.01 ? `brightness(${(1 + (i ? HOVER_LIGHT : 0.06) * near).toFixed(3)})` : "";
        glint.style.maskPosition = `${(50 - side * 30).toFixed(1)}% 0%`;
        glint.style.opacity = near.toFixed(3);
      });
      const away = clamp((along - 0.6) / 2.4, 0, 1) * at.on;
      softs.forEach((soft) => (soft.style.opacity = (away * 0.85).toFixed(3)));
    };
    const tick = (now: number) => {
      const k = 1 - (1 - FOLLOW) ** (Math.min(50, now - before || 16.7) / 16.7);
      before = now;
      at.x += (to.x - at.x) * k;
      at.on += (to.on - at.on) * k;
      const settled = Math.abs(to.x - at.x) < 0.0004 && Math.abs(to.on - at.on) < 0.002;
      if (settled) Object.assign(at, to);
      draw();
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf) return;
      before = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = frame.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      const over = x > ROW.vials[0][0] / ROW.width - 0.03 && y > 0.1 && y < 0.98;
      to.on = over ? 1 : 0;
      if (over) {
        to.x = x;
        /* Coming in, it starts under the pointer instead of crossing the row. */
        if (at.on < 0.02) at.x = x;
      }
      wake();
    };
    const leave = () => {
      to.on = 0;
      wake();
    };
    draw();
    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [live]);

  return (
    <div ref={scene} className={styles.scene}>
      <div className={styles.frame}>
        <Image
          src={`${DIR}/row.webp`}
          alt={alt}
          fill
          priority
          sizes="(min-width: 64rem) 100vw, 60rem"
          className={styles.photo}
        />
        {live ? (
          <div ref={layers} className={styles.layers} aria-hidden="true">
            <Layer name="ground" style={{ inset: 0 }} />
            {ROW.vials.map((_, k) => {
              const i = COUNT - 1 - k;
              return (
                <span key={i} data-vial={i} className={styles.vial} style={place(ROW.vials[i])}>
                  <Layer name={`vial-${i}`} style={{ inset: 0 }} />
                  {i < 2 ? <Layer name={`soft-${i}`} soft style={softInset(ROW.vials[i])} /> : null}
                  <Layer name={`glint-${i}`} glint={i} style={{ inset: 0 }} />
                </span>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** The out-of-focus copy spreads past the vial by its blur. */
function softInset([l, t, r, b]: number[]): CSSProperties {
  return {
    inset: `${pct(-ROW.soft, b - t)} ${pct(-ROW.soft, r - l)}`,
    width: pct(r - l + ROW.soft * 2, r - l),
    height: pct(b - t + ROW.soft * 2, b - t),
  };
}

function Layer({
  name,
  style,
  glint,
  soft,
}: {
  name: string;
  style: CSSProperties;
  glint?: number;
  soft?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- decoded ahead of time, at its own size
    <img
      src={`${DIR}/${name}.webp`}
      alt=""
      className={glint !== undefined ? styles.glint : styles.layer}
      data-glint={glint}
      data-soft={soft ? "" : undefined}
      style={{ ...style, opacity: soft ? 0 : undefined }}
    />
  );
}
