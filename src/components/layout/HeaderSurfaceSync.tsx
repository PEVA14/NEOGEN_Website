"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Inverts the sticky header when it sits over an Experience Mode section.
 *
 * The header is Quiet Mode — paper, dark ink — but the homepage runs it across
 * full-viewport dark worlds. Leaving it light there puts a bright bar across a
 * cinematic composition and drops its contrast to near nothing.
 *
 * Implemented as a tiny island rather than by making the whole header a client
 * component: the nav, wordmark and bag stay server-rendered, and this only
 * toggles one attribute. It renders no markup of its own.
 *
 * CONVENTIONS §5 keeps layout in CSS with no JS breakpoint logic — this is not
 * layout, it is "what is currently behind a fixed element", which CSS has no
 * way to ask.
 */
export function HeaderSurfaceSync() {
  /* The header outlives a page change, and the next page brings its own dark
     sections: look for them again. */
  const pathname = usePathname();
  useEffect(() => {
    const header = document.getElementById("site-header");
    if (!header) return;

    const darkSections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-surface='dark']"),
    );
    if (darkSections.length === 0) return;

    let frame = 0;

    const measure = () => {
      frame = 0;
      const band = header.getBoundingClientRect();
      // Test the header's own band, not the viewport: what matters is the
      // surface directly beneath the bar.
      const over = darkSections.some((section) => {
        const rect = section.getBoundingClientRect();
        // One that continues the bar counts from where the bar ends.
        const reach = section.hasAttribute("data-joins-header") ? 1 : 0;
        if (rect.top >= band.bottom + reach || rect.bottom <= band.top) return false;
        // A pinned section stays under the bar after the next one has slid over it.
        const next = section.nextElementSibling;
        return (
          !next ||
          getComputedStyle(section).position !== "sticky" ||
          next.getBoundingClientRect().top > band.top + band.height / 2
        );
      });
      // Write only on change: setting the same attribute every scroll frame
      // still invalidates the header's style (performance audit, 2026-09-19).
      const next = over ? "dark" : "light";
      if (header.dataset.surface !== next) header.dataset.surface = next;
      if (header.dataset.measured === undefined) header.dataset.measured = "";
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      // Leave the header in its Quiet default if this ever unmounts.
      header.dataset.surface = "light";
    };
  }, [pathname]);

  return null;
}
