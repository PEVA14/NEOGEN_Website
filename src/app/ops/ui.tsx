import Link from "next/link";

import styles from "./ops.module.css";

import type { LifecycleStep, Tone } from "./lifecycle";

/**
 * THE CONSOLE'S FEW SHARED PIECES — server components, no client code.
 *
 * Deliberately small: a page header that says what the page is for, a state
 * indicator, a card, a fold for what is rarely needed, an order's progress,
 * an empty state, and a line that says what an action does. Everything else
 * is the stylesheet.
 */

/** Where you are, what the page is for, and what you can do from here. */
export function PageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
}) {
  return (
    <header className={styles.pageHead}>
      <div className={styles.pageHeadText}>
        {back ? (
          <Link href={back.href} className={`${styles.backLink} ${styles.noPrint}`}>
            <span aria-hidden="true">←</span> {back.label}
          </Link>
        ) : null}
        <h1 className={styles.title}>{title}</h1>
        {description ? <div className={styles.pageDescription}>{description}</div> : null}
      </div>
      {actions ? <div className={`${styles.actions} ${styles.noPrint}`}>{actions}</div> : null}
    </header>
  );
}

/**
 * A state, as a coloured dot and its words. The words carry the meaning; the
 * dot only lets the eye find the ones that matter. `label` names the axis for
 * a screen reader ("Pago: Pagado").
 */
export function State({
  tone,
  label,
  children,
  strong = false,
}: {
  tone: Tone;
  label?: string;
  children: React.ReactNode;
  strong?: boolean;
}) {
  return (
    <span className={styles.state} data-tone={tone} data-strong={strong ? "true" : undefined}>
      <span className={styles.stateDot} aria-hidden="true" />
      <span>
        {label ? <span className="sr-only">{label}: </span> : null}
        {children}
      </span>
    </span>
  );
}

/** A titled card. `description` says what it is for, when that is not obvious. */
export function Section({
  id,
  title,
  description,
  aside,
  children,
}: {
  id: string;
  title: string;
  description?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={styles.panel} aria-labelledby={`${id}-title`}>
      <header className={styles.panelHead}>
        <h2 id={`${id}-title`} className={styles.panelTitle}>
          {title}
        </h2>
        {aside}
      </header>
      {description ? <p className={styles.panelDescription}>{description}</p> : null}
      <div className={styles.panelBody}>{children}</div>
    </section>
  );
}

/**
 * SOMETHING RARELY NEEDED — one line that says what it is for, in the words
 * of the person who needs it, and the form or record inside. Nothing is
 * removed from the console; it is put where it does not compete with the work.
 */
export function Fold({
  id,
  title,
  hint,
  open,
  children,
}: {
  id?: string;
  title: React.ReactNode;
  hint?: React.ReactNode;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details id={id} className={styles.fold} open={open}>
      <summary>
        <span className={styles.foldText}>
          <span className={styles.foldTitle}>{title}</span>
          {hint ? <span className={styles.foldHint}>{hint}</span> : null}
        </span>
      </summary>
      <div className={styles.foldBody}>{children}</div>
    </details>
  );
}

const STEP_WORD: Record<LifecycleStep["status"], string> = {
  done: "hecho",
  current: "en curso",
  upcoming: "pendiente",
  problem: "con problema",
  stopped: "detenido",
};

/** An order's four steps as a small bar, for a list row. The words sit beside it. */
export function MiniProgress({ steps }: { steps: readonly LifecycleStep[] }) {
  return (
    <span className={styles.mini}>
      {steps.map((s) => (
        <span
          key={s.key}
          className={styles.miniStep}
          data-status={s.status}
          title={`${s.label}: ${s.caption === "—" ? STEP_WORD[s.status] : s.caption}`}
        >
          <span className="sr-only">
            {s.label}: {s.caption === "—" ? STEP_WORD[s.status] : s.caption}.{" "}
          </span>
        </span>
      ))}
    </span>
  );
}

/** The same four steps, full size, at the top of an order. */
export function Progress({
  steps,
  date,
}: {
  steps: readonly LifecycleStep[];
  date: (iso: string) => string;
}) {
  return (
    <ol className={styles.lifecycle} aria-label="Avance del pedido">
      {steps.map((s) => (
        <li key={s.key} className={styles.lifeStep} data-status={s.status}>
          <span className={styles.lifeMarker} aria-hidden="true" />
          <span className={styles.lifeLabel}>{s.label}</span>
          <span className={styles.lifeCaption}>
            <span className="sr-only">{STEP_WORD[s.status]}: </span>
            {s.caption}
          </span>
          {s.at ? <span className={styles.lifeDate}>{date(s.at)}</span> : null}
        </li>
      ))}
    </ol>
  );
}

/** What this is, why it is empty, whether that is normal, and what to do next. */
export function EmptyState({
  title,
  children,
  action,
  compact = false,
}: {
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={styles.emptyState} data-compact={compact ? "true" : undefined}>
      {title ? <p className={styles.emptyTitle}>{title}</p> : null}
      {children ? <div className={styles.emptyBody}>{children}</div> : null}
      {action ? <div className={styles.emptyAction}>{action}</div> : null}
    </div>
  );
}

/**
 * WHAT AN ACTION DOES — reversible or not, money, customer, stock — in one
 * quiet line beside it. A consequence that matters more is marked `strong`.
 */
export function Effects({
  items,
}: {
  items: readonly (string | { text: string; strong: true })[];
}) {
  return (
    <ul className={styles.effects}>
      {items.map((item) => {
        const text = typeof item === "string" ? item : item.text;
        return (
          <li key={text} data-strong={typeof item === "string" ? undefined : "true"}>
            {text}
          </li>
        );
      })}
    </ul>
  );
}

/** A small count beside a label. */
export function Count({ n, alert = false }: { n: number; alert?: boolean }) {
  return (
    <span className={styles.count} data-alert={alert && n > 0 ? "true" : undefined}>
      {n}
    </span>
  );
}
