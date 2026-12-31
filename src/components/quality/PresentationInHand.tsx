"use client";

import { useRef } from "react";

import { ValueRoll } from "@/components/motion/ValueRoll";
import { useSelectedPresentation } from "@/components/commerce/usePresentation";
import { useIndicator } from "@/components/motion/useIndicator";

import styles from "./QualityRecord.module.css";

export interface InHandPresentation {
  variantId: string;
  /** "10 mg · 1 vial". */
  label: string;
  /** "10 mg": the choice, as the buy box prints it. */
  strength: string;
  /** Public documents resolved for exactly this presentation. */
  documents: number;
}

export interface PresentationInHandCopy {
  /** "En inspección". */
  label: string;
  /** Accessible name of the presentation choice. */
  choose: string;
  /** "Documentos publicados". */
  documents: string;
  /** "Certificados y validación" — in place of the count when it is 0. */
  onRequestLabel: string;
  /** "Bajo solicitud tras la compra". */
  onRequest: string;
}

/**
 * THE PRESENTATION IN HAND — the quality record inspects what is being bought.
 *
 * A document is bound to the exact presentation it examined (the evidence
 * model), so the record reads the presentation chosen in the buy box above
 * and says what is on file for that one: its strength and pack,
 * and how many public documents name it. Choosing another presentation here
 * chooses it in the buy box too — it is one choice, shown where the price is
 * and where the evidence is (the bench and its rail follow it as well).
 *
 * The buy box's own radios are the single source of truth: this listens to
 * their `change` and, to choose, clicks the matching radio. Nothing here can
 * show a document, a state or a count the resolver did not produce. With
 * nothing published for the presentation, it does not show a 0 — which read
 * as "no documentation exists" — but NEOGEN's policy: certificates and
 * validation are available on request after purchase (owner, 2026-10-07).
 * Without script, the record above states the policy once.
 */
export function PresentationInHand({
  presentations,
  copy,
}: {
  presentations: readonly InHandPresentation[];
  copy: PresentationInHandCopy;
}) {
  const [selected, choose] = useSelectedPresentation(presentations.map((p) => p.variantId));
  const options = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  useIndicator(options, mark, '[aria-pressed="true"]', selected);

  const index = Math.max(
    0,
    presentations.findIndex((p) => p.variantId === selected),
  );
  const current = presentations[index];
  if (!current) return null;

  return (
    <div className={styles.inHand}>
      <p className={styles.inHandLabel}>{copy.label}</p>

      {presentations.length > 1 ? (
        <div className={styles.codes} ref={options} role="group" aria-label={copy.choose}>
          <span ref={mark} className={styles.codeMark} aria-hidden="true" />
          {presentations.map((p) => (
            <button
              key={p.variantId}
              type="button"
              className={styles.code}
              aria-pressed={p.variantId === selected}
              onClick={() => choose(p.variantId)}
            >
              {p.strength}
            </button>
          ))}
        </div>
      ) : null}

      <dl className={styles.inHandFacts} aria-live="polite">
        <div>
          <dt className={styles.srOnly}>{copy.label}</dt>
          <dd className={styles.inHandName}>
            <ValueRoll value={current.label} />
          </dd>
        </div>
        <div className={styles.inHandCount}>
          {current.documents > 0 ? (
            <>
              <dt>{copy.documents}</dt>
              <dd>{current.documents}</dd>
            </>
          ) : (
            <>
              <dt>{copy.onRequestLabel}</dt>
              <dd data-policy="">{copy.onRequest}</dd>
            </>
          )}
        </div>
      </dl>
    </div>
  );
}
