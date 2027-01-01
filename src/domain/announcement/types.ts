/**
 * AN ANNOUNCEMENT — a short message the storefront shows once to each visitor.
 *
 * Plain text and one picture. There is no field that holds markup, a script or
 * a style, so nothing an operator pastes can become code on the page.
 */

/** What a person decided. What the clock decides is in `schedule.ts`. */
export type AnnouncementState = "draft" | "published" | "disabled";

/** What the panel shows. Derived, never stored. */
export type AnnouncementStatus = "draft" | "scheduled" | "active" | "finished" | "disabled";

export interface AnnouncementImage {
  id: string;
  /** Of the largest stored size: what the page reserves before it loads. */
  width: number;
  height: number;
  /**
   * "#rrggbb", taken from the picture's own lower edge when it is uploaded: the
   * colour it melts into under the words. Always far enough from the letters.
   */
  tone: string;
}

/**
 * What the piece is made of. "cover": the photograph with the words over it;
 * "photo": the photograph alone, whole; "text": words on paper.
 */
export type AnnouncementLayout = "cover" | "photo" | "text";

/** Drawn in `components/announcement/effects`, listed in `effects.ts`. */
export type EffectId =
  "confetti" | "streamers" | "fireworks" | "balloons" | "snow" | "sparkles" | "hearts" | "petals";

/** Over the announcement's window, over the homepage while it is up, or both. */
export type EffectPlace = "window" | "home" | "both";

export interface AnnouncementEffect {
  id: EffectId;
  place: EffectPlace;
}

/** The words a visitor reads, in one language. */
export interface AnnouncementText {
  title: string;
  /** A blank line separates paragraphs. */
  message: string;
  ctaLabel: string;
  imageAlt: string;
}

export interface AnnouncementContent extends AnnouncementText {
  layout: AnnouncementLayout;
  /**
   * Where the button leads, or the photograph itself when it is alone: a
   * storefront path without its language ("/productos"), or an https address.
   */
  ctaHref: string;
  image: AnnouncementImage | null;
  /** Absent in an announcement saved before there were any. */
  effects?: readonly AnnouncementEffect[];
  /** The English site's words. Without them it shows the Spanish ones. */
  en: AnnouncementText | null;
}

export interface Announcement {
  id: string;
  /** For the operators. Never leaves the panel. */
  name: string;
  state: AnnouncementState;
  content: AnnouncementContent;
  startsAt: string | null;
  /** Null: until somebody takes it down, or the next one starts. */
  endsAt: string | null;
  publishedAt: string | null;
  /** Goes up when an operator asks to show it again to people who closed it. */
  edition: number;
  /** Goes up on every save: two people editing cannot overwrite each other. */
  version: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface StoredImage extends AnnouncementImage {
  createdAt: string;
  files: readonly { width: number; webp: Uint8Array }[];
}

export interface AnnouncementStore {
  /** Most recently changed first. */
  list(): Promise<Announcement[]>;
  get(id: string): Promise<Announcement | null>;
  /** False when that id exists already: the same form was sent twice. */
  create(a: Announcement): Promise<boolean>;
  /** False when somebody else saved it first. Writes `version + 1`. */
  update(a: Announcement): Promise<boolean>;
  remove(id: string): Promise<void>;
  saveImage(image: StoredImage): Promise<void>;
  image(id: string): Promise<AnnouncementImage | null>;
  imageFile(id: string, width: number): Promise<Uint8Array | null>;
  /** Delete the pictures no announcement uses, uploaded before this moment. */
  sweepImages(before: string): Promise<number>;
}
