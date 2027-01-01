import "server-only";

import { unstable_cache } from "next/cache";

import { isVisible, publicView, windows } from "@/domain/announcement";
import { signal } from "@/server/observe";
import { announcementStore, storageKind } from "@/server/persistence";

import type { Announcement, PublicAnnouncement } from "@/domain/announcement";

/**
 * WHAT THE STOREFRONT MAY SEE — the announcement whose time it is, or nothing.
 *
 * The schedule is read from the database once and kept in Next's data cache,
 * so a visit costs no query. The clock is NOT cached: each request asks which
 * of those dates it is now, so an announcement starts and finishes on its
 * minute. Every save in the panel expires the tag, so taking one down is
 * immediate. The five minutes are only a net, for a change made elsewhere.
 *
 * What has not started never leaves this file: the cache is the server's, and
 * only the visible one is turned into a public view.
 *
 * NEVER THROWS. An announcement is decoration: if the database is away or
 * migration 004 has not run, there is none, and the shop carries on.
 */
export const ANNOUNCEMENTS_TAG = "announcements";

interface Slot {
  start: string;
  end: string | null;
  item: Pick<Announcement, "id" | "edition" | "content">;
}

async function readSlots(): Promise<Slot[]> {
  const now = Date.now();
  return windows(await announcementStore().list())
    .filter((w) => w.end === null || Date.parse(w.end) > now)
    .map(({ start, end, item }) => ({
      start,
      end,
      item: { id: item.id, edition: item.edition, content: item.content },
    }));
}

const cachedSlots = unstable_cache(readSlots, ["announcement-slots-v1"], {
  tags: [ANNOUNCEMENTS_TAG],
  revalidate: 300,
});

async function visibleSlot(now: number): Promise<Slot | null> {
  try {
    /* The memory store dies with the process; a cache on disk would outlive it. */
    const slots = storageKind() === "memory" ? await readSlots() : await cachedSlots();
    return slots.find((s) => isVisible(s, now)) ?? null;
  } catch {
    signal("announcement.unavailable", "warn", {});
    return null;
  }
}

export async function visibleAnnouncement(
  locale: "es" | "en",
  now = Date.now(),
): Promise<PublicAnnouncement | null> {
  const slot = await visibleSlot(now);
  return slot ? publicView(slot.item, locale) : null;
}

/** The picture's bytes, only while the announcement that carries it is visible. */
export async function visibleImage(
  id: string,
  width: number,
  now = Date.now(),
): Promise<Uint8Array | null> {
  if ((await visibleSlot(now))?.item.content.image?.id !== id) return null;
  try {
    return await announcementStore().imageFile(id, width);
  } catch {
    signal("announcement.unavailable", "warn", {});
    return null;
  }
}
