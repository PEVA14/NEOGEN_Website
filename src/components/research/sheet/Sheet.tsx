import styles from "./sheet.module.css";

/** One of Research's white pages: its type, its ground and its margins. */
export function Sheet({ labelledBy, children }: { labelledBy: string; children: React.ReactNode }) {
  return (
    <section className={styles.sheet} aria-labelledby={labelledBy}>
      <div className={styles.margin}>{children}</div>
    </section>
  );
}
