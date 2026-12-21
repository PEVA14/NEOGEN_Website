import { requireOperator } from "@/server/ops/auth";
import { importAction } from "@/server/ops/effectsActions";

import { EFFECTS } from "../../../copy";
import { Shell } from "../../../Shell";
import { PageHeader } from "../../../ui";
import { ImportForm } from "./ImportForm";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Importar textos" };

/**
 * IMPORT — paste or upload a CSV or JSON (the export's own shape), see the
 * plan, then confirm. Everything imported arrives as a draft; an unchanged
 * row is left as it is.
 */
export default async function EffectsImportPage() {
  const operator = await requireOperator();
  return (
    <Shell current="content" operator={operator}>
      <PageHeader
        back={{ href: "/ops/contenido/efectos", label: EFFECTS.title }}
        title="Importar textos"
        description="Exporta los textos, complétalos en una hoja de cálculo y súbelos aquí. Todo entra como borrador: importar nunca publica. Un borrador generado con IA no está verificado."
      />
      <ImportForm action={importAction} />
    </Shell>
  );
}
