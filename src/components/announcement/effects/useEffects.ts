"use client";

import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import { runEffects } from "./run";

import type { EffectId } from "@/domain/announcement/types";

/**
 * The effects on the canvases these refs are given to, for as long as they are
 * there. `drawn` is false where nothing should be: no effects chosen, or a
 * visitor whose device asks for less motion, who gets none of this.
 */
export function useEffects(effects: readonly EffectId[], { burst = false, on = true } = {}) {
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const drawn = effects.length > 0 && !reduced;
  const list = effects.join();
  useEffect(() => {
    if (!drawn || !on || !front.current) return;
    return runEffects({
      effects: list.split(",") as EffectId[],
      front: front.current,
      back: back.current,
      burst,
    });
  }, [drawn, on, list, burst]);
  return { front, back, drawn };
}
