import { announcementPages } from "@/server/ops/announcementPages";

import { Editor } from "./Editor";

import type { AnnouncementRow } from "@/server/ops/announcementData";

/** The editor with what it needs to know about the others: their names and dates. */
export function EditorPage({
  id,
  row,
  rows,
  now,
}: {
  id: string;
  row: AnnouncementRow | null;
  rows: readonly AnnouncementRow[];
  now: number;
}) {
  return (
    <Editor
      /* A save elsewhere, or here, brings a fresh form. */
      key={`${id}.${row?.a.version ?? 0}`}
      id={id}
      saved={row?.a ?? null}
      status={row?.status ?? "draft"}
      others={rows.map(({ a }) => ({
        id: a.id,
        name: a.name,
        state: a.state,
        startsAt: a.startsAt,
        endsAt: a.endsAt,
        publishedAt: a.publishedAt,
      }))}
      pages={announcementPages()}
      openedAt={now}
    />
  );
}
