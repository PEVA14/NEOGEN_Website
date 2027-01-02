"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import styles from "./home.module.css";

export interface ZoomLevel {
  id: string;
  src: string;
  /** How many times smaller it stands at the centre of the picture before it. */
  zoom: number;
  short: string;
  name: string;
  size: string;
  text: ReactNode;
  groups: readonly string[];
  links: readonly { href: string; name: string; note: string }[];
}

export interface ZoomGroup {
  id: string;
  /** Its anchor here and on the research lines page. */
  anchor: string;
  name: string;
  count: string;
  href: string;
  sheet: ReactNode;
}

export interface ZoomCopy {
  label: string;
  scale: string;
  limit: string;
  approach: string;
  skip: string;
  close: string;
}

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** How much of a step's scrolling a picture stands still for, on each side. */
const STILL = 0.2;
/** Where in the last step the white has filled the screen: before the first line of the page that rises into it. */
const WHITE = 0.62;
/** How far behind the scroll the pictures may be, in steps. On a fast way up they would otherwise still be passing once the page is at the top. */
const BEHIND = 0.3;

/** Each picture's own width in its file, in pixels: a canvas larger than it gains nothing. */
const FIRST_PX = 2400;
const NEXT_PX = 1700;

type Stops = readonly (readonly [number, string])[];

/** A round gradient over a square canvas; `reach` is its radius, in sides of the square. */
function round(c: CanvasRenderingContext2D, px: number, reach: number, stops: Stops) {
  const g = c.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px * reach);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  c.fillStyle = g;
  c.fillRect(0, 0, px, px);
}

/**
 * Paints a picture on its canvas, soft edge included. A canvas is painted once
 * and then only moved. An element this large is painted in tiles, again at every
 * size, and a fast way up arrives before they are: the picture shows in pieces.
 * The image stays for the first paint and for a page without script.
 */
function draw(layer: HTMLElement, first: boolean) {
  const img = layer.querySelector("img");
  const canvas = layer.querySelector<HTMLCanvasElement>("canvas[data-picture]");
  if (!img?.complete || !img.naturalWidth || !canvas) return;
  const px = Math.min(
    first ? FIRST_PX : NEXT_PX,
    Math.ceil(layer.offsetWidth * window.devicePixelRatio),
  );
  const c = canvas.getContext("2d", { alpha: !first });
  if (!c || !px) return;
  canvas.width = canvas.height = px;
  c.drawImage(img, 0, 0, px, px);
  if (!first) {
    c.globalCompositeOperation = "destination-in";
    round(c, px, 0.5, [
      [0.5, "#000"],
      [0.97, "rgb(0 0 0 / 0)"],
    ]);
  }
  layer.toggleAttribute("data-drawn", true);
}

/** The two gradients that grow with the pictures, for the same reason. */
function drawLight(dusk: HTMLCanvasElement | null, paper: HTMLCanvasElement | null) {
  const d = dusk?.getContext("2d");
  if (dusk && d) {
    dusk.width = dusk.height = 1024;
    round(d, 1024, Math.SQRT1_2, [
      [0, "#23130a"],
      [0.11, "#0a0604"],
      [0.24, "#050608"],
    ]);
  }
  const p = paper?.getContext("2d");
  if (paper && p) {
    paper.width = paper.height = 1024;
    round(p, 1024, 0.5, [
      [0.88, "#fff"],
      [1, "rgb(255 255 255 / 0)"],
    ]);
  }
}

const modified = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/**
 * THE WAY IN (design D, approved 2026-12-31). It begins in the sun, where the
 * site is, and the light goes as the reader gets closer, because below a
 * certain size there is none to see by. After the last picture the dark opens
 * onto white, which is for reading.
 *
 * The page scrolls as any page does: one screen of scrolling is one step, each
 * step holds still in the middle of it, and nothing takes the wheel away. The
 * list at the side jumps. With reduced motion the steps change without travel;
 * without script they are read one after another.
 */
export function Zoom({
  copy,
  levels,
  groups,
  limit,
  skipHref,
  search,
}: {
  copy: ZoomCopy;
  levels: readonly ZoomLevel[];
  groups: readonly ZoomGroup[];
  limit: number;
  skipHref: string;
  /** The search's button, for the first screen. */
  search: ReactNode;
}) {
  const box = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const texts = useRef<(HTMLElement | null)[]>([]);
  const dusk = useRef<HTMLCanvasElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);
  const needle = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  /** The level whose text takes the focus once it is there: the button that asked for it has gone. */
  const focusOn = useRef<number | null>(null);

  const [level, setLevel] = useState(0);
  const [settled, setSettled] = useState(true);
  const [loaded, setLoaded] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const last = levels.length - 1;

  /** One step of scrolling, and how far the scene has been scrolled, in pixels. */
  const measure = useCallback(() => {
    const b = box.current;
    const s = scene.current;
    if (!b || !s) return { step: 1, at: 0 };
    return {
      step: Math.max(1, (b.offsetHeight - s.offsetHeight) / (last + 1)),
      at: (parseFloat(getComputedStyle(s).top) || 0) - b.getBoundingClientRect().top,
    };
  }, [last]);

  const go = useCallback(
    (i: number, behavior: ScrollBehavior = reduced ? "instant" : "smooth") => {
      const { step, at } = measure();
      const to = Math.max(0, Math.min(last, i)) * step;
      window.scrollBy({ top: to - at, behavior });
    },
    [last, measure, reduced],
  );

  const enter = useCallback((id: string) => {
    setOpen(id);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const s = scene.current;
    if (!s) return;
    let frame = 0;
    let now = 0;
    let target = 0;

    /** Scroll to depth: still, closer, still. Past the last picture, the white. */
    const read = () => {
      const { step, at } = measure();
      const u = Math.max(0, at / step);
      if (u >= last)
        return Math.min(last + 1, last + Math.max(0, (u - last - STILL) / (WHITE - STILL)));
      const k = Math.floor(u);
      return k + Math.min(1, Math.max(0, (u - k - STILL) / (1 - 2 * STILL)));
    };

    const paint = () => {
      const z = reduced ? Math.round(now) : now;
      const w = s.clientWidth;
      const h = s.clientHeight;
      const tall = w < 960 && w / h < 1.05;
      const q = smooth(0, 1, z);
      s.style.setProperty("--fx", `${((tall ? 0.5 : mix(0.655, 0.64, q)) * w).toFixed(1)}px`);
      s.style.setProperty(
        "--fy",
        `${((tall ? mix(window.innerHeight <= 672 ? 0.93 : 0.84, 0.31, q) : mix(0.72, 0.5, q)) * h).toFixed(1)}px`,
      );
      levels.forEach((l, i) => {
        const layer = layers.current[i];
        if (!layer) return;
        const t = Math.min(z, last + 0.999) - i;
        if (t <= -1 || t >= 1 || z >= last + 1) {
          layer.style.visibility = "hidden";
          return;
        }
        const size = t < 0 ? Math.pow(l.zoom, t) : Math.pow(levels[i + 1]?.zoom ?? 2.2, t);
        layer.style.visibility = "visible";
        layer.style.transform = `scale(${size.toFixed(4)})`;
        layer.style.opacity = (
          t < 0 ? smooth(-0.88, -0.36, t) : i === last ? 1 : 1 - smooth(0.52, 0.98, t)
        ).toFixed(3);
      });
      if (dusk.current) dusk.current.style.opacity = (smooth(0.02, 0.62, z) * 0.97).toFixed(3);
      const white = Math.max(0, z - last);
      if (paper.current) {
        /* All white is the scene's own colour (`data-paper`): a circle this large
           is not drawn in time when a fast scroll brings it back. */
        paper.current.style.visibility = white > 0 && white < 1 ? "visible" : "hidden";
        paper.current.style.transform = `scale(${(white * white * 1.02).toFixed(4)})`;
      }
      s.style.setProperty("--veil", smooth(0.35, 0.85, z).toFixed(3));
      needle.current?.style.setProperty(
        "inset-block-start",
        `${(Math.min(last, z) / last) * 100}%`,
      );
      const near = Math.min(last, Math.round(z));
      setLevel(near);
      /* No words while the pictures are racing past them. */
      setSettled(Math.abs(z - near) < 0.3 && Math.abs(target - now) < 0.2);
      setLoaded((n) => Math.max(n, Math.min(last, near + (z > 0 ? 2 : 1))));
      s.toggleAttribute("data-night", z > 0.3);
      s.toggleAttribute("data-white", white > 0.62);
      s.toggleAttribute("data-paper", white >= 1);
      /* What the site header has under it (`HeaderSurfaceSync`). */
      const surface = z > 0.3 && white <= 0.62 ? "dark" : "light";
      if (s.dataset.surface !== surface) s.dataset.surface = surface;
    };

    const tick = () => {
      now = Math.min(target + BEHIND, Math.max(target - BEHIND, now));
      const d = target - now;
      now += reduced || Math.abs(d) < 0.0008 ? d : d * 0.17;
      paint();
      frame = now === target ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      target = read();
      if (!frame && target !== now) frame = requestAnimationFrame(tick);
    };
    const onResize = () => {
      layers.current.forEach((layer, i) => {
        const canvas = layer?.querySelector<HTMLCanvasElement>("canvas[data-picture]");
        const needed = Math.min(
          i ? NEXT_PX : FIRST_PX,
          (layer?.offsetWidth ?? 0) * window.devicePixelRatio,
        );
        if (layer?.hasAttribute("data-drawn") && canvas && canvas.width < needed) draw(layer, !i);
      });
      target = read();
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onKey = (event: KeyboardEvent) => {
      const d = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!d || event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      if ((event.target as HTMLElement).closest("input, select, textarea")) return;
      const { step, at } = measure();
      if (at < -step || at >= (last + 0.5) * step) return;
      event.preventDefault();
      go(Math.round(Math.min(last, target)) + d);
    };

    drawLight(dusk.current, paper.current);
    now = target = read();
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(frame);
    };
  }, [go, last, levels, measure, reduced]);

  useEffect(() => {
    if (!settled || focusOn.current !== level) return;
    focusOn.current = null;
    texts.current[level]?.focus({ preventScroll: true });
  }, [level, settled]);

  /* `#tejido` goes to that distance; `#grupo-metabolic` goes to its own and opens it. */
  useEffect(() => {
    const land = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) return;
      const group = groups.find((g) => g.anchor === hash);
      const i = levels.findIndex((l) => l.id === hash || (group && l.groups.includes(group.id)));
      if (i < 0) return;
      go(i, "instant");
      if (group) enter(group.id);
    };
    land();
    window.addEventListener("hashchange", land);
    return () => window.removeEventListener("hashchange", land);
  }, [enter, go, groups, levels]);

  const shown = groups.find((g) => g.id === open);

  return (
    <>
      <section
        ref={box}
        className={styles.zoom}
        style={{ "--steps": last + 1 } as CSSProperties}
        aria-label={copy.label}
      >
        <div ref={scene} className={styles.scene} data-surface="light" data-surface-live="">
          {levels.map((l, i) => (
            <div
              key={l.id}
              ref={(el) => {
                layers.current[i] = el;
              }}
              className={styles.layer}
              data-first={i === 0 ? "" : undefined}
            >
              {i <= loaded ? (
                <Image
                  src={l.src}
                  alt=""
                  fill
                  sizes={i === 0 ? "max(133vw, 148vh)" : "118vmax"}
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : undefined}
                  draggable={false}
                  onLoad={() => {
                    const layer = layers.current[i];
                    if (layer) draw(layer, i === 0);
                  }}
                />
              ) : null}
              <canvas data-picture="" className={styles.picture} />
              {i === 0 ? <canvas ref={dusk} className={styles.dusk} /> : null}
            </div>
          ))}
          <div className={styles.veil} />
          <canvas ref={paper} className={styles.paper} />

          <div className={styles.texts}>
            {levels.map((l, i) => {
              const Heading = i ? "h2" : "h1";
              return (
                <section
                  key={l.id}
                  ref={(el) => {
                    texts.current[i] = el;
                  }}
                  className={styles.level}
                  data-shown={i === level && settled ? "" : undefined}
                  aria-labelledby={`zoom-${l.id}`}
                  tabIndex={-1}
                >
                  <Heading id={`zoom-${l.id}`}>{l.name}</Heading>
                  {l.size ? <p className={styles.size}>{l.size}</p> : null}
                  <p>{l.text}</p>
                  <div className={styles.doors}>
                    {i === 0 ? (
                      <>
                        <button
                          type="button"
                          className={`${styles.door} ${styles.approach}`}
                          onClick={() => {
                            focusOn.current = 1;
                            go(1);
                          }}
                        >
                          {copy.approach} <span aria-hidden="true">↓</span>
                        </button>
                        {/* Made on the server: alone in its fragment, or React takes
                            it for a list's child without a key. */}
                        <>{search}</>
                        <a href={skipHref} className={styles.skip}>
                          {copy.skip}
                        </a>
                      </>
                    ) : null}
                    {groups
                      .filter((g) => l.groups.includes(g.id))
                      .map((g) => (
                        /* A link to the group's lines, so it works without script. */
                        <Link
                          key={g.id}
                          href={g.href}
                          prefetch={false}
                          className={styles.door}
                          aria-haspopup="dialog"
                          onClick={(event) => {
                            if (modified(event)) return;
                            event.preventDefault();
                            enter(g.id);
                          }}
                        >
                          {g.name} <i>{g.count}</i>
                        </Link>
                      ))}
                    {l.links.map((link) => (
                      <Link key={link.href} href={link.href} className={styles.door}>
                        {link.name} <i>{link.note}</i>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <nav className={styles.scale} aria-label={copy.scale}>
            <ol>
              {levels.map((l, i) => (
                <li key={l.id} style={{ insetBlockStart: `${(i / last) * 100}%` }}>
                  <button
                    type="button"
                    aria-current={i === level ? "location" : undefined}
                    onClick={() => go(i)}
                  >
                    <span>{l.short}</span>
                  </button>
                </li>
              ))}
            </ol>
            <p className={styles.limit} style={{ insetBlockStart: `${(limit / last) * 100}%` }}>
              {copy.limit}
            </p>
            <span ref={needle} className={styles.needle} aria-hidden="true" />
          </nav>
        </div>
      </section>

      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-labelledby="sheet-title"
        onClose={() => setOpen(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        {shown ? (
          <>
            <div className={styles.sheetHead}>
              <h2 id="sheet-title">{shown.name}</h2>
              <button
                type="button"
                className={styles.close}
                onClick={() => dialog.current?.close()}
                aria-label={copy.close}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>
            <div className={styles.sheetBody}>{shown.sheet}</div>
          </>
        ) : null}
      </dialog>
    </>
  );
}
