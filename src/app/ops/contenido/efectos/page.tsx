import Link from "next/link";

import {
  approvalBlockers,
  countRows,
  EFFECT_FILTERS,
  effectFindings,
  filterRows,
  isPublishable,
  type EffectsFilter,
  type EffectsRow,
} from "@/content/effects/rules";
import { publishedProducts } from "@/data/catalog";
import { EffectsStoreError, effectsWritable, readEffects } from "@/server/effects/store";
import { requireOperator } from "@/server/ops/auth";
import { bulkStatusAction } from "@/server/ops/effectsActions";

import { dateTime, EFFECTS } from "../../copy";
import { HELP } from "../../help";
import styles from "../../ops.module.css";
import { Flash, Shell } from "../../Shell";
import { EmptyState, Fold, PageHeader, State } from "../../ui";
import { BulkBar } from "./BulkBar";
import local from "./effects.module.css";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Textos de producto" };

/**
 * SIMPLE EFFECTS — every published product, what it says, and its status.
 * Built for going through 85 products: the tabs say what is missing,
 * waiting or approved; the warnings column is advisory (only an unknown tag
 * blocks approval); the bulk bar approves or unpublishes a selection.
 */
export default async function EffectsListPage({
  searchParams,
}: {
  searchParams: Promise<{
    vista?: string;
    q?: string;
    ok?: string;
    error?: string;
    n?: string;
    u?: string;
    skip?: string;
  }>;
}) {
  const operator = await requireOperator();
  const { vista, q = "", ok, error, n, u, skip } = await searchParams;
  const filter: EffectsFilter = EFFECT_FILTERS.includes(vista as EffectsFilter)
    ? (vista as EffectsFilter)
    : "all";

  let file;
  try {
    file = await readEffects();
  } catch (e) {
    return (
      <Shell current="content" operator={operator}>
        <Flash error={e instanceof EffectsStoreError ? e.code : "unreadable"} />
      </Shell>
    );
  }

  const rows: EffectsRow[] = publishedProducts.map((p) => {
    const entry = file.entries[p.slug] ?? null;
    return {
      slug: p.slug,
      name: p.name,
      entry,
      findings: entry ? effectFindings(entry, file.vocabulary) : [],
    };
  });
  const counts = countRows(rows);
  const shown = filterRows(rows, { filter, query: q });
  const labels = new Map(file.vocabulary.map((t) => [t.id, t.label.es]));
  const href = (f: EffectsFilter) =>
    `/ops/contenido/efectos${f === "all" ? "" : `?vista=${f}`}${q ? `${f === "all" ? "?" : "&"}q=${encodeURIComponent(q)}` : ""}`;

  return (
    <Shell current="content" operator={operator}>
      <PageHeader
        title={EFFECTS.title}
        description={EFFECTS.intro}
        help={HELP.content}
        actions={
          <Link
            href="/ops/contenido/efectos/etiquetas"
            className={styles.button}
            data-variant="quiet"
          >
            Etiquetas ({file.vocabulary.length})
          </Link>
        }
      />
      {ok === "effects_bulk_approved" || ok === "effects_bulk_draft" ? (
        <BulkSummary
          approved={ok === "effects_bulk_approved"}
          changed={Number(n) || 0}
          unchanged={Number(u) || 0}
          skipped={(skip ?? "")
            .split(",")
            .map((slug) => rows.find((r) => r.slug === slug))
            .filter((r): r is EffectsRow => Boolean(r))
            .map((r) => ({
              slug: r.slug,
              name: r.name,
              blockers: r.entry ? approvalBlockers(r.entry, file.vocabulary) : [],
            }))}
        />
      ) : (
        <Flash ok={ok} error={error} />
      )}

      {(await effectsWritable()) ? null : (
        <p className={styles.notice}>
          <strong>Aquí solo se pueden leer.</strong> Los textos se cambian en la copia del sitio de
          quien lo administra, que después lo publica. Pídele el cambio.
        </p>
      )}

      <nav aria-label="Estados" className={styles.tabGroups}>
        <ul className={styles.tabs}>
          {EFFECT_FILTERS.map((f) => (
            <li key={f}>
              <Link
                href={href(f)}
                className={styles.tab}
                aria-current={f === filter ? "page" : undefined}
              >
                {EFFECTS.filters[f]}
                <span className={styles.count}>{counts[f]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <form className={styles.search} role="search" action="/ops/contenido/efectos">
        {filter !== "all" ? <input type="hidden" name="vista" value={filter} /> : null}
        <label className="sr-only" htmlFor="q">
          Buscar producto
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          className={styles.input}
          placeholder="Nombre del producto"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className={styles.button} data-variant="quiet">
          Buscar
        </button>
        {q ? (
          <Link href={href(filter)} className={styles.button} data-variant="quiet">
            Limpiar
          </Link>
        ) : null}
      </form>

      <BulkBar action={bulkStatusAction} vista={filter === "all" ? "" : filter} q={q} />

      {shown.length === 0 ? (
        <EmptyState
          title={q ? `Ningún producto coincide con «${q}».` : "Ningún producto en esta vista."}
        >
          {q ? "Busca por el nombre del producto." : null}
        </EmptyState>
      ) : (
        <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Productos">
          <table className={`${styles.table} ${local.list}`}>
            <caption className="sr-only">
              {EFFECTS.filters[filter]}: {shown.length} productos
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Seleccionar</span>
                </th>
                <th scope="col">Producto</th>
                <th scope="col">Estado</th>
                <th scope="col">Lo que dice</th>
                <th scope="col">Editado</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ slug, name, entry, findings }) => {
                const live = isPublishable(entry ?? undefined, file.vocabulary);
                const errors = findings.filter((f) => f.level === "error").length;
                const warnings = findings.length - errors;
                return (
                  <tr key={slug}>
                    <td className={local.selectCell} data-cell="select">
                      <input
                        type="checkbox"
                        name="slug"
                        value={slug}
                        form="bulk-status"
                        disabled={!entry}
                        aria-label={`Seleccionar ${name}`}
                        className={local.selectBox}
                      />
                    </td>
                    <td>
                      <Link
                        href={`/ops/contenido/efectos/${encodeURIComponent(slug)}`}
                        className={styles.rowLink}
                        title={slug}
                      >
                        {name}
                      </Link>
                    </td>
                    <td>
                      {entry ? (
                        <State tone={live ? "good" : entry.status === "review" ? "warn" : "quiet"}>
                          {EFFECTS.status[entry.status]}
                          {entry.status === "approved" && !live ? " · incompleto" : ""}
                        </State>
                      ) : (
                        <span className={styles.muted}>—</span>
                      )}
                    </td>
                    <td className={local.textCell} data-cell="text">
                      {entry?.description.es || (
                        <span className={styles.muted}>Todavía sin texto</span>
                      )}
                      {entry?.tags.length ? (
                        <span className={styles.rowMeta}>
                          Etiquetas: {entry.tags.map((id) => labels.get(id) ?? id).join(", ")}
                        </span>
                      ) : null}
                      <span className={styles.chips}>
                        {entry && !entry.description.en ? (
                          <span className={styles.chip} data-tone="quiet">
                            Falta en inglés
                          </span>
                        ) : null}
                        {errors > 0 ? (
                          <span className={styles.chip} data-tone="bad">
                            {errors} etiqueta{errors > 1 ? "s" : ""} desconocida
                            {errors > 1 ? "s" : ""}
                          </span>
                        ) : null}
                        {warnings > 0 ? (
                          <span className={styles.chip} data-tone="wait">
                            {warnings} aviso{warnings > 1 ? "s" : ""}
                          </span>
                        ) : null}
                        {entry?.source === "import" ? (
                          <span className={styles.chip} data-tone="quiet">
                            Importado
                          </span>
                        ) : null}
                      </span>
                    </td>
                    <td className={local.nowrapSmall} data-cell="when">
                      {entry?.updatedAt ? (
                        <>
                          {dateTime.format(new Date(entry.updatedAt))}
                          <br />
                          <span className={styles.muted}>{entry.updatedBy}</span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className={`${styles.hint} ${local.foot}`}>
        La tienda solo muestra textos aprobados, y solo después de volver a publicarla con el
        archivo actualizado.
      </p>
      <div className={styles.folds}>
        <Fold
          id="archivo"
          title="Importar o exportar todos los textos"
          hint="Para editarlos en una hoja de cálculo."
        >
          <div className={styles.actions}>
            <Link
              href="/ops/contenido/efectos/importar"
              className={styles.button}
              data-variant="quiet"
            >
              Importar
            </Link>
            {/* A file download, not a page: a plain link, so the browser saves it. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/ops/contenido/efectos/exportar?formato=csv"
              className={styles.button}
              data-variant="quiet"
            >
              Exportar CSV
            </a>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/ops/contenido/efectos/exportar?formato=json"
              className={styles.button}
              data-variant="quiet"
            >
              Exportar JSON
            </a>
          </div>
        </Fold>
      </div>
    </Shell>
  );
}

/** What a bulk change did — including, by name, every entry it left alone. */
function BulkSummary({
  approved,
  changed,
  unchanged,
  skipped,
}: {
  approved: boolean;
  changed: number;
  unchanged: number;
  skipped: readonly { slug: string; name: string; blockers: readonly string[] }[];
}) {
  const one = changed === 1;
  const verb = approved
    ? one
      ? "aprobado"
      : "aprobados"
    : one
      ? "pasado a borrador"
      : "pasados a borrador";
  return (
    <div className={styles.flash} data-tone={skipped.length ? "error" : "ok"} role="status">
      <p className={local.bulkLine}>
        {changed} texto{one ? "" : "s"} {verb}.
        {unchanged ? ` ${unchanged} ya lo estaba${unchanged === 1 ? "" : "n"}.` : ""}
        {approved && changed
          ? " La tienda los muestra cuando se vuelva a publicar con este archivo."
          : ""}
      </p>
      {skipped.length ? (
        <>
          <p className={local.bulkLine}>
            {skipped.length} no se aprobaron y quedaron como estaban:
          </p>
          <ul className={local.bulkSkipped}>
            {skipped.map((x) => (
              <li key={x.slug}>
                <Link
                  href={`/ops/contenido/efectos/${encodeURIComponent(x.slug)}`}
                  className={styles.rowLink}
                >
                  {x.name}
                </Link>{" "}
                — {x.blockers.map((b) => EFFECTS.blockers[b] ?? b).join("; ")}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
