/**
 * THE STOREFRONT'S SMALL NOTICES — a vial standing on a ledge, and two lines.
 *
 * Two kinds of thing may be said, and both are true:
 *
 *   FACTS      what the shop offers everybody
 *   ACTIVITY   what its paid orders say, once there are enough of them
 *
 * There is no third kind. A simulated number exists only in the panel's
 * preview (`app/ops/anuncios/notificaciones/simulate.ts`), which makes its own
 * objects: nothing in this folder can carry one (`check:notices`).
 */
export const FACTS = ["shipping", "gift", "range"] as const;
export const ACTIVITY = ["popular", "month", "recent"] as const;
export type FactKind = (typeof FACTS)[number];
export type ActivityKind = (typeof ACTIVITY)[number];
export type NoticeKind = FactKind | ActivityKind;
export const KINDS: readonly NoticeKind[] = [...ACTIVITY, ...FACTS];

export type NoticePosition = "bottom" | "top";

export interface NoticeSettings {
  /** The whole thing. Off until an operator turns it on. */
  enabled: boolean;
  on: Record<NoticeKind, boolean>;
  /** Orders a product needs before each kind may speak of it. */
  min: Record<ActivityKind, number>;
  position: NoticePosition;
  /** Seconds in view, and between one and the next. */
  stay: number;
  gap: number;
}

export interface SavedNotices {
  settings: NoticeSettings;
  version: number;
  updatedAt: string;
  updatedBy: string;
}

export interface NoticeStore {
  /** Null when nobody has saved anything yet. */
  read(): Promise<SavedNotices | null>;
  /** False when somebody saved after `version` was read (0: nothing was there). */
  write(next: Omit<SavedNotices, "version">, version: number): Promise<boolean>;
}

/** What a visitor's browser receives: words already written, and a picture. */
export interface PublicNotice {
  id: string;
  kind: NoticeKind;
  /** The product it speaks of, or null for the whole shop. */
  slug: string | null;
  title: string;
  text: string;
  image: string;
}

export interface PublicNotices {
  position: NoticePosition;
  stay: number;
  gap: number;
  notices: PublicNotice[];
}
