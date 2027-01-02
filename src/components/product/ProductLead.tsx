"use client";

import { ValueRoll } from "@/components/motion/ValueRoll";
import { strengthRow } from "@/components/commerce/strengthParts";
import { useSelectedPresentation } from "@/components/commerce/usePresentation";

import { TrailLink } from "./TrailLink";
import styles from "./ProductLead.module.css";

export interface LeadPresentation {
  id: string;
  /** "10 mg". */
  strength: string;
  /** "1 vial". */
  pack: string | null;
  /** "$799", or the words for a presentation without a price. */
  price: string;
  priced: boolean;
  /** "En existencia", or the made-to-order time. */
  availability: string | null;
}

/**
 * WHAT A PHONE SHOWS BEFORE THE GALLERY (UX-02, owner, January 2027: "la
 * galería desplazó el precio fuera de la primera pantalla"): the name, the
 * presentations, the price in MXN, when it arrives and the condition of sale.
 *
 * Only where the page is one column (`ProductBench`, `ProductStage`); beside
 * the picture, the panel says all of it already, and each hides its own name
 * and trail where the other shows them. The choice is the buy box's: these
 * buttons press its radios (`useSelectedPresentation`).
 */
export function ProductLead({
  name,
  trail,
  trailLabel,
  presentations,
  copy,
}: {
  name: string;
  trail: readonly { label: string; href: string }[];
  trailLabel: string;
  presentations: readonly LeadPresentation[];
  copy: { choose: string; currency: string; condition: string };
}) {
  const [selected, choose] = useSelectedPresentation(presentations.map((item) => item.id));
  const current = presentations.find((item) => item.id === selected) ?? presentations[0];
  if (!current) return null;
  const row = strengthRow(presentations.map((item) => item.strength));

  return (
    <div className={styles.lead}>
      <nav className={styles.trail} aria-label={trailLabel}>
        <ol>
          {trail.map((step) => (
            <li key={step.href}>
              <TrailLink href={step.href}>{step.label}</TrailLink>
            </li>
          ))}
        </ol>
      </nav>

      <h1 className={styles.name} data-product-name="">
        {name}
      </h1>

      {presentations.length > 1 ? (
        <div className={styles.choice}>
          <div className={styles.strengths} role="group" aria-label={copy.choose}>
            {presentations.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === current.id}
                aria-label={`${item.strength}, ${item.price}`}
                onClick={() => choose(item.id)}
              >
                <span aria-hidden="true">{row.figures[i]}</span>
              </button>
            ))}
          </div>
          {row.unit ? (
            <span className={styles.unit} aria-hidden="true">
              {row.unit}
            </span>
          ) : null}
        </div>
      ) : (
        <p className={styles.only}>{current.strength}</p>
      )}

      <p className={styles.cost} aria-live="polite">
        {current.priced ? (
          <>
            <span className={styles.price} data-price-value="">
              <ValueRoll value={current.price} />
            </span>
            <span className={styles.note}>
              {copy.currency}
              {current.pack ? ` · ${current.pack}` : ""}
            </span>
          </>
        ) : (
          <span className={styles.note}>{current.price}</span>
        )}
        {current.availability ? (
          <span className={styles.availability}>{current.availability}</span>
        ) : null}
      </p>

      <p className={styles.condition}>{copy.condition}</p>
    </div>
  );
}
