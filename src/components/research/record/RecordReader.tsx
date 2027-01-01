"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import styles from "./record.module.css";

/** 0: one sentence. 1: the statements. 2: each statement's source beside it, and the list. */
type Depth = 0 | 1 | 2;

/**
 * ONE PAGE, AS DEEP AS THE READER ASKS. Every depth is in the document from
 * the server; the dial only decides how much of it is open. Without script, on
 * paper, and for a link that points inside a closed depth (`#mecanismo`,
 * `#ref-01`), it opens.
 */
export function RecordReader({
  copy,
  first,
  lead,
  detail,
  sources,
  children,
}: {
  copy: { label: string; ask: string; steps: readonly string[]; more: string };
  /** 0 when the record has a one-sentence reading; 1 when it starts at its statements. */
  first: 0 | 1;
  lead: ReactNode;
  detail: ReactNode;
  sources: ReactNode;
  /** Always open, below the depths. */
  children: ReactNode;
}) {
  const [depth, setDepth] = useState<Depth>(first);
  /* A link does not wait for a depth to unfold. */
  const [instant, setInstant] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const choose = (next: Depth) => {
    setInstant(false);
    setDepth(next);
  };

  /** Opens the depth a fragment points into, before the browser goes there. */
  const reveal = useCallback((hash: string): HTMLElement | null => {
    const target =
      hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    const layer = Number(target?.closest<HTMLElement>("[data-layer]")?.dataset.layer ?? 0) as Depth;
    if (!layer) return null;
    flushSync(() => {
      setInstant(true);
      setDepth((now) => (now < layer ? layer : now));
    });
    return target;
  }, []);

  useEffect(() => {
    const land = () =>
      reveal(window.location.hash)?.scrollIntoView({ block: "start", behavior: "instant" });
    const frame = requestAnimationFrame(land);
    window.addEventListener("hashchange", land);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", land);
    };
  }, [reveal]);

  const layer = (n: 1 | 2, content: ReactNode) => (
    <div
      ref={n === 1 ? detailRef : undefined}
      tabIndex={-1}
      className={styles.layer}
      data-layer={n}
      data-open={depth >= n ? "" : undefined}
    >
      <div>{content}</div>
    </div>
  );

  return (
    <div
      className={styles.reading}
      data-depth={depth}
      data-instant={instant ? "" : undefined}
      onClickCapture={(event) => {
        const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
        if (link) reveal(link.hash);
      }}
    >
      <div className={styles.dial}>
        <div className={styles.margin} role="group" aria-label={copy.label}>
          <span>{copy.ask}</span>
          {copy.steps.map((step, i) =>
            i < first ? null : (
              <button
                key={step}
                type="button"
                aria-pressed={depth === i}
                onClick={() => choose(i as Depth)}
              >
                {step}
              </button>
            ),
          )}
        </div>
      </div>
      <div className={`${styles.margin} ${styles.body}`}>
        {lead}
        {depth === 0 ? (
          <p className={styles.more}>
            <button
              type="button"
              className={styles.button}
              onClick={() => {
                flushSync(() => choose(1));
                // The button is gone: reading goes on where it opened.
                detailRef.current?.focus({ preventScroll: true });
              }}
            >
              {copy.more}
            </button>
          </p>
        ) : null}
        {layer(1, detail)}
        {layer(2, sources)}
        {children}
      </div>
    </div>
  );
}
