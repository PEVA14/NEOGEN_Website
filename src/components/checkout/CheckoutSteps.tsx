import Link from "next/link";

import styles from "./CheckoutSteps.module.css";

import type { CheckoutStepId } from "@/domain/checkout";
import type { ReactNode } from "react";

/** What "Tus datos" answers, each shown on its own line with its own way back. */
export type DetailsPart = "contact" | "shipping" | "delivery";

export interface StepsCopy {
  /** Names the whole progression for assistive technology. */
  label: string;
  /** "Paso {n} de {total}". */
  stepOf: string;
  completed: string;
  edit: string;
  steps: Record<CheckoutStepId, string>;
  parts: Record<DetailsPart, string>;
}

export interface StepAnswer {
  id: DetailsPart | CheckoutStepId;
  /** What was answered: the first line matters most. */
  lines: readonly string[];
  /** Where it can be changed; null when it no longer can. */
  href: string | null;
}

export interface StepRow {
  id: CheckoutStepId;
  state: "done" | "current" | "upcoming";
  /** For a step that is done. */
  answers?: readonly StepAnswer[];
  /** Back to the step itself; null when it can no longer be changed. */
  href?: string | null;
}

/**
 * THE WHOLE CHECKOUT, ON ONE SHEET.
 *
 * Every step is always there: the ones already answered keep their answer in
 * view with a way to change it, the current one is open, and the ones to come
 * are named. So the progress bar, the back button and the review are all the
 * same thing, and a customer can see at any moment what has been said, what is
 * asked now and how much is left.
 *
 * WHY ANSWERED STEPS ARE LINKS. Going back to fix an address is the single
 * most common thing anyone does in a checkout, and making them use the
 * browser's back button — which re-posts, or lands on a stale render — is how
 * a flow feels fragile. Steps to come are NOT links: `canEnter` would refuse
 * them anyway, and a link that bounces you back is worse than no link.
 */
export function CheckoutSteps({
  rows,
  copy,
  full = false,
  children,
}: {
  rows: readonly StepRow[];
  copy: StepsCopy;
  /** At review, every answer is shown whole. */
  full?: boolean;
  /** The current step. */
  children: ReactNode;
}) {
  return (
    <ol className={styles.steps} aria-label={copy.label} data-full={full ? "" : undefined}>
      {rows.map((row, i) => {
        const name = copy.steps[row.id];
        if (row.state === "current") {
          return (
            <li key={row.id} className={styles.current} aria-current="step">
              <div className={styles.head}>
                <h2 id={`step-${row.id}`}>{name}</h2>
                <p>
                  {copy.stepOf
                    .replace("{n}", String(i + 1))
                    .replace("{total}", String(rows.length))}
                </p>
              </div>
              {children}
            </li>
          );
        }
        if (row.state === "upcoming") {
          return (
            <li key={row.id} className={styles.upcoming}>
              {name}
            </li>
          );
        }
        return (row.answers ?? []).map((answer) => {
          const title = { ...copy.steps, ...copy.parts }[answer.id];
          return (
            <li key={answer.id} className={styles.done}>
              <h2>
                {title}
                <span className="sr-only"> ({copy.completed})</span>
              </h2>
              <div className={styles.answer}>
                {answer.lines.map((line, n) => (
                  <p key={n}>{line}</p>
                ))}
              </div>
              {answer.href ? (
                <Link
                  href={answer.href}
                  className={styles.edit}
                  aria-label={`${copy.edit}: ${title}`}
                >
                  {copy.edit}
                </Link>
              ) : null}
            </li>
          );
        });
      })}
    </ol>
  );
}

/**
 * THE STEPS AT THE SIDE, on a computer: all three in order, which one is open
 * and which are answered. An answered one goes back to itself, by the same rule
 * as "Editar"; one still to come is not a link. Where there is no room for a
 * third column, the sheet itself names them (`upcoming`).
 */
export function CheckoutStepsMenu({ rows, copy }: { rows: readonly StepRow[]; copy: StepsCopy }) {
  return (
    <nav className={styles.menu} aria-label={copy.label}>
      <ol>
        {rows.map((row) => {
          const name = copy.steps[row.id];
          return (
            <li
              key={row.id}
              data-state={row.state}
              aria-current={row.state === "current" ? "step" : undefined}
            >
              {row.state === "done" && row.href ? <Link href={row.href}>{name}</Link> : name}
              {row.state === "done" ? <span className="sr-only"> ({copy.completed})</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
