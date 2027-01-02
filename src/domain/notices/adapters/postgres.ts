import { storedNotices } from "../settings";

import type { SqlClient } from "@/lib/sql";
import type { NoticeStore } from "../types";

/** THE DURABLE NOTICE SETTINGS — schema `db/migrations/005_store_notices.sql`. */
export function createPostgresNoticeStore(sql: SqlClient): NoticeStore {
  return {
    async read() {
      const { rows } = await sql.query<{
        settings: unknown;
        version: number;
        updated_at: string | Date;
        updated_by: string;
      }>(`select settings, version, updated_at, updated_by from neogen_store_notices`);
      const r = rows[0];
      return r
        ? {
            settings: storedNotices(r.settings),
            version: Number(r.version),
            updatedAt: new Date(r.updated_at).toISOString(),
            updatedBy: r.updated_by,
          }
        : null;
    },
    async write({ settings, updatedAt, updatedBy }, version) {
      const values = [JSON.stringify(settings), updatedAt, updatedBy];
      const { rows } =
        version === 0
          ? await sql.query(
              `insert into neogen_store_notices (id, settings, updated_at, updated_by, version)
               values ('store', $1::jsonb, $2, $3, 1)
               on conflict (id) do nothing returning id`,
              values,
            )
          : await sql.query(
              `update neogen_store_notices
                  set settings = $1::jsonb, updated_at = $2, updated_by = $3, version = version + 1
                where id = 'store' and version = $4 returning id`,
              [...values, version],
            );
      return rows.length === 1;
    },
  };
}
