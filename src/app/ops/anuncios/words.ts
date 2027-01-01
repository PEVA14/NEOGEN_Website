import { ZONE } from "@/domain/announcement/time";

import type { Consequences } from "@/domain/announcement";

const DAY = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  timeZone: ZONE,
});
const YEAR = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: ZONE,
});

/** "24 de diciembre, 9:00 a.m.", with the year when it is not this one. */
export function moment(iso: string, now: number): string {
  const date = new Date(iso);
  const year = (d: Date) => d.toLocaleString("en", { year: "numeric", timeZone: ZONE });
  return (year(date) === year(new Date(now)) ? DAY : YEAR).format(date);
}

/** A sentence that ends in an hour already has its full stop: "9:00 a.m." */
export const sentence = (text: string) => text.replace(/\.\.(?=\s|$)/g, ".");

/** Each thing that changes for other announcements, as a sentence. */
export function clashes(c: Consequences, now: number): string[] {
  return [
    ...c.ends.map((e) =>
      e.never
        ? `«${e.name}» ya no se verá: este ocupa su lugar.`
        : e.active
          ? `«${e.name}», que se ve ahora, terminará ${Date.parse(e.at) <= now + 60_000 ? "en ese momento" : `el ${moment(e.at, now)}`} y no volverá después.`
          : `«${e.name}» terminará antes, el ${moment(e.at, now)}, y no volverá después.`,
    ),
    ...(c.endedBy
      ? [`Este terminará el ${moment(c.endedBy.at, now)}, cuando empiece «${c.endedBy.name}».`]
      : []),
  ].map(sentence);
}
