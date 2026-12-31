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

/**
 * How the row moves. "lampara" is the page's own (owner, 2026-12-31); the other
 * three are review pages (`/exploracion/movimiento-*`) and are not linked.
 *
 *   lampara    the pointer IS the light: the room goes down, it carries a lamp
 *   cursor     what the page had before: the vial under the pointer answers
 *   encendido  once, on arrival: the light runs back along the row
 *   travelling the scroll is a camera going down the row, past the first vials
 */
export type RowMotion = "cursor" | "encendido" | "lampara" | "travelling";

/** Encendido: one pass, front to back. */
const RUN_MS = 2200;

/*
 * Travelling. A vial half as tall is twice as far, and the row runs to one
 * vanishing point: enough to put each vial where a camera moved forward by
 * `c` (in distances to the front vial) would see it.
 */
const TALL = ROW.vials.slice(0, 7).map(([, t, , b]) => b - t);
const DEPTH = ROW.vials.map((_, i) => {
  const step = (TALL[0] / TALL[6] - 1) / 6;
  return 1 + step * i;
});
/* On the frame's own edge: the last vials are cut by it and must stay cut. */
const VANISH = (() => {
  const [a, b] = [ROW.vials[0], ROW.vials[6]];
  const k = 1 / DEPTH[6];
  return { x: ROW.width, y: (b[3] - a[3] * k) / (1 - k) };
})();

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
 * rebuild the photograph. The pointer carries the only lamp: the table and the
 * other vials go down, the one it finds lifts, leans and lights up, the light on
 * the ring sits where the pointer is, and the focus leaves the front vial as the
 * pointer goes back along the row. Leaving brings the room back. Nothing plays by
 * itself (owner, 2026-12-31): arriving with the pointer already over the row
 * lights nothing until it moves. It runs only while something is still settling.
 */
export function RowScene({ alt, motion = "lampara" }: { alt: string; motion?: RowMotion }) {
  /** The layers are decoded and there is a mouse to follow. */
  const [live, setLive] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);

  /* Fetch and decode every layer first: a row with a vial missing is worse
     than a photograph. */
  useEffect(() => {
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!mouse && (motion === "cursor" || motion === "lampara")) return;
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
  }, [motion]);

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
    const at = { x: 0.5, on: 0, run: motion === "encendido" ? 0 : 1, go: 0 };
    const to = { x: 0.5, on: 0, run: 1, go: 0 };
    const ground = root.querySelector<HTMLElement>("[data-ground]");
    const smooth = (n: number) => {
      const t = clamp(n, 0, 1);
      return t * t * (3 - 2 * t);
    };
    let raf = 0;
    let before = 0;
    let began = 0;

    const draw = () => {
      const along = alongRow(at.x);
      vials.forEach(({ vial, glint }, i) => {
        if (!vial || !glint) return;
        const near = Math.exp(-(((i - along) / REACH) ** 2)) * at.on;
        const [l, , r] = ROW.vials[i];
        const side = clamp((at.x - CENTRES[i]) / ((r - l) / 2 / ROW.width), -1.4, 1.4);
        let shift = "";
        let light = 1 + (i ? HOVER_LIGHT : 0.06) * near;
        let shine = near;
        let gleam = 50 - side * 30;
        if (motion === "encendido" && at.run < 1) {
          const lit = at.run * (COUNT + 2.2) - i * 1.05;
          const up = smooth(lit / 1.6);
          light *= 0.04 + 0.96 * up + 0.5 * Math.exp(-(((lit - 1.5) / 0.7) ** 2));
          shine = Math.max(shine, Math.exp(-(((lit - 1.3) / 0.6) ** 2)));
          gleam = 110 - 120 * smooth(lit / 2.4);
          shift = `translateY(${(2.4 * (1 - up)).toFixed(3)}%) `;
        } else if (motion === "lampara") {
          const held = Math.exp(-(((i - along) / 0.7) ** 2));
          light = 1 + at.on * ((i ? 0.7 : 0.05) * held - 0.84 * (1 - held));
        } else if (motion === "travelling" && at.go > 0) {
          const [vl, , vr, vb] = ROW.vials[i];
          const scale = DEPTH[i] / Math.max(0.02, DEPTH[i] - at.go);
          const dx = ((vl + vr) / 2 - VANISH.x) * (scale - 1);
          const dy = (vb - VANISH.y) * (scale - 1);
          const [w, h] = [ROW.vials[i][2] - vl, vb - ROW.vials[i][1]];
          shift = `translate(${((dx / w) * 100).toFixed(2)}%, ${((dy / h) * 100).toFixed(2)}%) scale(${scale.toFixed(4)}) `;
          /* Near the lens it goes dark, so it never crosses the words lit. */
          const near = DEPTH[i] - at.go;
          vial.style.visibility = near < 0.2 ? "hidden" : "";
          light *= (1 + 0.6 * smooth(at.go) * (i ? 1 : 0)) * smooth((near - 0.3) / 0.6);
        } else if (motion === "travelling") vial.style.visibility = "";
        const lift = HOVER_LIFT * (motion === "lampara" ? 1.5 : 1) * near;
        vial.style.transform = `${shift}translateY(${(-lift).toFixed(3)}%) rotate(${(HOVER_LEAN * side * near).toFixed(3)}deg)`;
        /* The front one is lit already: more would burn its label. */
        vial.style.filter = Math.abs(light - 1) > 0.006 ? `brightness(${light.toFixed(3)})` : "";
        glint.style.maskPosition = `${gleam.toFixed(1)}% 0%`;
        glint.style.opacity = shine.toFixed(3);
      });
      if (ground && motion === "encendido") {
        ground.style.filter =
          at.run < 1 ? `brightness(${(0.12 + 0.88 * smooth(at.run * 1.25)).toFixed(3)})` : "";
      } else if (ground && motion === "lampara") {
        ground.style.filter = at.on > 0.01 ? `brightness(${(1 - 0.55 * at.on).toFixed(3)})` : "";
      } else if (ground && motion === "travelling") {
        ground.style.transformOrigin = `${pct(VANISH.x, ROW.width)} ${pct(VANISH.y, ROW.height)}`;
        ground.style.transform = at.go > 0 ? `scale(${(1 + at.go * 0.42).toFixed(4)})` : "";
      }
      const away = clamp((along - 0.6) / 2.4, 0, 1) * at.on;
      softs.forEach((soft) => (soft.style.opacity = (away * 0.85).toFixed(3)));
    };
    const tick = (now: number) => {
      const k = 1 - (1 - FOLLOW) ** (Math.min(50, now - before || 16.7) / 16.7);
      before = now;
      at.x += (to.x - at.x) * k;
      at.on += (to.on - at.on) * k;
      if (at.run < 1) {
        began ||= now;
        at.run = Math.min(1, (now - began) / RUN_MS);
      }
      at.go += (to.go - at.go) * (1 - (1 - 0.2) ** (Math.min(50, 16.7) / 16.7));
      const settled =
        at.run === 1 &&
        Math.abs(to.go - at.go) < 0.0008 &&
        Math.abs(to.x - at.x) < 0.0004 &&
        Math.abs(to.on - at.on) < 0.002;
      if (settled) Object.assign(at, to);
      draw();
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf) return;
      before = performance.now();
      raf = requestAnimationFrame(tick);
    };
    /* A browser reports a pointer that has not moved when the page moves under
       it; only a place different from the last one is the reader's hand. */
    let last: { x: number; y: number } | null = null;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const still = !last || (last.x === event.clientX && last.y === event.clientY);
      last = { x: event.clientX, y: event.clientY };
      if (still) return;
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
    const scroll = () => {
      const { height } = stage.getBoundingClientRect();
      /* Between the fourth vial and the fifth by the time it has left. */
      to.go = clamp(window.scrollY / Math.max(1, height), 0, 1) ** 1.3 * (DEPTH[4] - 0.3);
      wake();
    };
    draw();
    if (motion === "encendido") wake();
    if (motion === "travelling") {
      window.addEventListener("scroll", scroll, { passive: true });
      scroll();
    }
    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scroll);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [live, motion]);

  return (
    <div
      ref={scene}
      className={styles.scene}
      data-motion={motion === "cursor" ? undefined : motion}
    >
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
            <Layer name="ground" ground style={{ inset: 0 }} />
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
  ground,
}: {
  name: string;
  ground?: boolean;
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
      data-ground={ground ? "" : undefined}
      style={{ ...style, opacity: soft ? 0 : undefined }}
    />
  );
}
