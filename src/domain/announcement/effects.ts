import type { AnnouncementEffect, EffectId, EffectPlace } from "./types";

/**
 * WHAT MAY FALL, FLY OR SHINE while an announcement is up, and where: over its
 * window, over the homepage for as long as it lasts, or both. A closed list:
 * an effect is a name, never anything an operator writes. How each one is
 * drawn is in `components/announcement/effects`.
 */
export const EFFECTS: readonly EffectId[] = [
  "confetti",
  "streamers",
  "fireworks",
  "balloons",
  "snow",
  "sparkles",
  "hearts",
  "petals",
];
export const PLACES: readonly EffectPlace[] = ["window", "home", "both"];

/** "snow:home", as the panel's form sends it. Null if any of them is not one. */
export function readEffects(values: readonly string[]): AnnouncementEffect[] | null {
  const chosen = new Map<EffectId, EffectPlace>();
  for (const value of values) {
    const [name, where, ...rest] = value.split(":");
    const id = EFFECTS.find((e) => e === name);
    const place = PLACES.find((p) => p === where);
    if (!id || !place || rest.length > 0) return null;
    chosen.set(id, place);
  }
  return EFFECTS.filter((id) => chosen.has(id)).map((id) => ({ id, place: chosen.get(id)! }));
}

/** The ones to draw in one place. An announcement saved before effects has none. */
export function effectsIn(
  effects: readonly AnnouncementEffect[] | undefined,
  place: "window" | "home",
): EffectId[] {
  return (effects ?? []).filter((e) => e.place === place || e.place === "both").map((e) => e.id);
}
