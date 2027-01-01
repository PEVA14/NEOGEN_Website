"use server";

import { randomBytes } from "node:crypto";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import {
  cleanLink,
  cleanText,
  conflictKey,
  consequences,
  dateProblems,
  fromLocal,
  isAnnouncementId,
  isImageId,
  LAYOUTS,
  LIMITS,
  missing,
  readEffects,
  settled,
  statusOf,
  windows,
} from "@/domain/announcement";
import { ANNOUNCEMENTS_TAG } from "@/server/announcements";
import { signal } from "@/server/observe";
import { announcementStore } from "@/server/persistence";

import { announcementSite } from "./announcementPages";
import { OPS_PATH, requireOperator } from "./auth";

import type { Announcement, AnnouncementText } from "@/domain/announcement";

/**
 * THE ACTIONS OF "ANUNCIOS" — public endpoints, treated as such, like the rest
 * of the console's (`actions.ts`): the session first, every field checked
 * here whatever the page checked, and nothing published without the
 * operator's answer to the window that says what it will do.
 */
const LIST = `${OPS_PATH}/anuncios`;
const DAY = 24 * 60 * 60 * 1000;

export interface SaveState {
  /** A code per field that stops it, mapped to a sentence by the page. */
  errors: Record<string, string>;
  /** Changes on every answer, so the page can react to the same one twice. */
  at: number;
}

const text = (form: FormData, name: string, max: number, multiline = false): string => {
  const v = form.get(name);
  return typeof v === "string" ? cleanText(v.slice(0, max * 2), multiline).slice(0, max) : "";
};

const words = (form: FormData, suffix = ""): AnnouncementText => ({
  title: text(form, `title${suffix}`, LIMITS.title),
  message: text(form, `message${suffix}`, LIMITS.message, true),
  ctaLabel: text(form, `ctaLabel${suffix}`, LIMITS.ctaLabel),
  imageAlt: text(form, `imageAlt${suffix}`, LIMITS.imageAlt),
});

/**
 * Write down the ends that have already happened, before changing anything, so
 * no older announcement comes back; and drop pictures nobody uses. An upload
 * is given a day to be saved with its announcement.
 */
async function settleAll(now: number): Promise<void> {
  const store = announcementStore();
  for (const a of settled(await store.list(), now)) await store.update(a);
}

/** Visitors see the change on their next page. */
async function changed(id: string, state: string, operator: string): Promise<void> {
  updateTag(ANNOUNCEMENTS_TAG);
  signal("announcement.changed", "info", { code: id, state, operator });
  await announcementStore()
    .sweepImages(new Date(Date.now() - DAY).toISOString())
    .catch(() => 0);
}

export async function saveAnnouncementAction(
  _previous: SaveState,
  form: FormData,
): Promise<SaveState> {
  const operator = await requireOperator();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const refuse = (errors: Record<string, string>): SaveState => ({ errors, at: now });

  const id = String(form.get("id") ?? "");
  const intent = String(form.get("intent") ?? "");
  const version = Number(form.get("version"));
  if (!isAnnouncementId(id) || !["draft", "publish", "save"].includes(intent)) {
    return refuse({ form: "invalid_input" });
  }

  let href: string;
  try {
    const store = announcementStore();
    const opened = await store.get(id);
    if (opened ? opened.version !== version : version !== 0) return refuse({ form: "conflict" });
    await settleAll(now);
    const all = await store.list();
    const before = all.find((a) => a.id === id) ?? null;
    const status = before ? statusOf(before, windows(all), now) : "draft";
    const live = status === "active" || status === "scheduled";
    /* "Guardar cambios" keeps a live one published; the other two are for the rest. */
    if ((intent === "save") !== live) return refuse({ form: "conflict" });

    /* ------------------------------------------------------------- words */
    const errors: Record<string, string> = {};
    const es = words(form);
    const en = words(form, "En");
    const link = cleanLink(text(form, "ctaHref", LIMITS.ctaHref), announcementSite());
    if (!link.ok) errors.ctaHref = link.reason;
    const layout = LAYOUTS.find((l) => l === form.get("layout"));
    if (!layout) return refuse({ form: "invalid_input" });
    const chosen = readEffects(form.getAll("effect").map(String));
    if (!chosen) return refuse({ form: "invalid_input" });
    const imageId = layout === "text" ? "" : String(form.get("imageId") ?? "");
    const image = imageId && isImageId(imageId) ? await store.image(imageId) : null;
    if (imageId && !image) errors.image = "image_gone";
    const content = {
      layout,
      ...es,
      imageAlt: image ? es.imageAlt : "",
      ctaHref: link.ok ? link.href : "",
      image,
      effects: chosen,
      en: Object.values(en).some(Boolean) ? { ...en, imageAlt: image ? en.imageAlt : "" } : null,
    };

    /* ------------------------------------------------------------- dates */
    const when = (mode: string, field: string) => {
      if (form.get(mode) !== "at") return null;
      return fromLocal(String(form.get(field) ?? "")) ?? undefined;
    };
    const inForce = status === "active" ? before!.startsAt : null;
    const startsAt = inForce ?? when("startMode", "startsAt");
    const endsAt = when("endMode", "endsAt");

    if (intent !== "draft") {
      Object.assign(errors, missing(content), link.ok ? {} : { ctaHref: errors.ctaHref });
      Object.assign(errors, dateProblems({ startsAt, endsAt }, now, inForce));
    }
    if (Object.keys(errors).length > 0) return refuse(errors);

    /* --------------------------------------------- what it does to others */
    if (intent !== "draft") {
      const effects = consequences({ id, startsAt: startsAt!, endsAt: endsAt! }, all, now);
      const clash = effects.ends.length > 0 || effects.endedBy !== null;
      if ((intent === "publish" || clash) && form.get("confirm") !== "yes") {
        return refuse({ form: "confirm_required" });
      }
      /* Somebody published another one while the window was open. */
      if (clash && form.get("seen") !== conflictKey(effects)) return refuse({ form: "calendar" });
    }

    const publishing = intent === "publish";
    const again = form.get("again") === "yes" && Boolean(before?.publishedAt);
    const next: Announcement = {
      id,
      name:
        text(form, "name", LIMITS.name) ||
        (layout === "photo" ? content.imageAlt.slice(0, LIMITS.name) : es.title) ||
        "Sin nombre",
      state: publishing ? "published" : (before?.state ?? "draft"),
      content,
      /* A finished one keeps the dates it had until it is published again. */
      startsAt: intent === "draft" && status === "finished" ? before!.startsAt : (startsAt ?? null),
      endsAt: intent === "draft" && status === "finished" ? before!.endsAt : (endsAt ?? null),
      publishedAt: publishing ? nowIso : (before?.publishedAt ?? null),
      edition: (before?.edition ?? 1) + (again ? 1 : 0),
      version: before?.version ?? 1,
      createdAt: before?.createdAt ?? nowIso,
      updatedAt: nowIso,
      updatedBy: operator,
    };
    if (publishing && next.startsAt === null) next.startsAt = nowIso;

    const saved = before ? await store.update(next) : await store.create(next);
    if (!saved) return refuse({ form: "conflict" });
    await changed(id, next.state, operator);
    href =
      intent === "draft"
        ? `${LIST}/${id}?ok=announcement_draft`
        : `${LIST}?ok=${
            intent === "save"
              ? "announcement_saved"
              : Date.parse(next.startsAt!) > now
                ? "announcement_scheduled"
                : "announcement_published"
          }`;
  } catch {
    signal("announcement.unavailable", "error", { operator });
    return refuse({ form: "unavailable" });
  }
  redirect(href);
}

/** The announcement a button names, once the session is known. */
async function named(form: FormData): Promise<{ operator: string; a: Announcement }> {
  const operator = await requireOperator();
  const id = String(form.get("id") ?? "");
  const a = isAnnouncementId(id) ? await announcementStore().get(id) : null;
  if (!a) redirect(`${LIST}?error=announcement_gone`);
  return { operator, a };
}

export async function deactivateAnnouncementAction(form: FormData): Promise<void> {
  const { operator, a } = await named(form);
  if (form.get("confirm") !== "yes") redirect(`${LIST}?error=confirm_required`);
  await settleAll(Date.now());
  const fresh = await announcementStore().get(a.id);
  if (!fresh || fresh.state !== "published") redirect(`${LIST}?error=announcement_conflict`);
  const saved = await announcementStore().update({
    ...fresh,
    state: "disabled",
    updatedAt: new Date().toISOString(),
    updatedBy: operator,
  });
  if (!saved) redirect(`${LIST}?error=announcement_conflict`);
  await changed(a.id, "disabled", operator);
  redirect(`${LIST}?ok=announcement_disabled`);
}

/** A copy starts as a draft without dates: nothing is published by duplicating. */
export async function duplicateAnnouncementAction(form: FormData): Promise<void> {
  const { operator, a } = await named(form);
  const at = new Date().toISOString();
  const id = `an_${randomBytes(12).toString("base64url")}`;
  await announcementStore().create({
    ...a,
    id,
    name: `${a.name.slice(0, LIMITS.name - 8)} (copia)`,
    state: "draft",
    startsAt: null,
    endsAt: null,
    publishedAt: null,
    edition: 1,
    version: 1,
    createdAt: at,
    updatedAt: at,
    updatedBy: operator,
  });
  redirect(`${LIST}/${id}?ok=announcement_copied`);
}

export async function deleteAnnouncementAction(form: FormData): Promise<void> {
  const { operator, a } = await named(form);
  if (form.get("confirm") !== "yes") redirect(`${LIST}?error=confirm_required`);
  await settleAll(Date.now());
  await announcementStore().remove(a.id);
  await changed(a.id, "deleted", operator);
  redirect(`${LIST}?ok=announcement_deleted`);
}
