import { Polyptych } from "./Polyptych";
import { Quarry } from "./Quarry";
import styles from "./Explora.module.css";

import type { GatewayCopy, GatewayData } from "@/components/home/HomeGateway";

/**
 * EXPLORA NEOGEN, as the owner chose it (2026-12-31): "Políptico" on a phone,
 * where one standing vial runs down the stacked panels, and "Cantera" on a
 * tablet or a computer.
 *
 * Both are in the HTML and CSS shows one, so there is nothing to wait for and
 * nothing jumps. The other is `display: none`: assistive technology does not
 * meet it, and its lazy pictures are never fetched.
 */
export function Explora({ copy, data }: { copy: GatewayCopy; data: GatewayData }) {
  return (
    <>
      <div className={styles.phone}>
        <Polyptych copy={copy} data={data} titleId="gateway-title-phone" />
      </div>
      <div className={styles.wide}>
        <Quarry copy={copy} data={data} />
      </div>
    </>
  );
}
