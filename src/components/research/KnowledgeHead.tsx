import Link from "next/link";

import styles from "./KnowledgeHead.module.css";

import type { ReactNode } from "react";

export interface Crumb {
  label: string;
  href: string;
}

/**
 * THE TRAIL — where this page sits in Research, ending on the page itself
 * (`aria-current`, not a link). Exported for pages with a head of their own
 * (a compound, a guide). It supports the Research navigation; it does not
 * replace it.
 */
export function Breadcrumbs({
  crumbs,
  label,
  current,
  className,
}: {
  crumbs: readonly Crumb[];
  label: string;
  current?: string;
  className?: string;
}) {
  if (crumbs.length === 0) return null;
  return (
    <nav aria-label={label} className={[styles.crumbs, className].filter(Boolean).join(" ")}>
      <ol>
        {crumbs.map((crumb) => (
          <li key={crumb.href}>
            <Link href={crumb.href} className={styles.crumb}>
              {crumb.label}
            </Link>
          </li>
        ))}
        {current ? (
          <li>
            <span className={styles.crumb} aria-current="page" data-current="">
              {current}
            </span>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}

/**
 * THE HEAD OF A RESEARCH PAGE — where the reader is, what this is, and how
 * much it holds. Every white page in Research opens with it; the title is the
 * page's only `h1` and the counts in `meta` are always derived.
 */
export function KnowledgeHead({
  crumbs,
  crumbsLabel,
  current,
  title,
  titleId,
  purpose,
  lede,
  meta,
  aside,
}: {
  crumbs: readonly Crumb[];
  crumbsLabel: string;
  /** The page itself, as the trail's last step. */
  current?: string;
  title: string;
  titleId: string;
  /** What this page is, for a reader who arrives here first. */
  purpose?: string;
  lede?: string;
  /** Short facts under the lede: "62 registros", "74 referencias". */
  meta?: readonly string[];
  /** Beside the title on a wide screen: a condition, a legend. */
  aside?: ReactNode;
}) {
  return (
    <header className={styles.head} data-has-aside={aside ? "true" : undefined}>
      <div className={styles.main}>
        <Breadcrumbs crumbs={crumbs} label={crumbsLabel} current={current} />
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        {lede ? <p className={styles.lede}>{lede}</p> : null}
        {purpose ? <p className={styles.purpose}>{purpose}</p> : null}
        {meta && meta.length > 0 ? (
          <ul className={styles.meta}>
            {meta.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
      {aside ? <div className={styles.aside}>{aside}</div> : null}
    </header>
  );
}
