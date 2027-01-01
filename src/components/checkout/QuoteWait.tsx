import styles from "./QuoteWait.module.css";

/**
 * WHILE THE SHIPPING QUOTE IS FETCHED — the delivery step's Suspense
 * fallback. A quote can take ~10 s (up to ~20 s), so the step itself renders
 * at once and only this region waits. Quiet by design: a status line the
 * screen reader announces, a hairline that moves (and holds still under
 * reduced motion), and the shape of the options it will become. No provider,
 * no mechanism — only what is being done for the customer.
 */
export function QuoteWait({ title, note }: { title: string; note: string }) {
  return (
    <div className={styles.wait} role="status" aria-live="polite">
      <p className={styles.title}>{title}</p>
      <p className={styles.note}>{note}</p>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.bar} />
      </span>
      <span className={styles.shape} aria-hidden="true" />
      <span className={styles.shape} aria-hidden="true" />
    </div>
  );
}
