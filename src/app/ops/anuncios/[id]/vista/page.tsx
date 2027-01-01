import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { publicView } from "@/domain/announcement";
import { announcementRows } from "@/server/ops/announcementData";
import { requireOperator } from "@/server/ops/auth";

import panel from "../../../ops.module.css";
import { ANNOUNCEMENTS } from "../../../copy";
import { Shell } from "../../../Shell";
import { PageHeader } from "../../../ui";
import { Preview } from "../../Preview";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vista previa" };

/** Any announcement as a visitor would see it, published or not. Operators only. */
export default async function AnnouncementPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const operator = await requireOperator();
  const { id } = await params;
  const rows = await announcementRows(new Date().getTime());
  if (!rows) redirect("/ops/anuncios");
  const row = rows.find((r) => r.a.id === id);
  if (!row) notFound();
  const { a, status } = row;
  return (
    <Shell current="announcements" operator={operator}>
      <PageHeader
        title={a.name}
        description={`${ANNOUNCEMENTS.status[status]}. Así se ve al entrar a la tienda.`}
        back={{ href: "/ops/anuncios", label: "Anuncios" }}
        actions={
          <Link href={`/ops/anuncios/${id}`} className={panel.button}>
            Editar
          </Link>
        }
      />
      <div className={panel.column}>
        <Preview announcement={publicView(a, "es")} />
        {a.content.en ? (
          <>
            <h2 className={panel.panelTitle}>En el sitio en inglés</h2>
            <Preview announcement={publicView(a, "en")} />
          </>
        ) : null}
      </div>
    </Shell>
  );
}
