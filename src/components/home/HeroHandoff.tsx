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
 * Reduced motion, or no JavaScript: the poster stays a poster and the letters
 * stand where they are drawn.
 */
const GHOST = 0.13;

export function HeroHandoff() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const poster = document.querySelector<HTMLElement>("[data-hero-condense]");
    const from = [...(poster?.querySelectorAll<HTMLElement>("[data-hero-letter]") ?? [])];
    const to = [...document.querySelectorAll<HTMLElement>("[data-line-letter]")];
    const scroller = document.querySelector<HTMLElement>("[data-line-scroller]");
    if (!poster || !scroller || from.length === 0 || from.length !== to.length) return;
    poster.setAttribute("data-handoff", "");

    type Box = { x: number; y: number };
    let geo: { from: Box[]; to: Box[]; ratio: number; end: number } | null = null;

    /*
     * Measured in the page's resting layout: the section is in a `Passage`
     * whose scroll-linked travel moves it. For the instant of measuring, every
     * ancestor moved by an animation is held still.
     */
    const measure = () => {
      const held: HTMLElement[] = [];
      for (let el: HTMLElement | null = scroller; el; el = el.parentElement) {
        if (getComputedStyle(el).transform !== "none") {
          el.style.animation = "none";
          held.push(el);
        }
      }
      [...from, ...to].forEach((el) => (el.style.transform = ""));
      const boxes = (letters: HTMLElement[], left: number) =>
        letters.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + left, y: r.top + window.scrollY };
        });
      const size = (el: HTMLElement) => parseFloat(getComputedStyle(el).fontSize);
      const rest = boxes(to, scroller.scrollLeft);
      geo = {
        from: boxes(from, 0),
        to: rest,
        ratio: size(to[0]) / size(from[0]),
        /* The name comes to rest a third of the way down the window. */
        end: Math.max(1, rest[0].y - window.innerHeight * 0.34),
      };
      held.forEach((el) => (el.style.animation = ""));
    };

    const ease = (x: number) => x * x * (3 - 2 * x);
    let frame = 0;
    /* Once landed (or back at rest) nothing is written until that changes. */
    let written = -1;
    const draw = () => {
      frame = 0;
      if (!geo) return;
      const raw = Math.min(1, Math.max(0, window.scrollY / geo.end));
      if ((raw === 1 || raw === 0) && raw === written) return;
      written = raw;
      const p = ease(raw);
      const { ratio } = geo;
      const scale = 1 + (ratio - 1) * p;
      const swiped = scroller.scrollLeft;
      const ink = GHOST + (1 - GHOST) * ease(Math.min(1, Math.max(0, (raw - 0.6) / 0.4)));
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
    const remeasure = () => {
      measure();
      written = -1;
      draw();
    };

    void document.fonts.ready.then(remeasure);
    remeasure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      poster.removeAttribute("data-handoff");
      from.forEach((el) => (el.style.transform = ""));
      to.forEach((el) => {
        el.style.transform = "";
        el.style.opacity = "";
      });
    };
  }, []);
  return null;
}
