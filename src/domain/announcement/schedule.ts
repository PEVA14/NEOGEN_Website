import type { Announcement, AnnouncementStatus } from "./types";

/**
 * ONE ANNOUNCEMENT AT A TIME, BY ONE RULE: when one starts, the one before it
 * ends — and does not come back when the new one is over.
 *
 * Nothing has to run for an announcement to start or finish. Both follow from
 * the dates and the clock each time somebody asks, so there is no job that can
 * fail and leave Christmas up in January.
 */
type Dated = Pick<Announcement, "id" | "name" | "startsAt" | "endsAt" | "publishedAt">;
type Entry = Dated & Pick<Announcement, "state">;

export interface Window<T extends Dated = Dated> {
  item: T;
  start: string;
  /** When it stops being seen: its own end, or the start of the next one. */
  end: string | null;
  /** The one that ends it early, when there is one. */
  endedBy: T | null;
}

const ms = (iso: string) => Date.parse(iso);

/** The published announcements in order, each with the time it is really seen. */
export function windows<T extends Entry>(list: readonly T[]): Window<T>[] {
  const published = list
    .filter((a) => a.state === "published" && a.startsAt !== null)
    .sort(
      (a, b) =>
        ms(a.startsAt!) - ms(b.startsAt!) ||
        ms(a.publishedAt ?? a.startsAt!) - ms(b.publishedAt ?? b.startsAt!) ||
        a.id.localeCompare(b.id),
    );
  return published.map((item, i) => {
    const next = published[i + 1] ?? null;
    const cut = next !== null && (item.endsAt === null || ms(next.startsAt!) < ms(item.endsAt));
    return {
      item,
      start: item.startsAt!,
      end: cut ? next.startsAt : item.endsAt,
      endedBy: cut ? next : null,
    };
  });
}

const over = (w: Pick<Window, "end">, now: number) => w.end !== null && ms(w.end) <= now;

export function isVisible(w: Pick<Window, "start" | "end">, now: number): boolean {
  return ms(w.start) <= now && !over(w, now);
}

/** The one visitors see at this moment, or null. */
export function visibleAt<T extends Entry>(list: readonly T[], now: number): T | null {
  return windows(list).find((w) => isVisible(w, now))?.item ?? null;
}

export function statusOf(
  a: Pick<Announcement, "id" | "state">,
  all: readonly Window[],
  now: number,
): AnnouncementStatus {
  if (a.state !== "published") return a.state === "draft" ? "draft" : "disabled";
  const w = all.find((x) => x.item.id === a.id);
  if (!w || over(w, now)) return "finished";
  return isVisible(w, now) ? "active" : "scheduled";
}

/**
 * What changes for the others if this one is published with these dates — said
 * to the operator before saving, by the page and again by the server.
 */
export interface Consequences {
  /** These stop being seen earlier than planned. `never`: they no longer start. */
  ends: { id: string; name: string; at: string; never: boolean; active: boolean }[];
  /** This one will itself be ended early. */
  endedBy: { id: string; name: string; at: string } | null;
}

export function consequences(
  candidate: { id: string; startsAt: string | null; endsAt: string | null },
  others: readonly Entry[],
  now: number,
): Consequences {
  const nowIso = new Date(now).toISOString();
  const rest = others.filter((o) => o.id !== candidate.id);
  const mine: Entry = {
    id: candidate.id,
    name: "",
    state: "published",
    startsAt: candidate.startsAt ?? nowIso,
    endsAt: candidate.endsAt,
    publishedAt: nowIso,
  };
  const after = windows([...rest, mine]);
  const ends = windows(rest)
    .filter((w) => !over(w, now))
    .flatMap((w) => {
      const then = after.find((x) => x.item.id === w.item.id)!;
      if (then.end === w.end || then.endedBy?.id !== candidate.id) return [];
      return [
        {
          id: w.item.id,
          name: w.item.name,
          at: then.end!,
          never: ms(then.end!) <= ms(then.start),
          active: isVisible(w, now),
        },
      ];
    });
  const own = after.find((w) => w.item.id === candidate.id)!;
  return {
    ends,
    endedBy: own.endedBy
      ? { id: own.endedBy.id, name: own.endedBy.name, at: own.endedBy.startsAt! }
      : null,
  };
}

/** The same conflicts as one short value, to prove the operator saw these ones. */
export function conflictKey(c: Consequences): string {
  return [...c.ends.map((e) => `${e.id}${e.never ? "!" : ""}`).sort(), c.endedBy?.id ?? ""].join(
    "~",
  );
}

/**
 * The announcements another one has already ended, with that end written down.
 * Saved before any change, so that taking the newer one down — or deleting it —
 * never brings an old announcement back.
 */
export function settled(list: readonly Announcement[], now: number): Announcement[] {
  return windows(list)
    .filter((w) => w.endedBy !== null && over(w, now))
    .map((w) => ({ ...w.item, endsAt: w.end }));
}
