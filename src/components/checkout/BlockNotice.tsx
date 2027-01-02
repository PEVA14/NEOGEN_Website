import Link from "next/link";

import styles from "./Notices.module.css";

/**
 * A blocking condition, stated with the way out.
 *
 * The brief's rule: no generic "something went wrong" when a useful
 * explanation is known. Every block this flow can produce has a name and a
 * step that resolves it, so the notice names both — and the action is a link
 * to that step rather than advice about it.
 *
 * In a file of its own because the details form draws it in the browser: beside
 * `FlowNotice` it would bring the catalogue's list of pictures along.
 */
export function BlockNotice({
  title,
  body,
  action,
  quiet = false,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
  /** Something changed, and nothing is stopped by it. */
  quiet?: boolean;
}) {
  return (
    <div className={quiet ? styles.adjust : styles.block} role={quiet ? "status" : "alert"}>
      <p className={styles.title}>{title}</p>
      <p>{body}</p>
      {action ? (
        <Link href={action.href} className={styles.action}>
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
