import Link from "next/link";

import { missingEmailEnv, readResendConfig } from "@/domain/notifications/adapters/resend";
import { renderEmail } from "@/domain/notifications/render";
import { activeChannel, renderContextFor } from "@/server/notifications";
import { retryEmailsAction } from "@/server/ops/actions";
import { requireOperator } from "@/server/ops/auth";
import { orderAccessConfigured } from "@/server/orderAccess";
import { notificationOutbox } from "@/server/persistence";

import { Submit } from "../client";
import { dateTime, OPS } from "../copy";
import styles from "../ops.module.css";
import { Shell } from "../Shell";
import { EmptyState, PageHeader, Section, State } from "../ui";

import type { Tone } from "../lifecycle";
import type { OutboxStatus } from "@/domain/notifications";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Correos" };

const OUTBOX_TONE: Record<OutboxStatus, Tone> = {
  pending: "warn",
  sent: "good",
  failed: "bad",
};

/**
 * EMAILS — every message an order is owed, and whether it went.
 *
 * The first thing on the page answers the one question people bring here: are
 * emails going out? With no provider configured it says no, in those words —
 * a queued message is not a delivered one. Variable names wait in a fold.
 * Selecting an entry previews exactly what would be sent — the same
 * `renderEmail` a channel adapter will call — in a sandboxed frame with no
 * scripts. The preview's status link is omitted: it is a credential.
 */
export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; sent?: string; failed?: string }>;
}) {
  const operator = await requireOperator();
  const { id, sent, failed } = await searchParams;
  const outbox = notificationOutbox();
  const entries = await outbox.recent(100);
  const selected = id ? await outbox.get(id) : null;
  const channel = activeChannel();
  const configured = channel.isConfigured();
  /* Names only — never a value. */
  const missing = configured ? [] : missingEmailEnv();
  const redirected = configured && readResendConfig()?.redirectTo != null;
  const preview = selected
    ? renderEmail(selected.message, {
        ...(await renderContextFor(selected.message.orderId)),
        statusUrl: null,
      })
    : null;
  const tally = { pending: 0, sent: 0, failed: 0 } satisfies Record<OutboxStatus, number>;
  for (const e of entries) tally[e.status] += 1;

  const waiting = tally.pending + tally.failed;

  return (
    <Shell current="messages" operator={operator}>
      <PageHeader
        title="Correos"
        description={OPS.pages.messages}
        actions={
          configured && waiting > 0 ? (
            <form action={retryEmailsAction}>
              <Submit className={styles.button}>Enviar los pendientes ahora</Submit>
            </form>
          ) : null
        }
      />

      {sent !== undefined ? (
        <p className={styles.flash} data-tone={Number(failed) > 0 ? "error" : "ok"} role="status">
          Listo: {Number(sent) || 0} enviados, {Number(failed) || 0} fallaron.
        </p>
      ) : null}

      <div className={styles.column}>
        <Section id="estado" title="¿Están saliendo los correos?">
          <p className={styles.sentence}>
            <State
              tone={!configured || tally.failed > 0 ? "bad" : redirected ? "warn" : "good"}
              strong
            >
              {!configured
                ? "No. El envío de correos está apagado."
                : redirected
                  ? "Solo a la dirección de prueba, no a los clientes."
                  : tally.failed > 0
                    ? "Sí, pero algunos no salieron."
                    : "Sí. Salen solos."}
            </State>
          </p>
          <p className={styles.hint}>
            De los últimos {entries.length}: {tally.sent} enviados, {tally.pending} pendientes y{" "}
            {tally.failed} con error.
            {waiting > 0
              ? ` ${configured ? OPS.outboxReason.queued : OPS.outboxReason.noProvider}`
              : ""}
          </p>
          <details className={styles.details}>
            <summary>Datos técnicos</summary>
            <dl className={styles.facts}>
              <dt>Proveedor</dt>
              <dd>
                {configured
                  ? redirected
                    ? "Resend, modo prueba: todo va a la dirección de EMAIL_REDIRECT_TO."
                    : "Resend"
                  : `Sin configurar. Falta: ${missing.join(", ")}.`}
              </dd>
              <dt>Enlace al pedido</dt>
              <dd>
                {orderAccessConfigured()
                  ? "Activo: cada correo al cliente incluye un enlace firmado al estado de su pedido."
                  : "Apagado: sin ORDER_ACCESS_SECRET, los correos piden conservar el número de pedido."}
              </dd>
            </dl>
          </details>
        </Section>

        {preview && selected ? (
          <Section
            id="vista-previa"
            title={OPS.messages[selected.message.kind]}
            aside={
              <Link href="/ops/mensajes" className={styles.textLink}>
                Cerrar
              </Link>
            }
          >
            <dl className={styles.facts}>
              <dt>Para</dt>
              <dd>
                {selected.message.recipient.role === "customer"
                  ? selected.message.recipient.email
                  : "Operaciones (destino por definir)"}
              </dd>
              <dt>Asunto</dt>
              <dd>{preview.subject}</dd>
              <dt>Idioma</dt>
              <dd>{selected.message.locale === "es" ? "Español" : "Inglés"}</dd>
              <dt>Pedido</dt>
              <dd>
                <Link href={`/ops/pedidos/${selected.message.orderId}`} className={styles.rowLink}>
                  {selected.message.orderId}
                </Link>
              </dd>
              <dt>Estado</dt>
              <dd>
                {OPS.outbox[selected.status]}
                {selected.attempts > 0
                  ? ` · ${selected.attempts} ${selected.attempts === 1 ? "intento" : "intentos"}`
                  : ""}
                {selected.lastError
                  ? ` · ${OPS.outboxError[selected.lastError] ?? selected.lastError}`
                  : ""}
              </dd>
            </dl>
            <iframe
              title={`Vista previa: ${preview.subject}`}
              srcDoc={preview.html}
              sandbox=""
              className={styles.previewFrame}
            />
            <details className={styles.details}>
              <summary>Ver como texto</summary>
              <pre className={`${styles.note} ${styles.preText}`}>{preview.text}</pre>
            </details>
            <p className={styles.hint}>
              Aquí no se muestra el enlace al estado del pedido: es privado del cliente.
            </p>
          </Section>
        ) : null}

        <section id="bandeja" aria-labelledby="bandeja-title">
          <div className={styles.listHead}>
            <div>
              <h2 id="bandeja-title" className={styles.listTitle}>
                Últimos correos
              </h2>
              {entries.length > 0 ? (
                <p className={styles.listHelp}>Elige uno para ver exactamente lo que dice.</p>
              ) : null}
            </div>
          </div>
          {entries.length === 0 ? (
            <EmptyState title="Todavía no hay correos.">
              Se crean solos cuando se confirma un pago, cuando sale un paquete, cuando se entrega,
              y si un pedido se cancela o se reembolsa.
            </EmptyState>
          ) : (
            <div
              className={styles.tableWrap}
              tabIndex={0}
              role="region"
              aria-label="Últimos correos"
            >
              <table className={`${styles.table} ${styles.messageTable}`}>
                <thead>
                  <tr>
                    <th scope="col">Correo</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Pedido</th>
                    <th scope="col">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e) => (
                    <tr key={e.message.id} aria-current={e.message.id === id ? "true" : undefined}>
                      <td>
                        <Link
                          href={`/ops/mensajes?id=${encodeURIComponent(e.message.id)}#vista-previa`}
                          className={styles.rowLink}
                        >
                          {OPS.messages[e.message.kind]}
                        </Link>
                      </td>
                      <td className={styles.nowrap}>
                        <span title={OPS.outbox[e.status]}>
                          <State tone={OUTBOX_TONE[e.status]}>{OPS.outboxShort[e.status]}</State>
                        </span>
                      </td>
                      <td>
                        <Link href={`/ops/pedidos/${e.message.orderId}`} className={styles.mono}>
                          {e.message.orderId}
                        </Link>
                      </td>
                      <td className={styles.nowrap}>
                        {dateTime.format(new Date(e.message.createdAt))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
