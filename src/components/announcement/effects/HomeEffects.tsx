"use client";

import { useState } from "react";

import { useEffects } from "./useEffects";
import styles from "./HomeEffects.module.css";

import type { EffectId } from "@/domain/announcement/types";
import type { AnnouncementLabels } from "../AnnouncementPiece";

/** The announcement whose effects this browser turned off. */
const KEY = "neogen.effects-off.v1";

function wasTurnedOff(key: string): boolean {
  try {
    return window.localStorage.getItem(KEY) === key;
  } catch {
    return false;
  }
}

/**
 * OVER THE HOMEPAGE, for as long as the announcement is up: nothing in it can
 * be pressed and it is under the header. What moves without end has to be
 * stoppable (WCAG 2.2.2), so it comes with its own small switch, and what the
 * visitor chooses is kept for this announcement.
 */
export function HomeEffects({
  effects,
  id,
  labels,
}: {
  effects: readonly EffectId[];
  /** The announcement's public key. */
  id: string;
  labels: AnnouncementLabels;
}) {
  const [off, setOff] = useState(() => wasTurnedOff(id));
  const { front, drawn } = useEffects(effects, { on: !off });
  if (!drawn) return null;

  const change = () => {
    setOff(!off);
    try {
      if (off) window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, id);
    } catch {
      /* It stops all the same; only the next page will not remember. */
    }
  };
  const label = off ? labels.effectsOn : labels.effectsOff;
  return (
    <>
      <canvas ref={front} className={styles.air} data-off={off || undefined} aria-hidden="true" />
      <button type="button" className={styles.switch} onClick={change} title={label}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          {off ? <path d="M7 4.5l8.5 5.5L7 15.5z" /> : <path d="M7 5v10M13 5v10" />}
        </svg>
        <span className="sr-only">{label}</span>
      </button>
    </>
  );
}
