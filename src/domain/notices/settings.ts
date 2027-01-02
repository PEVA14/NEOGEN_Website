import { ACTIVITY, KINDS } from "./types";

import type { ActivityKind, NoticeKind, NoticeSettings } from "./types";

/**
 * WHAT AN OPERATOR MAY CHOOSE. The lowest minimum is three orders: below that
 * a notice would be telling everybody what one customer did.
 */
export const NOTICE_LIMITS = {
  min: { from: 3, to: 9999 },
  stay: { from: 4, to: 20 },
  gap: { from: 10, to: 300 },
} as const;

export const DEFAULT_NOTICES: NoticeSettings = {
  enabled: false,
  on: { popular: true, month: true, recent: true, shipping: true, gift: true, range: true },
  min: { popular: 10, month: 10, recent: 3 },
  position: "bottom",
  stay: 7,
  gap: 25,
};

export type NoticeField = "stay" | "gap" | `min.${ActivityKind}`;

const whole = (v: unknown, { from, to }: { from: number; to: number }): number | null => {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isInteger(n) && n >= from && n <= to ? n : null;
};

/** The form as an operator sent it: the settings, or the fields to correct. */
export function readNoticeForm(form: {
  get(name: string): unknown;
}): { ok: true; settings: NoticeSettings } | { ok: false; fields: NoticeField[] } {
  const fields: NoticeField[] = [];
  const number = (name: NoticeField, range: { from: number; to: number }) => {
    const n = whole(form.get(name), range);
    if (n === null) fields.push(name);
    return n ?? range.from;
  };
  const settings: NoticeSettings = {
    enabled: form.get("enabled") === "yes",
    on: Object.fromEntries(KINDS.map((k) => [k, form.get(`on.${k}`) === "yes"])) as Record<
      NoticeKind,
      boolean
    >,
    min: Object.fromEntries(
      ACTIVITY.map((k) => [k, number(`min.${k}`, NOTICE_LIMITS.min)]),
    ) as Record<ActivityKind, number>,
    position: form.get("position") === "top" ? "top" : "bottom",
    stay: number("stay", NOTICE_LIMITS.stay),
    gap: number("gap", NOTICE_LIMITS.gap),
  };
  return fields.length > 0 ? { ok: false, fields } : { ok: true, settings };
}

/**
 * Settings as they were stored, which may be older than this code. Whatever is
 * not understood is off, or the default: a row nobody can read shows nothing.
 */
export function storedNotices(raw: unknown): NoticeSettings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<NoticeSettings>;
  return {
    enabled: r.enabled === true,
    on: Object.fromEntries(KINDS.map((k) => [k, r.on?.[k] === true])) as Record<
      NoticeKind,
      boolean
    >,
    min: Object.fromEntries(
      ACTIVITY.map((k) => [k, whole(r.min?.[k], NOTICE_LIMITS.min) ?? DEFAULT_NOTICES.min[k]]),
    ) as Record<ActivityKind, number>,
    position: r.position === "top" ? "top" : "bottom",
    stay: whole(r.stay, NOTICE_LIMITS.stay) ?? DEFAULT_NOTICES.stay,
    gap: whole(r.gap, NOTICE_LIMITS.gap) ?? DEFAULT_NOTICES.gap,
  };
}
