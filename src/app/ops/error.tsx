"use client";

import { useEffect } from "react";

import styles from "./ops.module.css";

/**
 * SOMETHING FAILED WHILE SHOWING A PAGE — said in the operator's language,
 * with what it means and what to do. The technical detail goes to the log;
 * the reference lets whoever maintains the site find it.
 */
export default function OpsError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className={styles.login}>
      <div className={styles.loginCard} role="alert">
        <h1 className={styles.title}>Esta página no se pudo mostrar</h1>
        <p className={styles.sentence}>
          Puede ser una falla momentánea. Los pedidos, los pagos y el inventario siguen guardados.
        </p>
        <p className={styles.sentence}>
          Si acababas de pulsar un botón, revisa primero cómo quedó antes de volver a pulsarlo.
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={() => retry()}>
            Intentar de nuevo
          </button>
          {/* A full load on purpose: it recovers from a broken client state too. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/ops" className={styles.button} data-variant="quiet">
            Ir a Inicio
          </a>
        </div>
        <p className={styles.hint}>
          Si sigue fallando, avisa a quien administra el sitio
          {error.digest ? (
            <>
              {" "}
              y dale esta referencia: <span className={styles.reference}>{error.digest}</span>
            </>
          ) : null}
          .
        </p>
      </div>
    </main>
  );
}
