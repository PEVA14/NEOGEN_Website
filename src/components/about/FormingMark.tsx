"use client";

import { NeogenMark } from "@/components/brand/NeogenMark";
import { assemble } from "@/components/brand/markMotion";

import styles from "./about.module.css";
import { Seen } from "./Seen";

/** NEOGEN's mark, made in front of the reader the moment the text says it was. */
export function FormingMark() {
  return (
    <Seen
      className={styles.mark}
      at={0.35}
      onSeen={(el) => {
        const svg = el.querySelector("svg");
        if (svg) void assemble(svg);
      }}
    >
      <NeogenMark respond />
    </Seen>
  );
}
