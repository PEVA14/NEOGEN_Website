"use client";

import { useEffect, useRef, type ReactNode } from "react";

import styles from "./PhoneCollapse.module.css";

const NARROW = "(max-width: 47.999rem)";

/**
 * A WIDE INSTRUMENT, FOLDED ON A PHONE (Research architecture pass). Open in
 * the server HTML, so a reader without script — and every wide screen — gets
 * it whole; on a phone it folds behind one line ("Ver el mapa") once the
 * page is running, so the instrument does not stand between the reader and
 * the rest of the page. A native `<details>`: keyboard and screen readers
 * get a real disclosure. Turning a phone to a wide screen opens it again.
 */
export function PhoneCollapse({
  summary,
  line = false,
  children,
}: {
  summary: string;
  /** Drawn as a line of a Research sheet instead of a boxed label. */
  line?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const query = window.matchMedia(NARROW);
    if (query.matches) {
      /* Folding above what is being read must not move it: a link to a section
         further down has already landed by now. */
      const end = node.getBoundingClientRect().bottom;
      node.open = false;
      if (end < window.innerHeight / 2)
        window.scrollBy({
          top: node.getBoundingClientRect().bottom - end,
          behavior: "instant",
        });
    }
    const onChange = () => {
      if (!query.matches) node.open = true;
    };
    /* A link to something inside it unfolds it first. */
    const onHash = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target || node.open || !node.contains(target)) return;
      node.open = true;
      target.scrollIntoView();
    };
    onHash();
    query.addEventListener("change", onChange);
    window.addEventListener("hashchange", onHash);
    return () => {
      query.removeEventListener("change", onChange);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
  return (
    <details ref={ref} className={styles.collapse} data-line={line ? "" : undefined} open>
      <summary className={styles.summary}>
        {summary}
        <span className={styles.caret} aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
