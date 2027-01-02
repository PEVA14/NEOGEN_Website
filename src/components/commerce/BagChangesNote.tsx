import type { BagChanges } from "@/domain/bag/facts";

import styles from "./BagSummary.module.css";

export interface BagChangesCopy {
  /** "{name}: el precio cambió de {was} a {now}." */
  repriced: string;
  /** "{name} ya no está disponible y salió del carrito." */
  gone: string;
}

/** What moved since the bag was filled, said before anyone goes on with it. */
export function BagChangesNote({
  changes,
  copy,
  money,
}: {
  changes: BagChanges | null;
  copy: BagChangesCopy;
  money: (amount: number) => string;
}) {
  return (
    <div role="status">
      {changes ? (
        <ul className={styles.changes}>
          {changes.repriced.map((line) => (
            <li key={line.variantId}>
              {copy.repriced
                .replace("{name}", line.name)
                .replace("{was}", money(line.was))
                .replace("{now}", money(line.now))}
            </li>
          ))}
          {changes.removed.map((line) => (
            <li key={line.variantId}>{copy.gone.replace("{name}", line.name)}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
