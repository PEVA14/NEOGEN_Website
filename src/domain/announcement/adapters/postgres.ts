import type { SqlClient } from "@/lib/sql";
import type { Announcement, AnnouncementStore } from "../types";

/** THE DURABLE ANNOUNCEMENT STORE — schema `db/migrations/004_announcements.sql`. */
interface Row {
  id: string;
  name: string;
  state: Announcement["state"];
  content: Announcement["content"];
  starts_at: string | Date | null;
  ends_at: string | Date | null;
  published_at: string | Date | null;
  edition: number;
  version: number;
  created_at: string | Date;
  updated_at: string | Date;
  updated_by: string;
}

const iso = (v: string | Date) => (v instanceof Date ? v : new Date(v)).toISOString();
const isoOrNull = (v: string | Date | null) => (v === null ? null : iso(v));

const toAnnouncement = (r: Row): Announcement => ({
  id: r.id,
  name: r.name,
  state: r.state,
  content: r.content,
  startsAt: isoOrNull(r.starts_at),
  endsAt: isoOrNull(r.ends_at),
  publishedAt: isoOrNull(r.published_at),
  edition: Number(r.edition),
  version: Number(r.version),
  createdAt: iso(r.created_at),
  updatedAt: iso(r.updated_at),
  updatedBy: r.updated_by,
});

const COLUMNS = `id, name, state, content, starts_at, ends_at, published_at, edition, version,
  created_at, updated_at, updated_by`;

export function createPostgresAnnouncementStore(sql: SqlClient): AnnouncementStore {
  const values = (a: Announcement) => [
    a.id,
    a.name,
    a.state,
    JSON.stringify(a.content),
    a.content.image?.id ?? null,
    a.startsAt,
    a.endsAt,
    a.publishedAt,
    a.edition,
    a.updatedAt,
    a.updatedBy,
  ];
  return {
    async list() {
      const { rows } = await sql.query<Row>(
        `select ${COLUMNS} from neogen_announcements order by updated_at desc, id`,
      );
      return rows.map(toAnnouncement);
    },
    async get(id) {
      const { rows } = await sql.query<Row>(
        `select ${COLUMNS} from neogen_announcements where id = $1`,
        [id],
      );
      return rows[0] ? toAnnouncement(rows[0]) : null;
    },
    async create(a) {
      const { rows } = await sql.query(
        `insert into neogen_announcements
           (id, name, state, content, image_id, starts_at, ends_at, published_at, edition,
            updated_at, updated_by, created_at, version)
         values ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9, $10, $11, $12, 1)
         on conflict (id) do nothing returning id`,
        [...values(a), a.createdAt],
      );
      return rows.length === 1;
    },
    async update(a) {
      const { rows } = await sql.query(
        `update neogen_announcements set name = $2, state = $3, content = $4::jsonb, image_id = $5,
           starts_at = $6, ends_at = $7, published_at = $8, edition = $9, updated_at = $10,
           updated_by = $11, version = version + 1
         where id = $1 and version = $12 returning id`,
        [...values(a), a.version],
      );
      return rows.length === 1;
    },
    async remove(id) {
      await sql.query(`delete from neogen_announcements where id = $1`, [id]);
    },
    async saveImage(image) {
      await sql.transaction(async (tx) => {
        await tx.query(
          `insert into neogen_announcement_images (id, width, height, tone, created_at)
           values ($1, $2, $3, $4, $5)`,
          [image.id, image.width, image.height, image.tone, image.createdAt],
        );
        for (const f of image.files) {
          await tx.query(
            `insert into neogen_announcement_image_files (image_id, width, webp)
             values ($1, $2, $3)`,
            [image.id, f.width, f.webp],
          );
        }
      });
    },
    async image(id) {
      const { rows } = await sql.query<{
        id: string;
        width: number;
        height: number;
        tone: string;
      }>(`select id, width, height, tone from neogen_announcement_images where id = $1`, [id]);
      return rows[0]
        ? {
            id: rows[0].id,
            width: Number(rows[0].width),
            height: Number(rows[0].height),
            tone: rows[0].tone,
          }
        : null;
    },
    async imageFile(id, width) {
      const { rows } = await sql.query<{ webp: Uint8Array }>(
        `select webp from neogen_announcement_image_files where image_id = $1 and width = $2`,
        [id, width],
      );
      return rows[0]?.webp ?? null;
    },
    async sweepImages(before) {
      const { rows } = await sql.query(
        `delete from neogen_announcement_images i
          where i.created_at < $1
            and not exists (select 1 from neogen_announcements a where a.image_id = i.id)
          returning id`,
        [before],
      );
      return rows.length;
    },
  };
}
