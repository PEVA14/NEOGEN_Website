import Link from "next/link";

import styles from "./ops.module.css";

/** An order, a product or a page of the panel that does not exist. */
export default function OpsNotFound() {
  return (
    <main id="main-content" className={styles.login}>
      <div className={styles.loginCard}>
        <h1 className={styles.title}>No encontramos esta página</h1>
        <p className={styles.sentence}>
          El enlace puede estar incompleto, o el pedido no existe. Búscalo por nombre, teléfono o
          número.
        </p>
        <div className={styles.actions}>
          <Link href="/ops/pedidos?vista=all" className={styles.button}>
            Buscar un pedido
          </Link>
          <Link href="/ops" className={styles.button} data-variant="quiet">
            Ir a Inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
