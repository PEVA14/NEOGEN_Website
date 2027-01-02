import {
  oldestFirst,
  ORDER_VIEWS,
  orderColumns,
  STALLED_BOOKING_MS,
  STALLED_PAYMENT_MS,
  VIEW_PREDICATES,
} from "../attention";
import { indexedRefs } from "../repository";
import { BEFORE_PAID, ONCE_PAID, UNDATED_SHOWN } from "../sales";
import { SEARCH_ACCENTS, searchTerms } from "../search";
import { upgradeOrder } from "../upgrade";

import type { SqlClient } from "@/lib/sql";
import type { OrderView } from "../attention";
import type { Order } from "../types";
import type { OrderRepository, SaveResult } from "../repository";

/**
 * THE DURABLE ORDER STORE — Postgres, behind the same `OrderRepository`.
 *
 * Every property the in-memory adapter promises, the database now enforces:
 *
 *   VERSIONED WRITES. `save` is `UPDATE … WHERE version = $base`, so a stale
 *   copy cannot overwrite a newer order — the loser gets `version_conflict`
 *   and `mutate` re-decides against fresh state.
 *
 *   GLOBAL EVENT DEDUPLICATION. Provider event ids live in a table whose
 *   primary key is the id, written in the same transaction as the order.
 *
 *   EVERY REFERENCE, FOREVER. Each attempt's provider reference is indexed,
 *   so a late webhook for an earlier attempt still finds its order.
 *
 * The schema is `db/migrations/001_orders.sql`. The order itself is stored as
 * `jsonb`; the columns beside it exist to be constrained and queried.
 */
interface OrderRow {
  version: number;
  data: Omit<Order, "version">;
}

function toOrder(row: OrderRow): Order {
  return upgradeOrder({ ...row.data, version: Number(row.version) } as Order);
}

/** `hasMadeToOrder`, in SQL. */
const MADE_TO_ORDER = `jsonb_path_exists(data, '$.lines[*] ? (@.madeToOrder == true)')`;

/**
 * A view as a WHERE clause over the indexed columns, from the same predicate
 * table the memory store interprets. Parameters are appended to `params`;
 * nothing from a request is ever interpolated into the SQL text.
 */
function viewClause(view: OrderView, params: unknown[], now: string): string {
  const p = VIEW_PREDICATES[view];
  const parts: string[] = [];
  const bind = (value: unknown) => {
    params.push(value);
    return `$${params.length}`;
  };
  if (p.attention) {
    /* The stored column holds state and event reasons. The two TIME-based ones
       of `attentionReasons` are decided here, and must say exactly the same:
         payment_stalled    a provider-answered payment unsettled for too long
         shipping_unbooked  a paid, quoted order still without a label */
    const payment = new Date(Date.parse(now) - STALLED_PAYMENT_MS).toISOString();
    const booking = new Date(Date.parse(now) - STALLED_BOOKING_MS).toISOString();
    parts.push(
      `(attention
        or (state = 'payment_processing' and provider_ref is not null and updated_at < ${bind(payment)})
        or (state = 'paid'
            and coalesce(
              case when ${MADE_TO_ORDER} then (data -> 'milestones' ->> 'preparing')::timestamptz end,
              (data -> 'milestones' ->> 'paid')::timestamptz,
              updated_at) < ${bind(booking)}
            and jsonb_typeof(data -> 'cancellation') is distinct from 'object'
            and (
              (fulfilment_state in ('queued', 'preparing', 'ready_to_ship')
                and not (fulfilment_state = 'queued' and ${MADE_TO_ORDER})
                and shipment_state in ('not_shipped', 'returned')
                and jsonb_typeof(data -> 'delivery' -> 'quote') = 'object')
              or (shipment_state = 'pending' and exists (
                select 1 from jsonb_array_elements(data -> 'shipments') s
                 where s ->> 'state' = 'pending'
                   and s -> 'booking' ->> 'status' = 'requested'
                   and s ->> 'providerRef' is null))
            )))`,
    );
  }
  if (p.payment) parts.push(`state = any(${bind([...p.payment])}::text[])`);
  if (p.fulfilment) parts.push(`fulfilment_state = any(${bind([...p.fulfilment])}::text[])`);
  if (p.notFulfilment) {
    parts.push(`not (fulfilment_state = any(${bind([...p.notFulfilment])}::text[]))`);
  }
  if (p.shipment) parts.push(`shipment_state = any(${bind([...p.shipment])}::text[])`);
  return parts.length ? parts.join(" and ") : "true";
}

/** What `matchesSearch` reads, as one lowercase, unaccented line of text. */
const SEARCH_TEXT = `translate(lower(concat_ws(' ',
  id,
  data -> 'contact' ->> 'email',
  data -> 'contact' ->> 'name',
  data -> 'shipping' ->> 'recipient',
  (select string_agg(s ->> 'trackingNumber', ' ')
     from jsonb_array_elements(
       case when jsonb_typeof(data -> 'shipments') = 'array' then data -> 'shipments' else '[]'::jsonb end
     ) s)
)), '${SEARCH_ACCENTS.from}', '${SEARCH_ACCENTS.to}')`;

const SEARCH_PHONE = `regexp_replace(coalesce(data -> 'contact' ->> 'phone', ''), '[^0-9]', '', 'g')`;

/** `matchesSearch` in SQL: every word as a literal substring, or the phone's digits. */
function searchClause(search: string | null | undefined, params: unknown[]): string | null {
  const terms = searchTerms(search);
  if (!terms) return null;
  const bind = (value: string) => {
    params.push(value);
    return `$${params.length}::text`;
  };
  const words = terms.words.map((w) => `strpos(${SEARCH_TEXT}, ${bind(w)}) > 0`).join(" and ");
  return terms.phone === null
    ? `(${words})`
    : `((${words}) or strpos(${SEARCH_PHONE}, ${bind(terms.phone)}) > 0)`;
}

interface SalesRow {
  orders: string;
  gross: string;
  refunds: string;
  refunded: string;
  tests: string;
  ids: string[] | null;
}

/** A stored instant, or null where the text is none: one bad row must not hide the rest. */
const instant = (value: string) =>
  `case when ${value} ~ '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}' then (${value})::timestamptz end`;

/**
 * `salesReport`, in SQL, over every order that was ever paid. The ranges arrive
 * as instants, so the database's own time zone never enters into it.
 */
const SALES = `
with sold as materialized (
  select o.id, o.state, o.total_amount as amount,
         exists (select 1 from unnest($1::text[]) p where starts_with(o.provider_ref, p)) as test,
         (select ${instant("e.v ->> 'at'")}
            from jsonb_array_elements(o.data -> 'events') with ordinality e(v, n)
           where e.v ->> 'kind' = 'payment_event_applied'
             and e.v ->> 'to' = 'paid' and e.v ->> 'from' = any($3::text[])
           order by e.n limit 1) as paid_at,
         (select ${instant("e.v ->> 'at'")}
            from jsonb_array_elements(o.data -> 'events') with ordinality e(v, n)
           where e.v ->> 'kind' = 'payment_event_applied' and e.v ->> 'to' = 'refunded'
           order by e.n limit 1) as refunded_at,
         jsonb_path_query_array(o.data, '$.refunds[*] ? (@.status == "confirmed")') as confirmed
    from neogen_orders o
   where o.state = any($2::text[])
), back as materialized (
  select s.id, s.test, ${instant("r ->> 'confirmedAt'")} as at,
         (r -> 'amount' ->> 'amount')::bigint as amount
    from sold s cross join lateral jsonb_array_elements(s.confirmed) r
  union all
  select s.id, s.test, s.refunded_at, s.amount
    from sold s where s.state = 'refunded' and s.confirmed = '[]'::jsonb
), undated as (
  select id from sold where not test and paid_at is null
  union
  select id from back where not test and at is null
)
select g.n,
       (select count(*) from sold
         where not test and paid_at >= g.f::timestamptz and paid_at < g.t::timestamptz) as orders,
       (select coalesce(sum(amount), 0) from sold
         where not test and paid_at >= g.f::timestamptz and paid_at < g.t::timestamptz) as gross,
       (select count(*) from back
         where not test and at >= g.f::timestamptz and at < g.t::timestamptz) as refunds,
       (select coalesce(sum(amount), 0) from back
         where not test and at >= g.f::timestamptz and at < g.t::timestamptz) as refunded,
       (select count(*) from sold
         where test and paid_at >= g.f::timestamptz and paid_at < g.t::timestamptz) as tests,
       null::text[] as ids
  from unnest($4::text[], $5::text[]) with ordinality g(f, t, n)
union all
select null, (select count(*) from undated), 0, 0, 0, 0,
       array(select id from undated order by id collate "C" limit ${UNDATED_SHOWN})
 order by 1 nulls last`;

/**
 * `productDemand`, in SQL. $1 test prefixes, $2 unpaid states, $3 since,
 * $4 the shorter count's start, $5 to.
 */
const DEMAND = `
with sold as materialized (
  select o.id, o.data -> 'lines' as lines,
         (select ${instant("e.v ->> 'at'")}
            from jsonb_array_elements(o.data -> 'events') with ordinality e(v, n)
           where e.v ->> 'kind' = 'payment_event_applied'
             and e.v ->> 'to' = 'paid' and e.v ->> 'from' = any($2::text[])
           order by e.n limit 1) as paid_at
    from neogen_orders o
   where o.state = 'paid'
     and not exists (select 1 from unnest($1::text[]) p where starts_with(o.provider_ref, p))
     and coalesce(o.data -> 'fulfilment' ->> 'state', '') <> 'cancelled'
     and coalesce(o.data -> 'refunds', '[]'::jsonb) = '[]'::jsonb
), bought as (
  select distinct s.id, s.paid_at, l ->> 'slug' as slug
    from sold s cross join lateral jsonb_array_elements(s.lines) l
   where s.paid_at >= $3::timestamptz and s.paid_at < $5::timestamptz
)
select slug, count(*) as orders,
       count(*) filter (where paid_at >= $4::timestamptz) as recent,
       max(paid_at) as last_paid_at
  from bought group by slug order by slug collate "C"`;

function columnValues(order: Order): [string, string, boolean] {
  const c = orderColumns(order);
  return [c.fulfilment, c.shipment, c.attention];
}

function payload(order: Order): string {
  const { version: _version, ...rest } = order;
  void _version;
  return JSON.stringify(rest);
}

export function createPostgresOrderRepository(sql: SqlClient): OrderRepository {
  async function indexOrder(tx: SqlClient, order: Order): Promise<void> {
    for (const ref of indexedRefs(order)) {
      await tx.query(
        `insert into neogen_order_provider_refs (provider_ref, order_id) values ($1, $2)
         on conflict (provider_ref) do nothing`,
        [ref, order.id],
      );
    }
    for (const event of order.events) {
      if (!event.providerEventId) continue;
      await tx.query(
        `insert into neogen_provider_events (provider_event_id, order_id) values ($1, $2)
         on conflict (provider_event_id) do nothing`,
        [event.providerEventId, order.id],
      );
    }
  }

  const repository: OrderRepository = {
    async create(input) {
      const order = upgradeOrder(input);
      return sql.transaction(async (tx) => {
        const inserted = await tx.query<{ id: string }>(
          `insert into neogen_orders
             (id, version, state, provider, provider_ref, total_amount, created_at, updated_at, data,
              fulfilment_state, shipment_state, attention)
           values ($1, 1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11)
           on conflict (id) do nothing
           returning id`,
          [
            order.id,
            order.state,
            order.provider,
            order.providerRef,
            order.totals.total.amount,
            order.createdAt,
            order.updatedAt,
            payload(order),
            ...columnValues(order),
          ],
        );
        if (inserted.rows.length === 0) return { ok: false as const, reason: "exists" as const };
        const stored = { ...order, version: 1 };
        await indexOrder(tx, stored);
        return { ok: true as const, order: structuredClone(stored) };
      });
    },

    async get(id) {
      const found = await sql.query<OrderRow>(
        `select version, data from neogen_orders where id = $1`,
        [id],
      );
      return found.rows[0] ? toOrder(found.rows[0]) : null;
    },

    async save(input): Promise<SaveResult> {
      const order = upgradeOrder(input);
      return sql.transaction(async (tx) => {
        const updated = await tx.query<{ version: number }>(
          `update neogen_orders
              set version = version + 1, state = $3, provider = $4, provider_ref = $5,
                  updated_at = $6, data = $7::jsonb,
                  fulfilment_state = $8, shipment_state = $9, attention = $10
            where id = $1 and version = $2
          returning version`,
          [
            order.id,
            order.version,
            order.state,
            order.provider,
            order.providerRef,
            order.updatedAt,
            payload(order),
            ...columnValues(order),
          ],
        );
        if (updated.rows.length === 0) {
          const exists = await tx.query(`select 1 from neogen_orders where id = $1`, [order.id]);
          return exists.rows.length === 0
            ? { ok: false as const, reason: "not_found" as const }
            : { ok: false as const, reason: "version_conflict" as const };
        }
        const stored = { ...order, version: Number(updated.rows[0].version) };
        await indexOrder(tx, stored);
        return { ok: true as const, order: structuredClone(stored) };
      });
    },

    async findByProviderRef(providerRef) {
      const found = await sql.query<OrderRow>(
        `select o.version, o.data
           from neogen_order_provider_refs r
           join neogen_orders o on o.id = r.order_id
          where r.provider_ref = $1`,
        [providerRef],
      );
      return found.rows[0] ? toOrder(found.rows[0]) : null;
    },

    async hasProviderEvent(providerEventId) {
      const found = await sql.query(
        `select 1 from neogen_provider_events where provider_event_id = $1`,
        [providerEventId],
      );
      return found.rows.length > 0;
    },

    async list({ view, search, limit = 100, now, payment, updatedBefore }) {
      const params: unknown[] = [];
      let where = viewClause(view, params, now);
      if (payment) {
        params.push([...payment]);
        where += ` and state = any($${params.length}::text[])`;
      }
      if (updatedBefore) {
        params.push(updatedBefore);
        where += ` and updated_at < $${params.length}`;
      }
      const matches = searchClause(search, params);
      if (matches) where += ` and ${matches}`;
      params.push(limit + 1);
      const found = await sql.query<OrderRow>(
        `select version, data from neogen_orders where ${where}
          order by created_at ${oldestFirst(view) ? "asc" : "desc"} limit $${params.length}`,
        params,
      );
      const orders = found.rows.map(toOrder);
      return { orders: orders.slice(0, limit), truncated: orders.length > limit };
    },

    async counts(now) {
      const params: unknown[] = [];
      const selects = ORDER_VIEWS.map(
        (view) => `count(*) filter (where ${viewClause(view, params, now)})::int as "${view}"`,
      );
      const found = await sql.query<Record<OrderView, number>>(
        `select ${selects.join(", ")} from neogen_orders`,
        params,
      );
      const row = found.rows[0];
      return Object.fromEntries(
        ORDER_VIEWS.map((view) => [view, Number(row?.[view] ?? 0)]),
      ) as Record<OrderView, number>;
    },

    async sales({ ranges, testRefPrefixes }) {
      const found = await sql.query<SalesRow>(SALES, [
        [...testRefPrefixes],
        [...ONCE_PAID],
        [...BEFORE_PAID],
        ranges.map((r) => r.from),
        ranges.map((r) => r.to),
      ]);
      /* The last row is not a range: it carries the orders nothing can date. */
      const undated = found.rows.at(-1);
      return {
        periods: found.rows.slice(0, -1).map((r) => ({
          orders: Number(r.orders),
          gross: Number(r.gross),
          refunds: Number(r.refunds),
          refunded: Number(r.refunded),
          tests: Number(r.tests),
        })),
        undated: { count: Number(undated?.orders ?? 0), ids: undated?.ids ?? [] },
      };
    },

    async demand({ since, recentSince, to, testRefPrefixes }) {
      const { rows } = await sql.query<{
        slug: string;
        orders: string;
        recent: string;
        last_paid_at: string | Date;
      }>(DEMAND, [[...testRefPrefixes], [...BEFORE_PAID], since, recentSince, to]);
      return rows.map((r) => ({
        slug: r.slug,
        orders: Number(r.orders),
        recent: Number(r.recent),
        lastPaidAt: new Date(r.last_paid_at).toISOString(),
      }));
    },
  };

  return repository;
}
