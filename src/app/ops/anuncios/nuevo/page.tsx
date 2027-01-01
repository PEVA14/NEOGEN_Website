import { randomBytes } from "node:crypto";

import { redirect } from "next/navigation";

import { announcementRows } from "@/server/ops/announcementData";
import { requireOperator } from "@/server/ops/auth";

import { Shell } from "../../Shell";
import { PageHeader } from "../../ui";
import { EditorPage } from "../EditorPage";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Nuevo anuncio" };

/** The id is made here, so sending the same form twice creates one announcement. */
export default async function NewAnnouncementPage() {
  const operator = await requireOperator();
  const now = new Date().getTime();
  const rows = await announcementRows(now);
  if (!rows) redirect("/ops/anuncios");
  const id = `an_${randomBytes(12).toString("base64url")}`;
  return (
    <Shell current="announcements" operator={operator}>
      <PageHeader
        title="Nuevo anuncio"
        description="Nadie lo ve hasta que lo publiques."
        back={{ href: "/ops/anuncios", label: "Anuncios" }}
      />
      <EditorPage id={id} row={null} rows={rows} now={now} />
    </Shell>
  );
}
