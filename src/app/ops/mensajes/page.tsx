import Link from "next/link";

import { worthSending } from "@/domain/notifications";
import { readResendConfig } from "@/domain/notifications/adapters/resend";
import { renderEmail } from "@/domain/notifications/render";
import { activeChannel, renderContextFor } from "@/server/notifications";
import { retryEmailsAction } from "@/server/ops/actions";
import { requireOperator } from "@/server/ops/auth";
import { orderAccessConfigured } from "@/server/orderAccess";
import { notificationOutbox } from "@/server/persistence";

import { Submit } from "../client";
import { dateTime, OPS } from "../copy";
import { HELP } from "../help";
import styles from "../ops.module.css";
import { Shell } from "../Shell";
import { Count, EmptyState, PageHeader, Section, State } from "../ui";

import type { Tone } from "../lifecycle";
import type { OutboxEntry, OutboxStatus } from "@/domain/notifications";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Correos" };

const OUTBOX_TONE: Record<OutboxStatus, Tone> = {
  pending: "warn",
  sent: "good",
  failed: "bad",
};

/** "ana@example.test" or "el equipo": who a message is for. */
const recipientOf = (e: OutboxEntry) =>
  e.message.recipient.role === "customer" ? e.message.recipient.email : "el equipo";

/**
 * EMAILS — every message an order is owed, and whether it went.
 *
 * The first thing on the page answers the one question people bring here: are
 * emails going out? With no provider configured it says no, in those words —
 * a queued message is not a delivered one. What did not go has its own view,
 * with the reason beside each one and whether it will be tried again.
 * Selecting an entry previews exactly what would be sent — the same
 * `renderEmail` a channel adapter will call — in a sandboxed frame with no
 * scripts. The preview's status link is omitted: it is a credential.
 */
/** Why it has not gone, and whether it will be tried again. */
function reasonOf(e: OutboxEntry): string {
  if (e.lastError === "rejected") return OPS.outboxError.rejected;
  if (!worthSending(e)) return "Se intentó varias veces y no salió. No se intentará otra vez.";
  return OPS.outboxError[e.lastError ?? ""] ?? "No salió. Se intentará otra vez.";
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; ver?: string; sent?: string; failed?: string }>;
}) {
  const operator = await requireOperator();
  const { id, ver, sent, failed } = await searchParams;
  const outbox = notificationOutbox();
  const entries = await outbox.recent(100);
  const selected = id ? await outbox.get(id) : null;
  const channel = activeChannel();
  const configured = channel.isConfigured();
  const redirected = configured && readResendConfig()?.redirectTo != null;
  const preview = selected
    ? renderEmail(selected.message, {
        ...(await renderContextFor(selected.message.orderId)),
        statusUrl: null,
      })
    : null;
  const tally = { pending: 0, sent: 0, failed: 0 } satisfies Record<OutboxStatus, number>;
  for (const e of entries) tally[e.status] += 1;

  const unsent = entries.filter((e) => e.status !== "sent");
  /* What another attempt could still deliver; a rejected address is not one. */
  const retryable = unsent.filter(worthSending).length;
  const onlyUnsent = ver === "sin-enviar";
  const shown = onlyUnsent ? unsent : entries;
  const sentNow = Number(sent) || 0;
  const failedNow = Number(failed) || 0;

  return (
    <Shell current="messages" operator={operator}>
      <PageHeader
        title="Correos"
        description={OPS.pages.messages}
        help={HELP.messages}
        actions={
          configured && retryable > 0 ? (
            <form action={retryEmailsAction}>
              <Submit className={styles.button}>
                {retryable === 1
                  ? "Enviar ahora el que falta"
                  : `Enviar ahora los ${retryable} que faltan`}
              </Submit>
            </form>
          ) : null
        }
      />

      {sent !== undefined ? (
        <p className={styles.flash} data-tone={failedNow > 0 ? "error" : "ok"} role="status">
          {sentNow === 0 && failedNow === 0
            ? "No había correos que enviar."
            : `${sentNow === 1 ? "Se envió 1 correo" : `Se enviaron ${sentNow} correos`}.${
                failedNow > 0
                  ? ` ${failedNow === 1 ? "1 no salió" : `${failedNow} no salieron`}: abajo ves el motivo.`
                  : ""
              }`}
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
            De los últimos {entries.length}: {tally.sent}{" "}
            {tally.sent === 1 ? "enviado" : "enviados"}, {tally.pending}{" "}
            {tally.pending === 1 ? "pendiente" : "pendientes"} y {tally.failed} que no{" "}
            {tally.failed === 1 ? "salió" : "salieron"}.
            {!configured
              ? ` ${OPS.outboxReason.noProvider}`
              : retryable > 0
                ? ` ${retryable === 1 ? "Uno se intentará otra vez solo, cada día. También puedes enviarlo ahora." : `${retryable} se intentarán otra vez solos, cada día. También puedes enviarlos ahora.`}`
                : ""}
          </p>
          {!configured ? (
            <p className={styles.hint}>
              Lo activa quien administra el sitio. Los correos guardados saldrán entonces.
            </p>
          ) : null}
          {!orderAccessConfigured() ? (
            <p className={styles.hint}>
              Los correos no llevan el enlace para seguir el pedido: piden guardar el número. Lo
              activa quien administra el sitio.
            </p>
          ) : null}
        </Section>

        {preview && selected ? (
          <Section
            id="vista-previa"
            title={OPS.messages[selected.message.kind]}
            aside={
              <Link
                href={onlyUnsent ? "/ops/mensajes?ver=sin-enviar" : "/ops/mensajes"}
                className={styles.textLink}
              >
                Cerrar
              </Link>
            }
          >
            <dl className={styles.facts}>
              <dt>Para</dt>
              <dd>
                {selected.message.recipient.role === "customer"
                  ? selected.message.recipient.email
                  : "El equipo de NEOGEN"}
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
              </dd>
              {selected.status !== "sent" && selected.lastError ? (
                <>
                  <dt>Motivo</dt>
                  <dd>{reasonOf(selected)}</dd>
                </>
              ) : null}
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
          {entries.length > 0 ? (
            <nav aria-label="Filtrar correos" className={styles.tabGroups}>
              <ul className={styles.tabs}>
                <li>
                  <Link
                    href="/ops/mensajes"
                    className={styles.tab}
                    aria-current={onlyUnsent ? undefined : "page"}
                  >
                    Todos
                    <Count n={entries.length} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ops/mensajes?ver=sin-enviar"
                    className={styles.tab}
                    aria-current={onlyUnsent ? "page" : undefined}
                  >
                    Sin enviar
                    <Count n={unsent.length} alert={tally.failed > 0} />
                  </Link>
                </li>
              </ul>
            </nav>
          ) : null}
          {entries.length > 0 && shown.length === 0 ? (
            <EmptyState title="Todos los correos salieron." />
          ) : entries.length === 0 ? (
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
                  {shown.map((e) => (
                    <tr key={e.message.id} aria-current={e.message.id === id ? "true" : undefined}>
                      <td data-cell="name">
                        <Link
                          href={`/ops/mensajes?${onlyUnsent ? "ver=sin-enviar&" : ""}id=${encodeURIComponent(e.message.id)}#vista-previa`}
                          className={styles.rowLink}
                        >
                          {OPS.messages[e.message.kind]}
                        </Link>
                        <span className={styles.rowMeta}>Para: {recipientOf(e)}</span>
                        {e.status !== "sent" && e.lastError ? (
                          <span className={styles.rowMeta}>{reasonOf(e)}</span>
                        ) : null}
                      </td>
                      <td className={styles.nowrap} data-cell="state">
                        <State tone={OUTBOX_TONE[e.status]}>{OPS.outboxShort[e.status]}</State>
                      </td>
                      <td className={styles.nowrap} data-cell="order">
                        <Link href={`/ops/pedidos/${e.message.orderId}`} className={styles.mono}>
                          {e.message.orderId}
                        </Link>
                      </td>
                      <td className={styles.nowrap} data-cell="when">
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
