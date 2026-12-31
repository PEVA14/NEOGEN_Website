"use client";

import { useSelectedPresentation } from "@/components/commerce/usePresentation";

import styles from "./PresentationTable.module.css";

export interface PresentationRow {
  id: string;
  /** "10 mg". */
  strength: string;
  /** What one purchase of it holds: "1 vial + agua bacteriostática 3 ml". */
  contents: string;
  /** Formatted, or null where the catalogue gives none. */
  price: string | null;
  /** A stated availability; null when stock is not being reported. */
  availability: string | null;
}

export interface PresentationTableCopy {
  caption: string;
  presentation: string;
  contents: string;
  price: string;
  availability: string;
  noPrice: string;
  choose: string;
  chosen: string;
}

/**
 * EVERY PRESENTATION, SIDE BY SIDE: what it is, what the purchase holds and
 * what it costs. The one selected in the buy box is marked, and another can be
 * chosen here — it is the same choice (`useSelectedPresentation`).
 */
export function PresentationTable({
  rows,
  copy,
}: {
  rows: readonly PresentationRow[];
  copy: PresentationTableCopy;
}) {
  const [selected, choose] = useSelectedPresentation(rows.map((row) => row.id));
  const choice = rows.length > 1;
  const stock = rows.some((row) => row.availability);
  return (
    <table className={styles.table}>
      <caption className={styles.caption}>{copy.caption}</caption>
      <thead>
        <tr>
          <th scope="col">{copy.presentation}</th>
          <th scope="col" className={styles.contents}>
            {copy.contents}
          </th>
          <th scope="col">{copy.price}</th>
          {stock ? <th scope="col">{copy.availability}</th> : null}
          {choice ? (
            <th scope="col">
              <span className={styles.hidden}>{copy.choose}</span>
            </th>
          ) : null}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} data-selected={choice && row.id === selected ? "" : undefined}>
            <th scope="row">
              {row.strength}
              <span className={styles.contentsBelow}>{row.contents}</span>
            </th>
            <td className={styles.contents}>{row.contents}</td>
            <td className={styles.price}>{row.price ?? copy.noPrice}</td>
            {stock ? <td>{row.availability}</td> : null}
            {choice ? (
              <td className={styles.action}>
                <button
                  type="button"
                  className={styles.choose}
                  aria-pressed={row.id === selected}
                  aria-label={`${row.id === selected ? copy.chosen : copy.choose}: ${row.strength}`}
                  onClick={() => choose(row.id)}
                >
                  {row.id === selected ? copy.chosen : copy.choose}
                </button>
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
