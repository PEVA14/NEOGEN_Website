import { siteConfig } from "@/config/site";

/**
 * MEXICO CITY TIME. An operator types and reads the business's clock wherever
 * their computer is; everything stored is UTC.
 */
export const ZONE = siteConfig.market.timeZone;

const PARTS = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** That instant on Mexico City's clock, as `YYYY-MM-DDTHH:mm`. */
export function toLocal(iso: string): string {
  const p = Object.fromEntries(
    PARTS.formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  ) as Record<string, string>;
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** What a `datetime-local` field says, read as Mexico City time. Null if it is no date. */
export function fromLocal(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const asUtc = Date.parse(`${value}:00Z`);
  if (Number.isNaN(asUtc)) return null;
  /* The zone's offset at that moment, without assuming it is always six hours. */
  const shown = Date.parse(`${toLocal(new Date(asUtc).toISOString())}:00Z`);
  const iso = new Date(asUtc + (asUtc - shown)).toISOString();
  /* A 31 February comes back as another day: that is not what was typed. */
  return toLocal(iso) === value ? iso : null;
}
