import Link from "next/link";

import styles from "./Onward.module.css";

/** Ways on from a Research page: a name, what it is, and a fact about it. */
export function Onward({
  routes,
}: {
  routes: readonly { href: string; title: string; body?: string; meta?: string }[];
}) {
  return (
    <ul className={styles.list}>
      {routes.map((route) => (
        <li key={route.href} className={styles.row}>
          <Link href={route.href} className={styles.link}>
            <span className={styles.title}>{route.title}</span>
            {route.body ? <span className={styles.body}>{route.body}</span> : null}
            {route.meta ? <span className={styles.meta}>{route.meta}</span> : null}
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
