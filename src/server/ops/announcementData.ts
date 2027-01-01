import "server-only";

import { statusOf, windows } from "@/domain/announcement";
import { announcementStore } from "@/server/persistence";

import type { Announcement, AnnouncementStatus, Window } from "@/domain/announcement";

export interface AnnouncementRow {
  a: Announcement;
  status: AnnouncementStatus;
  /** When it is really seen, for the published ones. */
  window: Window<Announcement> | null;
}

const ORDER: readonly AnnouncementStatus[] = [
  "active",
  "scheduled",
  "draft",
  "disabled",
  "finished",
];

/**
 * Every announcement with its state at this moment: the visible one, then what
 * comes next by date, then drafts, then what is over. Null when the database
 * cannot answer — most likely because migration 004 has not run.
 */
export async function announcementRows(now: number): Promise<AnnouncementRow[] | null> {
  let all: Announcement[];
  try {
    all = await announcementStore().list();
  } catch {
    return null;
  }
  const calendar = windows(all);
  return all
    .map((a) => ({
      a,
      status: statusOf(a, calendar, now),
      window: calendar.find((w) => w.item.id === a.id) ?? null,
    }))
    .sort(
      (x, y) =>
        ORDER.indexOf(x.status) - ORDER.indexOf(y.status) ||
        (x.status === "scheduled"
          ? x.window!.start.localeCompare(y.window!.start)
          : y.a.updatedAt.localeCompare(x.a.updatedAt)),
    );
}
