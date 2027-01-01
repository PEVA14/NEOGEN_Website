export type DateField = "startsAt" | "endsAt";

/**
 * May it be published with these dates? `startsAt: null` means "right now",
 * `endsAt: null` "until it is taken down", `undefined` a date still unwritten.
 * A start already in force (an announcement being edited while it is seen) is
 * not asked to be in the future again.
 */
export function dateProblems(
  dates: { startsAt: string | null | undefined; endsAt: string | null | undefined },
  now: number,
  inForce: string | null = null,
): Partial<Record<DateField, string>> {
  const out: Partial<Record<DateField, string>> = {};
  const { startsAt, endsAt } = dates;
  if (startsAt === undefined) out.startsAt = "start_missing";
  /* A minute of grace: the time between choosing it and pressing the button. */
  else if (startsAt !== null && startsAt !== inForce && Date.parse(startsAt) < now - 60_000) {
    out.startsAt = "start_past";
  }
  if (endsAt === undefined) out.endsAt = "end_missing";
  else if (endsAt !== null) {
    if (Date.parse(endsAt) <= now) out.endsAt = "end_past";
    else if (startsAt && Date.parse(endsAt) <= Date.parse(startsAt)) {
      out.endsAt = "end_before_start";
    }
  }
  return out;
}
