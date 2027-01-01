/**
 * DOES A RESTORED DATABASE HOLD THE ORDERS? Shared by `npm run db:restore-check`
 * and `check:operations`.
 *
 * `client` must already be inside a read-only transaction. Every order is read
 * through the site's own order store and compared with the columns beside it, so
 * "the rows are there" also means "the site could open them". Returns order
 * numbers, states, dates and totals: never a name, an address or an email.
 */
import { createPostgresOrderRepository } from "../../src/domain/order/adapters/postgres.ts";

export async function restoreCheck(client, { present, absent } = {}) {
  const repo = createPostgresOrderRepository(client);
  const { rows } = await client.query(
    `select id, state, total_amount, created_at from neogen_orders order by created_at desc`,
  );
  const problems = [];
  for (const row of rows) {
    try {
      const order = await repo.get(row.id);
      if (!order?.lines.length) problems.push(`${row.id}: no lines`);
      else if (order.totals.total.amount !== row.total_amount || order.state !== row.state)
        problems.push(`${row.id}: the order and its columns disagree`);
    } catch {
      problems.push(`${row.id}: cannot be opened`);
    }
  }
  const ids = new Set(rows.map((r) => r.id));
  if (!rows.length) problems.push("there are no orders in this database");
  if (present && !ids.has(present)) problems.push(`${present} should be here and is not`);
  if (absent && ids.has(absent))
    problems.push(`${absent} is here and should not be: this is not the earlier moment`);
  return {
    orders: rows.map((r) => ({
      id: r.id,
      state: r.state,
      total: r.total_amount,
      createdAt: new Date(r.created_at),
    })),
    problems,
  };
}
