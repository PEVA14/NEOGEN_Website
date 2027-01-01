import { notFound, redirect } from "next/navigation";

import { announcementRows } from "@/server/ops/announcementData";
import { requireOperator } from "@/server/ops/auth";

import { ANNOUNCEMENTS } from "../../copy";
import { Flash, Shell } from "../../Shell";
import { PageHeader } from "../../ui";
import { EditorPage } from "../EditorPage";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Editar anuncio" };

const ABOUT = {
  draft: "Nadie lo ve hasta que lo publiques.",
  scheduled: "Aparecerá solo en su fecha.",
  active: "Se ve ahora en la tienda: lo que guardes aquí cambia allá.",
  finished: "Ya no se ve. Puedes publicarlo otra vez.",
  disabled: "No se ve en la tienda. Puedes publicarlo otra vez.",
} as const;

export default async function AnnouncementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const operator = await requireOperator();
  const [{ id }, { ok, error }] = await Promise.all([params, searchParams]);
  const now = new Date().getTime();
  const rows = await announcementRows(now);
  if (!rows) redirect("/ops/anuncios");
  const row = rows.find((r) => r.a.id === id);
  if (!row) notFound();
  return (
    <Shell current="announcements" operator={operator}>
      <PageHeader
        title={row.a.name}
        description={`${ANNOUNCEMENTS.status[row.status]}. ${ABOUT[row.status]}`}
        back={{ href: "/ops/anuncios", label: "Anuncios" }}
      />
      <Flash ok={ok} error={error} />
      <EditorPage id={id} row={row} rows={rows} now={now} />
    </Shell>
  );
}
