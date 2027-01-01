"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/reducedMotion";

/**
 * NEOGEN BECOMES THE SHELF — the hero's exit.
 *
 * The hero's poster-scale NEOGEN does not scroll away with the hero. As the
 * page is scrolled its six letters shrink and travel down, across the hero's
 * lower edge, and each sets itself behind one of the six vials of "Del
 * catálogo" (`ProductLine`).
 *
 * TWO COPIES, ONE LETTER. The part over the dark is the poster itself, still
 * behind the 3D vial and clipped by the hero. The part over the light is the
 * shelf's own letter, clipped by its section and already behind its vials, so
 * nothing changes places when it lands. Both are given the same box at every
 * moment. The ink follows: ghosted while it travels, as it was on the dark, so
 * the section's title reads through it; navy as it settles.
 *
 * Scroll-linked, not timed: it is wherever the scroll puts it, and scrolling
 * back up returns it to the poster. Everything is measured once (and on
 * resize); each frame only reads scroll positions and writes transforms.
 *
 * ON A PHONE THE BROWSER HOLDS THEM (owner, 2027-01-01: the letters "se traban
 * mucho"). A phone scrolls the page without waiting for script, so a letter
 * whose place script corrects is always a frame late: it jumped up with the
 * page and back, 10 px at a time. There both copies are `position: sticky`:
 * each letter stands where the poster had it until its place on the shelf comes
 * up to it. Script only sizes, inks and nudges it sideways, where a frame late
 * is not seen.
 *
 * Reduced motion, or no JavaScript: the poster stays a poster and the letters
 * stand where they are drawn.
 */
const GHOST = 0.13;

/** Held letters take their ink around landing, clear of the text above them. */
const INK_FROM = -60;
const INK_TO = 60;

type Box = { x: number; y: number };

const ease = (x: number) => x * x * (3 - 2 * x);
const unit = (x: number) => Math.min(1, Math.max(0, x));

export function HeroHandoff() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const poster = document.querySelector<HTMLElement>("[data-hero-condense]");
    const from = [...(poster?.querySelectorAll<HTMLElement>("[data-hero-letter]") ?? [])];
    const to = [...document.querySelectorAll<HTMLElement>("[data-line-letter]")];
    const rails = [...document.querySelectorAll<HTMLElement>("[data-line-rail]")];
    const scroller = document.querySelector<HTMLElement>("[data-line-scroller]");
    if (!poster || !scroller || from.length === 0 || from.length !== to.length) return;
    if (rails.length !== to.length) return;

    /* The width the phone's composition is drawn for (`Hero.module.css`), and a
       touch screen: a narrow window on a computer keeps the travel. */
    const phone = window.matchMedia("(max-width: 47.999rem) and (pointer: coarse)");
    const canHold = CSS.supports("overflow", "clip");

    let geo: { from: Box[]; to: Box[]; ratio: number; end: number; held: boolean } | null = null;

    const release = () => {
      poster.setAttribute("data-handoff", "");
      poster.style.removeProperty("--hold");
      rails.forEach((rail) => {
        rail.removeAttribute("data-held");
        rail.removeAttribute("style");
      });
      from.forEach((el) => (el.style.transform = ""));
      to.forEach((el) => {
        el.style.transform = "";
        el.style.opacity = "";
        el.style.top = "";
      });
    };

    /* Each letter's way down, and where in the window it stands along it. */
    const hold = (start: Box[], rest: Box[]) => {
      const row = scroller.getBoundingClientRect();
      const top = row.top + window.scrollY;
      const sizes = to.map((el) => el.getBoundingClientRect());
      poster.style.setProperty(
        "--hold",
        `${poster.getBoundingClientRect().top + window.scrollY}px`,
      );
      poster.setAttribute("data-handoff", "held");
      rails.forEach((rail, i) => {
        rail.setAttribute("data-held", "");
        rail.style.left = `${rest[i].x - row.left}px`;
        rail.style.top = `${start[i].y - top}px`;
        rail.style.width = `${sizes[i].width}px`;
        rail.style.height = `${rest[i].y - start[i].y + sizes[i].height}px`;
        to[i].style.top = `${start[i].y}px`;
      });
    };

    /*
     * Measured in the page's resting layout: the section is in a `Passage`
     * whose scroll-linked travel moves it. For the instant of measuring, every
     * ancestor moved by an animation is held still.
     */
    const measure = () => {
      const stilled: HTMLElement[] = [];
      for (let el: HTMLElement | null = scroller; el; el = el.parentElement) {
        if (getComputedStyle(el).transform !== "none") {
          el.style.animation = "none";
          stilled.push(el);
        }
      }
      release();
      const boxes = (letters: HTMLElement[], left: number) =>
        letters.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + left, y: r.top + window.scrollY };
        });
      const size = (el: HTMLElement) => parseFloat(getComputedStyle(el).fontSize);
      const start = boxes(from, 0);
      const rest = boxes(to, scroller.scrollLeft);
      const held = phone.matches && canHold && rest.every((box, i) => box.y > start[i].y);
      geo = {
        from: start,
        to: rest,
        ratio: size(to[0]) / size(from[0]),
        /* The name comes to rest a third of the way down the window. */
        end: Math.max(1, rest[0].y - window.innerHeight * 0.34),
        held,
      };
      if (held) hold(start, rest);
      stilled.forEach((el) => (el.style.animation = ""));
    };

    let frame = 0;
    /* Once landed (or back at rest) nothing is written until that changes. */
    let written = -1;

    const drawHeld = ({ from: start, to: rest, ratio }: NonNullable<typeof geo>) => {
      const last = Math.max(...rest.map((box, i) => box.y - start[i].y)) + INK_TO;
      const y = Math.min(last, Math.max(0, window.scrollY));
      if (y === written) return;
      written = y;
      from.forEach((el, i) => {
        const end = rest[i].y - start[i].y;
        const p = ease(unit(y / end));
        const scale = 1 + (ratio - 1) * p;
        const across = rest[i].x - start[i].x;
        const ink = GHOST + (1 - GHOST) * ease(unit((y - end - INK_FROM) / (INK_TO - INK_FROM)));
        el.style.transform = p === 0 ? "" : `translateX(${across * p}px) scale(${scale})`;
        to[i].style.transform =
          p === 1 ? "" : `translateX(${across * (p - 1)}px) scale(${scale / ratio})`;
        to[i].style.opacity = ink === 1 ? "" : String(ink);
      });
    };

    const draw = () => {
      frame = 0;
      if (!geo) return;
      if (geo.held) return drawHeld(geo);
      const raw = unit(window.scrollY / geo.end);
      if ((raw === 1 || raw === 0) && raw === written) return;
      written = raw;
      const p = ease(raw);
      const { ratio } = geo;
      const scale = 1 + (ratio - 1) * p;
      const swiped = scroller.scrollLeft;
      const ink = GHOST + (1 - GHOST) * ease(unit((raw - 0.6) / 0.4));
      from.forEach((el, i) => {
        const a = geo!.from[i];
        const b = geo!.to[i];
        const dx = (b.x - swiped - a.x) * p;
        const dy = (b.y - a.y) * p;
        el.style.transform = p === 0 ? "" : `translate(${dx}px, ${dy}px) scale(${scale})`;
        const target = to[i];
        target.style.transform =
          p === 1
            ? ""
            : `translate(${a.x + dx - (b.x - swiped)}px, ${a.y + dy - b.y}px) scale(${scale / ratio})`;
        target.style.opacity = p === 1 ? "" : String(ink);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    let width = window.innerWidth;
    const remeasure = () => {
      width = window.innerWidth;
      measure();
      written = -1;
      draw();
    };
    /* A phone's bar coming and going resizes the window mid-scroll, and moves
       nothing a held letter was measured against. */
    const resized = () => {
      if (geo?.held && window.innerWidth === width) return;
      remeasure();
    };

    void document.fonts.ready.then(remeasure);
    remeasure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resized);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resized);
      release();
      poster.removeAttribute("data-handoff");
    };
  }, []);
  return null;
}
