import Link from "next/link";

import { PANEL_IMAGES, widthsFor } from "@/domain/announcement";
import {
  deactivateAnnouncementAction,
  deleteAnnouncementAction,
  duplicateAnnouncementAction,
} from "@/server/ops/announcements";
import { announcementRows } from "@/server/ops/announcementData";
import { requireOperator } from "@/server/ops/auth";

import { ConfirmSubmit, Submit } from "../client";
import { ANNOUNCEMENTS, OPS } from "../copy";
import { HELP } from "../help";
import panel from "../ops.module.css";
import { Flash, Shell } from "../Shell";
import { EmptyState, PageHeader, State } from "../ui";
import styles from "./anuncios.module.css";
import { AnnouncementTabs } from "./Tabs";
import { moment, sentence } from "./words";

import type { AnnouncementRow } from "@/server/ops/announcementData";
import type { AnnouncementStatus } from "@/domain/announcement";
import type { Metadata } from "next";
import type { Tone } from "../lifecycle";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Anuncios" };

const TONE: Record<AnnouncementStatus, Tone> = {
  active: "good",
  scheduled: "active",
  draft: "quiet",
  disabled: "warn",
  finished: "quiet",
};

/** When it is seen, in one line, and why it ends then if another one ends it. */
function dates({ a, status, window: w }: AnnouncementRow, now: number): string {
  const at = (iso: string) => moment(iso, now);
  const next = w?.endedBy
    ? `, cuando ${status === "finished" ? "empezó" : "empiece"} «${w.endedBy.name}»`
    : "";
  if (status === "active" && w) {
    return w.end ? `Se ve hasta el ${at(w.end)}${next}.` : "Se ve hasta que lo desactives.";
  }
  if (status === "scheduled" && w) {
    return `Empieza el ${at(w.start)}${w.end ? ` y termina el ${at(w.end)}${next}` : ", sin fecha de fin"}.`;
  }
  if (status === "finished" && w?.end) return `Terminó el ${at(w.end)}${next}.`;
  if (status === "disabled") return `Lo desactivó ${a.updatedBy} el ${at(a.updatedAt)}.`;
  return `Último cambio: ${at(a.updatedAt)}, ${a.updatedBy}.`;
}

/**
 * ANNOUNCEMENTS — what visitors see now, in the first line; then every
 * announcement with what can be done with it. What cannot be undone asks.
 */
export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const operator = await requireOperator();
  const { ok, error } = await searchParams;
  const now = new Date().getTime();
  const rows = await announcementRows(now);
  const active = rows?.find((r) => r.status === "active");
  const next = rows?.find((r) => r.status === "scheduled");

  return (
    <Shell current="announcements" operator={operator}>
      <PageHeader
        title="Anuncios"
        description={OPS.pages.announcements}
        help={HELP.announcements}
        actions={
          rows?.length ? (
            <Link href="/ops/anuncios/nuevo" className={panel.button}>
              Crear anuncio
            </Link>
          ) : null
        }
      />
      <AnnouncementTabs current="announcements" />
      <Flash ok={ok} error={error} />

      {rows === null ? (
        <EmptyState title="Los anuncios no están disponibles en este momento.">
          <p>
            La tienda, los pedidos y los pagos funcionan igual. Si el aviso sigue aquí en unos
            minutos, dile a quien administra el sitio que falta actualizar la base de datos.
          </p>
        </EmptyState>
      ) : rows.length === 0 ? (
        <EmptyState
          title="Todavía no hay anuncios."
          action={
            <Link href="/ops/anuncios/nuevo" className={panel.button}>
              Crear anuncio
            </Link>
          }
        >
          <p>
            Sirven para una felicitación, los envíos en días festivos o una promoción. Puedes
            escribir uno con calma: nadie lo ve hasta que lo publiques.
          </p>
        </EmptyState>
      ) : (
        <div className={panel.column}>
          <p className={styles.now}>
            {active ? (
              <>
                Quien entra a la tienda ve <strong>{active.a.name}</strong>.
              </>
            ) : (
              "Ahora la tienda no muestra ningún anuncio."
            )}
            {next
              ? ` El siguiente empieza el ${moment(next.window!.start, now)}: «${next.a.name}».`
              : ""}
          </p>
          <ul className={styles.list} aria-label="Todos los anuncios">
            {rows.map((row) => (
              <Row key={row.a.id} row={row} rows={rows} now={now} />
            ))}
          </ul>
        </div>
      )}
    </Shell>
  );
}

function Row({
  row,
  rows,
  now,
}: {
  row: AnnouncementRow;
  rows: readonly AnnouncementRow[];
  now: number;
}) {
  const { a, status } = row;
  const { image, title } = a.content;
  const live = status === "active" || status === "scheduled";
  /* Taking down a scheduled one gives its time back to the one it would have ended. */
  const freed = rows.find(
    (r) => r.window?.endedBy?.id === a.id && (r.status === "active" || r.status === "scheduled"),
  );
  return (
    <li className={styles.row}>
      <Link href={`/ops/anuncios/${a.id}/vista`} className={styles.cover} tabIndex={-1} aria-hidden>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${PANEL_IMAGES}/${image.id}/${widthsFor(image.width)[0]}`} alt="" />
        ) : (
          <span className={styles.coverText}>{title || a.name}</span>
        )}
      </Link>
      <div className={styles.about}>
        <State tone={TONE[status]} strong={status === "active"} label="Estado">
          {ANNOUNCEMENTS.status[status]}
        </State>
        <Link href={`/ops/anuncios/${a.id}`} className={styles.name}>
          {a.name}
        </Link>
        <p className={styles.dates}>{sentence(dates(row, now))}</p>
        {a.content.effects?.length ? (
          <p className={styles.dates}>
            Efectos:{" "}
            {a.content.effects
              .map((e) => `${ANNOUNCEMENTS.effects[e.id]} (${ANNOUNCEMENTS.places[e.place]})`)
              .join(", ")}
            .
          </p>
        ) : null}
      </div>
      <div className={styles.acts} style={{ gridColumn: "1 / -1" }}>
        <Link href={`/ops/anuncios/${a.id}`} aria-label={`Editar: ${a.name}`}>
          Editar
        </Link>
        <Link href={`/ops/anuncios/${a.id}/vista`} aria-label={`Vista previa: ${a.name}`}>
          Vista previa
        </Link>
        <form action={duplicateAnnouncementAction}>
          <input type="hidden" name="id" value={a.id} />
          <Submit className={panel.linkButton} label={`Duplicar: ${a.name}`}>
            Duplicar
          </Submit>
        </form>
        {live ? (
          <form action={deactivateAnnouncementAction}>
            <input type="hidden" name="id" value={a.id} />
            <ConfirmSubmit
              className={panel.linkButton}
              label="Desactivar"
              title={`¿Desactivar «${a.name}»?`}
              confirm="Desactivar"
            >
              <p>
                {status === "active"
                  ? "Deja de verse en la tienda en este momento."
                  : "No aparecerá en la fecha programada."}{" "}
                Se guarda aquí y puedes publicarlo otra vez.
                {freed
                  ? sentence(
                      ` «${freed.a.name}» seguirá ${freed.a.endsAt ? `hasta el ${moment(freed.a.endsAt, now)}` : "hasta que lo desactives"}.`,
                    )
                  : ""}
              </p>
            </ConfirmSubmit>
          </form>
        ) : null}
        <form action={deleteAnnouncementAction}>
          <input type="hidden" name="id" value={a.id} />
          <ConfirmSubmit
            className={panel.linkButton}
            label="Eliminar"
            title={`¿Eliminar «${a.name}»?`}
            confirm="Eliminar para siempre"
            variant="danger"
          >
            <p>
              {status === "active" ? "Deja de verse en la tienda en este momento. " : ""}
              Se borra con su texto y su fotografía, y no se puede recuperar.
              {live ? " Si quieres conservarlo, usa «Desactivar»." : ""}
            </p>
          </ConfirmSubmit>
        </form>
      </div>
    </li>
  );
}
