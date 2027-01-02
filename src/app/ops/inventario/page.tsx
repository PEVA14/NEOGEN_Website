import { randomBytes } from "node:crypto";

import Link from "next/link";

import { LOTS } from "@/data/quality";
import { ADJUSTMENT_REASONS, available } from "@/domain/inventory";
import { stockAction } from "@/server/ops/actions";
import { requireOperator } from "@/server/ops/auth";
import { isLow, LOW_STOCK, skuLabel, skuOptions } from "@/server/ops/data";
import { lotsFor } from "@/server/orders";
import { inventoryStore, orderRepository } from "@/server/persistence";

import { Submit } from "../client";
import { dateTime, OPS } from "../copy";
import styles from "../ops.module.css";
import { Flash, Shell } from "../Shell";
import { Count, EmptyState, Fold, PageHeader, Section, State } from "../ui";
import { StockForm } from "./StockForm";

import type { LotStatus } from "@/data/quality";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inventario" };

const LOT_STATUS: Record<LotStatus, string> = {
  "in-stock": "En almacén",
  reserved: "Reservado",
  depleted: "Agotado",
  quarantined: "En cuarentena",
  retired: "Retirado",
};

const FILTERS = ["todos", "agotados", "pocos", "contados", "sin-contar"] as const;
type Filter = (typeof FILTERS)[number];
const FILTER_LABEL: Record<Filter, string> = {
  todos: "Todos",
  agotados: "Agotados",
  pocos: "Quedan pocos",
  contados: "Contados",
  "sin-contar": "Sin contar",
};

/** "+3", "−2", or nothing: a movement's effect on one column. */
function delta(n: number): string {
  if (n === 0) return "";
  return n > 0 ? `+${n}` : `−${Math.abs(n)}`;
}

/** Lowercase, without accents: how a person types a product's name. */
const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/**
 * INVENTORY — every product, how many there are, and one button to change it.
 *
 * Choose a product, say what happened, see the result before saving. An
 * uncounted product is untracked: it sells without limit, and its row says so
 * rather than showing a zero that would read as "sold out". Every change is a
 * ledger movement with a reason and a name.
 *
 * Lots are listed from the quality registry (`data/quality/lots.ts`), which is
 * empty until stock is received with its paperwork. The supplier's batch
 * reference is never shown here or anywhere a customer could reach.
 */
export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    ok?: string;
    error?: string;
    ver?: string;
    q?: string;
    producto?: string;
  }>;
}) {
  const operator = await requireOperator();
  const { ok, error, ver, q, producto } = await searchParams;
  const store = inventoryStore();
  const [levels, movements] = await Promise.all([store.levels(), store.movements({ limit: 50 })]);
  const options = skuOptions();
  /* One idempotency key per rendered form: a double submit records one change. */
  const newKey = () => randomBytes(12).toString("base64url");

  const byId = new Map(levels.map((l) => [l.variantId, l]));
  /* A counted SKU that has left the catalogue still has stock: keep its row. */
  const known = new Set(options.map((o) => o.id));
  const products = [
    ...options,
    ...levels
      .filter((l) => !known.has(l.variantId))
      .map((l) => ({ id: l.variantId, label: skuLabel(l.variantId) })),
  ].map((o) => ({ ...o, level: byId.get(o.id) ?? null }));

  const groups: Record<Filter, typeof products> = {
    todos: products,
    agotados: products.filter((p) => p.level && available(p.level) <= 0),
    pocos: products.filter((p) => p.level && isLow(p.level)),
    contados: products.filter((p) => p.level),
    "sin-contar": products.filter((p) => !p.level),
  };
  const search = (q ?? "").trim().slice(0, 80);
  const filter: Filter = FILTERS.includes(ver as Filter)
    ? (ver as Filter)
    : search || levels.length === 0
      ? "todos"
      : "contados";
  const shown = groups[filter].filter((p) => plain(`${p.label} ${p.id}`).includes(plain(search)));

  const selected = known.has(producto ?? "") ? products.find((p) => p.id === producto) : undefined;
  /* Who has this product set aside, oldest first: who gets what arrives. */
  const holders = selected?.level?.reserved
    ? await Promise.all(
        (await store.heldBy(selected.id)).slice(0, 10).map(async (h) => ({
          ...h,
          name: (await orderRepository().get(h.orderId))?.contact.name ?? h.orderId,
        })),
      )
    : [];
  const rowHref = (id: string) => {
    const params = new URLSearchParams({ ver: filter });
    if (search) params.set("q", search);
    params.set("producto", id);
    return `/ops/inventario?${params}#registrar`;
  };

  return (
    <Shell current="inventory" operator={operator}>
      <PageHeader title="Inventario" description={OPS.pages.inventory} />
      <Flash ok={ok} error={error} />

      <div className={styles.column}>
        {selected ? (
          <Section
            id="registrar"
            title={selected.label}
            aside={
              <Link href={`/ops/inventario?ver=${filter}`} className={styles.textLink}>
                Cerrar
              </Link>
            }
          >
            <StockForm
              key={selected.id}
              variantId={selected.id}
              level={
                selected.level
                  ? { onHand: selected.level.onHand, reserved: selected.level.reserved }
                  : null
              }
              lots={lotsFor(selected.id).map((l) => l.id)}
              formKey={newKey()}
            />
            {holders.length > 0 ? (
              <div className={styles.subsection}>
                <h3 className={styles.formTitle}>Pedidos que tienen unidades apartadas</h3>
                <ul className={styles.plainList}>
                  {holders.map((h) => (
                    <li key={h.orderId} className={styles.spreadRow}>
                      <Link href={`/ops/pedidos/${h.orderId}`}>{h.name}</Link>
                      <span>
                        {h.quantity} {h.quantity === 1 ? "unidad" : "unidades"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Section>
        ) : (
          <p className={styles.sentence}>
            <strong>Para cambiar una cantidad,</strong> busca el producto y pulsa «Actualizar». Los
            pedidos apartan y descuentan sus unidades solos.
          </p>
        )}

        <section id="existencias" aria-labelledby="existencias-title">
          <h2 id="existencias-title" className="sr-only">
            Productos
          </h2>
          <nav aria-label="Filtrar productos" className={styles.tabGroups}>
            <ul className={styles.tabs}>
              {FILTERS.map((f) => (
                <li key={f}>
                  <Link
                    href={`/ops/inventario?ver=${f}`}
                    className={styles.tab}
                    aria-current={f === filter && !search ? "page" : undefined}
                  >
                    {FILTER_LABEL[f]}
                    <Count n={groups[f].length} alert={f === "agotados"} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.listHead}>
            <p className={styles.listHelp}>
              {search
                ? `${shown.length} ${shown.length === 1 ? "resultado" : "resultados"} de «${search}».`
                : filter === "sin-contar"
                  ? "La tienda los ofrece con envío normal, aunque no haya. Si no tienes, cuéntalos en cero."
                  : filter === "agotados"
                    ? "La tienda los vende sobre pedido. «Faltan» es lo que ya se vendió y aún no llega."
                    : filter === "pocos"
                      ? `Les quedan ${LOW_STOCK} unidades para vender, o menos.`
                      : levels.length === 0
                        ? "Todavía no cuentas ningún producto, así que la tienda los ofrece con envío normal. Cuenta también los que no tienes: en cero, se venden sobre pedido."
                        : "«Para vender» es lo que hay menos lo que ya pertenece a un pedido."}
            </p>
            <form className={styles.search} role="search" action="/ops/inventario">
              <label className="sr-only" htmlFor="q">
                Buscar producto
              </label>
              <input
                key={search}
                id="q"
                name="q"
                type="search"
                defaultValue={search}
                className={styles.input}
                placeholder="Nombre del producto"
                autoComplete="off"
                spellCheck={false}
              />
              <button type="submit" className={styles.button} data-variant="quiet">
                Buscar
              </button>
              {search ? (
                <Link href="/ops/inventario" className={styles.button} data-variant="quiet">
                  Limpiar
                </Link>
              ) : null}
            </form>
          </div>

          {shown.length === 0 ? (
            <EmptyState
              title={
                search
                  ? `Ningún producto coincide con «${search}».`
                  : filter === "agotados"
                    ? "Ningún producto está agotado."
                    : filter === "pocos"
                      ? "Ningún producto está por acabarse."
                      : filter === "contados"
                        ? "Todavía no cuentas ningún producto."
                        : "Ya contaste todos los productos."
              }
            />
          ) : (
            <div
              className={styles.tableWrap}
              tabIndex={0}
              role="region"
              aria-label="Existencias por producto"
            >
              <table className={`${styles.table} ${styles.stockTable}`}>
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col" className={styles.num}>
                      En almacén
                    </th>
                    <th scope="col" className={styles.num}>
                      Apartadas
                    </th>
                    <th scope="col" className={styles.num}>
                      Para vender
                    </th>
                    <th scope="col">Último cambio</th>
                    <th scope="col">
                      <span className="sr-only">Cambiar la cantidad</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(({ id, label, level }) => {
                    const free = level ? available(level) : null;
                    return (
                      <tr key={id} aria-current={id === selected?.id ? "true" : undefined}>
                        <td data-cell="name">
                          <span className={styles.rowName}>{label}</span>
                        </td>
                        {level && free !== null ? (
                          <>
                            <td className={styles.num} data-label="En almacén">
                              {level.onHand}
                            </td>
                            <td className={styles.num} data-label="Apartadas">
                              {level.reserved}
                            </td>
                            <td className={styles.num} data-label="Para vender">
                              {free <= 0 ? (
                                <State tone="bad" strong>
                                  {free < 0
                                    ? free === -1
                                      ? "Falta 1"
                                      : `Faltan ${-free}`
                                    : "0 · agotado"}
                                </State>
                              ) : isLow(level) ? (
                                <State tone="warn" strong>
                                  {free} · quedan pocos
                                </State>
                              ) : (
                                <strong>{free}</strong>
                              )}
                            </td>
                            <td className={styles.nowrap} data-cell="when">
                              {dateTime.format(new Date(level.updatedAt))}
                            </td>
                          </>
                        ) : (
                          <td colSpan={4} className={styles.muted} data-cell="uncounted">
                            Sin contar: se ofrece con envío normal
                          </td>
                        )}
                        <td className={styles.num} data-cell="go">
                          {known.has(id) ? (
                            <Link
                              href={rowHref(id)}
                              className={styles.button}
                              data-variant="quiet"
                              aria-label={`${level ? "Actualizar" : "Contar"}: ${label}`}
                            >
                              {level ? "Actualizar" : "Contar"}
                            </Link>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className={styles.folds}>
          <Fold
            id="movimientos"
            title="Últimos cambios"
            hint="Quién cambió qué, y por qué. Los 50 más recientes."
          >
            {movements.length === 0 ? (
              <EmptyState compact>
                Todavía no hay cambios. Aparecen al contar un producto o cuando un pedido pagado
                aparta unidades.
              </EmptyState>
            ) : (
              <div
                className={styles.tableWrap}
                tabIndex={0}
                role="region"
                aria-label="Cambios de inventario"
              >
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Fecha</th>
                      <th scope="col">Producto</th>
                      <th scope="col">Qué pasó</th>
                      <th scope="col" className={styles.num}>
                        En almacén
                      </th>
                      <th scope="col" className={styles.num}>
                        Apartadas
                      </th>
                      <th scope="col">Quién o qué pedido</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movements.map((m) => (
                      <tr key={m.id}>
                        <td className={styles.nowrap}>{dateTime.format(new Date(m.at))}</td>
                        <td>
                          <span className={styles.rowName}>{skuLabel(m.variantId)}</span>
                        </td>
                        <td>
                          {m.reason
                            ? OPS.adjustments[m.reason]
                            : (OPS.movementKinds[m.kind] ?? m.kind)}
                          {m.lotId ? <span> · lote {m.lotId}</span> : null}
                          {m.note ? <span className={styles.rowMeta}>{m.note}</span> : null}
                        </td>
                        <td className={styles.num}>{delta(m.onHandDelta)}</td>
                        <td className={styles.num}>{delta(m.reservedDelta)}</td>
                        <td>
                          {m.orderId ? (
                            <Link href={`/ops/pedidos/${m.orderId}`} className={styles.rowLink}>
                              {m.orderId}
                            </Link>
                          ) : (
                            (m.actor ?? (m.source === "system" ? "sistema" : m.source))
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Fold>

          <Fold
            id="lotes"
            title="Lotes"
            hint={
              LOTS.length === 0
                ? "No hay lotes registrados. No hacen falta para vender ni enviar."
                : `${LOTS.length} registrados.`
            }
          >
            {LOTS.length === 0 ? (
              <EmptyState compact>
                <p>Es lo esperado hasta recibir mercancía con su documentación.</p>
                <p>
                  Los registra quien administra el sitio, con las fechas copiadas de los documentos.
                  Aquí no se genera ningún lote, fecha de caducidad ni certificado.
                </p>
              </EmptyState>
            ) : (
              <div
                className={styles.tableWrap}
                tabIndex={0}
                role="region"
                aria-label="Lotes registrados"
              >
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Lote</th>
                      <th scope="col">Producto</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Recibido</th>
                      <th scope="col">Caduca</th>
                      <th scope="col">Público</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LOTS.map((l) => (
                      <tr key={l.id}>
                        <td className={styles.mono}>{l.id}</td>
                        <td>{skuLabel(l.variantId)}</td>
                        <td>{LOT_STATUS[l.status]}</td>
                        <td>{l.receivedOn ?? "—"}</td>
                        <td>{l.expiresOn ?? "—"}</td>
                        <td>{l.publicVisibility ? "Sí" : "No"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Fold>

          <Fold
            id="avanzado"
            title="Formulario completo"
            hint="Para elegir tú el tipo de registro y el motivo exacto."
          >
            <form action={stockAction} className={styles.form}>
              <input type="hidden" name="key" value={newKey()} />
              <label className={styles.label}>
                <span className={styles.labelText}>Producto</span>
                <select name="variantId" className={styles.select} required>
                  {options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className={styles.formRow}>
                <label className={styles.label}>
                  <span className={styles.labelText}>Tipo</span>
                  <select name="mode" className={styles.select}>
                    <option value="count">Conteo (cantidad total)</option>
                    <option value="adjustment">Ajuste (suma o resta)</option>
                  </select>
                </label>
                <label className={styles.label}>
                  <span className={styles.labelText}>Cantidad</span>
                  <input name="quantity" type="number" step={1} required className={styles.input} />
                </label>
                <label className={styles.label}>
                  <span className={styles.labelText}>Motivo</span>
                  <select name="reason" className={styles.select}>
                    {ADJUSTMENT_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {OPS.adjustments[r]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <ul className={styles.hint}>
                <li>
                  <strong>Conteo</strong> fija el total que hay en almacén; no se suma a lo
                  anterior.
                </li>
                <li>
                  <strong>Ajuste</strong> suma o resta unidades (usa −3 para restar tres).
                </li>
                <li>No pueden quedar menos unidades que las ya apartadas para pedidos pagados.</li>
              </ul>
              <div className={styles.formRow}>
                {LOTS.length > 0 ? (
                  <label className={styles.label}>
                    <span className={styles.labelText}>Lote (opcional)</span>
                    <select name="lotId" className={styles.select}>
                      <option value="">—</option>
                      {LOTS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.id} · {skuLabel(l.variantId)}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                <label className={styles.label}>
                  <span className={styles.labelText}>Nota (opcional)</span>
                  <input name="note" className={styles.input} maxLength={300} />
                </label>
              </div>
              <div>
                <Submit className={styles.button} variant="quiet">
                  Registrar
                </Submit>
              </div>
            </form>
          </Fold>
        </div>
      </div>
    </Shell>
  );
}
