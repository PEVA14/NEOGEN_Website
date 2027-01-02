"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { readNoticeForm } from "@/domain/notices";
import { NOTICES_TAG } from "@/server/notices";
import { signal } from "@/server/observe";
import { noticeStore } from "@/server/persistence";

import { OPS_PATH, requireOperator } from "./auth";

/**
 * SAVING "NOTIFICACIONES" — a public endpoint, treated as such: the session
 * first, then every field checked here whatever the page checked.
 *
 * It reads the settings and nothing else. The numbers of the preview have no
 * name in the form, no field here and no column in the table.
 */
const PAGE = `${OPS_PATH}/anuncios/notificaciones`;

export interface NoticesState {
  /** Fields with a number out of range, and the whole form's refusal. */
  fields: string[];
  form: "confirm_required" | "conflict" | "unavailable" | null;
  /** Changes on every answer, so the page can react to the same one twice. */
  at: number;
}

export async function saveNoticesAction(
  _previous: NoticesState,
  form: FormData,
): Promise<NoticesState> {
  const operator = await requireOperator();
  const now = Date.now();
  const refuse = (why: Partial<NoticesState>): NoticesState => ({
    fields: [],
    form: null,
    at: now,
    ...why,
  });

  const read = readNoticeForm(form);
  if (!read.ok) return refuse({ fields: read.fields });
  const version = Number(form.get("version"));
  if (!Number.isInteger(version) || version < 0) return refuse({ form: "conflict" });

  let done: string;
  try {
    const store = noticeStore();
    const before = await store.read();
    if ((before?.version ?? 0) !== version) return refuse({ form: "conflict" });
    const starts = read.settings.enabled && !before?.settings.enabled;
    /* Turning them on is the one thing here that every visitor sees. */
    if (starts && form.get("confirm") !== "yes") return refuse({ form: "confirm_required" });
    const saved = await store.write(
      { settings: read.settings, updatedAt: new Date(now).toISOString(), updatedBy: operator },
      version,
    );
    if (!saved) return refuse({ form: "conflict" });
    updateTag(NOTICES_TAG);
    signal("notices.changed", "info", {
      state: read.settings.enabled ? "on" : "off",
      operator,
    });
    done = starts ? "notices_on" : read.settings.enabled ? "notices_saved" : "notices_off";
  } catch {
    signal("notices.unavailable", "error", { operator });
    return refuse({ form: "unavailable" });
  }
  redirect(`${PAGE}?ok=${done}`);
}
