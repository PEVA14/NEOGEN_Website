"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { scrollPace } from "@/components/experience/scrollQuiet";

/** The pointer has to travel this far, in pixels, after a scroll to count as pointing again. */
const INTENT = 4;

/** How much of the stage is in the window when its panels come in. */
const ENTER = 0.3;
/** How long they wait for their pictures, in milliseconds. After it, each comes in on its own colour. */
const PATIENCE = 700;

/**
 * WHICH PANEL IS POINTED AT — by moving the pointer, never by scrolling under it
 * (owner, 2026-12-31: the panels "se siente un poco raro cuando se deslizan…
 * cuando haces scroll dependiendo de la ubicación del mouse").
 *
 * `:hover` answers to whatever is under the pointer, so a page scrolled with the
 * mouse at rest opened one panel after another. Here only a movement of the
 * pointer, on a page that has stopped, opens or closes one; a scroll leaves the
 * panels as they are. CSS does the rest from `data-open` (`Polyptych.module.css`).
 * The keyboard needs none of it: a focused panel opens by `:focus-within`.
 *
 * It also says when the panels come in: once, in a time of their own (owner,
 * 2027-01-01). Tied to the scroll, a fast one took them across the window in
 * two frames, ahead of their pictures. A stage already in the window when the page loads has them in place.
 */
export function PolyptychStage({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    let last: { x: number; y: number } | null = null;
    /** Where the pointer was left when the page last moved; null once it is pointing. */
    let rest: { x: number; y: number } | null = null;

    const open = (pane: string | undefined) => {
      if (node.dataset.open === pane) return;
      if (pane) node.dataset.open = pane;
      else delete node.dataset.open;
    };
    const onScroll = () => {
      rest ??= last;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const now = { x: event.clientX, y: event.clientY };
      /* After a scroll the browser reports a move that the hand did not make. */
      if (last && last.x === now.x && last.y === now.y) return;
      last = now;
      if (scrollPace() !== "still") {
        rest = now;
        return;
      }
      if (rest && Math.hypot(now.x - rest.x, now.y - rest.y) < INTENT) return;
      rest = null;
      const pane = event.target instanceof Element ? event.target.closest("[data-pane]") : null;
      open(pane && node.contains(pane) ? pane.getAttribute("data-pane")! : undefined);
    };
    const onLeave = () => open(undefined);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => {
    const node = stage.current;
    if (!node || node.getBoundingClientRect().top < window.innerHeight) return;
    node.dataset.enter = "wait";
    let ready: Promise<unknown> | undefined;
    let timer = 0;
    let gone = false;
    const enter = () => {
      window.clearTimeout(timer);
      if (!gone) node.dataset.enter = "in";
    };
    const seen = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        /* Met from below, after a jump past it: its first edge is enough. */
        const past = entry.boundingClientRect.top < 0;
        if (!entry.isIntersecting && !past) return;
        /* The browser prepares a picture when it first shows; here, as the stage appears. */
        ready ??= Promise.allSettled([...node.querySelectorAll("img")].map((i) => i.decode()));
        if (!past && entry.intersectionRatio < ENTER) return;
        seen.disconnect();
        timer = window.setTimeout(enter, PATIENCE);
        void ready.then(enter);
      },
      { threshold: [0, ENTER] },
    );
    seen.observe(node);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      seen.disconnect();
      delete node.dataset.enter;
    };
  }, []);

  return (
    <div ref={stage} className={className}>
      {children}
    </div>
  );
}
