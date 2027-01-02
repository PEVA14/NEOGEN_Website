import { fromLocal, toLocal } from "@/domain/announcement/time";

/**
 * DAYS, WEEKS, MONTHS AND YEARS ON THE BUSINESS'S CLOCK
 * (`siteConfig.market.timeZone`), whatever clock the server keeps. Weeks run
 * from Monday to Sunday: an assumption, stated on the screen too.
 *
 * Calendar days are `YYYY-MM-DD`, so they compare as text. Only the two ends of
 * a period become instants, and those are what the database is asked about.
 */
export const PERIODS = ["day", "week", "month", "year"] as const;
export type PeriodKind = (typeof PERIODS)[number];

export interface Period {
  kind: PeriodKind;
  /** Its first and last calendar day, both included. */
  first: string;
  last: string;
  /** The same, as instants: from the first midnight up to the next period's. */
  from: string;
  to: string;
}

const DAY_MS = 86_400_000;
const utc = (day: string) => new Date(`${day}T00:00:00Z`);
const text = (date: Date) => date.toISOString().slice(0, 10);
const shift = (day: string, days: number) => text(new Date(utc(day).getTime() + days * DAY_MS));

/** The calendar day it is, there, at that instant. */
export function dayAt(iso: string): string {
  return toLocal(iso).slice(0, 10);
}

/** Midnight at the start of that day, as an instant. */
function midnight(day: string): string {
  const at = fromLocal(`${day}T00:00`);
  if (!at) throw new Error(`no midnight for ${day}`);
  return at;
}

/** A day typed in an address, or null if it is no day. */
export function parseDay(value: string | undefined): string | null {
  if (!value || !/^2\d{3}-\d{2}-\d{2}$/.test(value)) return null;
  const date = utc(value);
  return !Number.isNaN(date.getTime()) && text(date) === value ? value : null;
}

/** The period of that kind which holds that day. */
export function periodOf(kind: PeriodKind, day: string): Period {
  const date = utc(day);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  let first = day;
  let next = shift(day, 1);
  if (kind === "week") {
    first = shift(day, -((date.getUTCDay() + 6) % 7));
    next = shift(first, 7);
  } else if (kind === "month") {
    first = text(new Date(Date.UTC(year, month, 1)));
    next = text(new Date(Date.UTC(year, month + 1, 1)));
  } else if (kind === "year") {
    first = text(new Date(Date.UTC(year, 0, 1)));
    next = text(new Date(Date.UTC(year + 1, 0, 1)));
  }
  return { kind, first, last: shift(next, -1), from: midnight(first), to: midnight(next) };
}

export function previousPeriod(p: Period): Period {
  return periodOf(p.kind, shift(p.first, -1));
}

export function nextPeriod(p: Period): Period {
  return periodOf(p.kind, shift(p.last, 1));
}
