import { DEFAULT_NOTICES } from "@/domain/notices";
import { getDictionary } from "@/i18n/getDictionary";
import { demandNow, noticeCatalogue } from "@/server/notices";
import { requireOperator } from "@/server/ops/auth";
import { noticeStore } from "@/server/persistence";

import { OPS } from "../../copy";
import { HELP } from "../../help";
import { Flash, Shell } from "../../Shell";
import { EmptyState, PageHeader } from "../../ui";
import { AnnouncementTabs } from "../Tabs";
import { Editor } from "./Editor";

import type { SavedNotices } from "@/domain/notices";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notificaciones" };

/** What the small notices may say, where they stand, and how they look. */
export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const operator = await requireOperator();
  const { ok, error } = await searchParams;
  let saved: SavedNotices | null = null;
  let available = true;
  try {
    saved = await noticeStore().read();
  } catch {
    available = false;
  }
  const [demand, es, en] = await Promise.all([
    available ? demandNow() : null,
    getDictionary("es"),
    getDictionary("en"),
  ]);

  return (
    <Shell current="announcements" operator={operator}>
      <PageHeader title="Notificaciones" description={OPS.pages.notices} help={HELP.notices} />
      <AnnouncementTabs current="notices" />
      <Flash ok={ok} error={error} />
      {available ? (
        <Editor
          /* A save, here or elsewhere, brings a fresh form. */
          key={saved?.version ?? 0}
          saved={saved?.settings ?? DEFAULT_NOTICES}
          version={saved?.version ?? 0}
          demand={demand}
          catalogue={noticeCatalogue()}
          copy={{ es: es.notices, en: en.notices }}
          now={new Date().getTime()}
        />
      ) : (
        <EmptyState title="Las notificaciones no están disponibles en este momento.">
          <p>
            La tienda, los pedidos y los pagos funcionan igual, y la tienda no muestra ninguna. Si
            el aviso sigue aquí en unos minutos, dile a quien administra el sitio que falta
            actualizar la base de datos.
          </p>
        </EmptyState>
      )}
    </Shell>
  );
}
