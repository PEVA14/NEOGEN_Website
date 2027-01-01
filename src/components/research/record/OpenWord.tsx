"use client";

import Link from "next/link";
import { useState } from "react";

import styles from "./record.module.css";

/**
 * A WORD THAT OPENS. Touching it writes its glossary definition into the
 * sentence, right after the word, and the paragraph makes room: nobody is sent
 * to another page to understand this one. It is still the word's own link, so
 * a new tab or a page without script goes to the glossary.
 */
export function OpenWord({
  href,
  text,
  definition,
}: {
  href: string;
  text: string;
  definition: string;
}) {
  const [open, setOpen] = useState(false);
  const words = ` (${lower(definition).replace(/\.$/, "")})`.split(" ");
  return (
    <>
      <Link
        href={href}
        prefetch={false}
        className={styles.word}
        aria-expanded={open}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setOpen(!open);
        }}
      >
        {text}
      </Link>
      <span aria-live="polite">
        {open ? (
          <span className={styles.written}>
            {words.map((word, i) => (
              <span key={i} style={{ animationDelay: `${Math.min(i * 16, 600)}ms` }}>
                {word}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </>
  );
}

/** Only an opening article or noun loses its capital, never an acronym. */
const lower = (text: string) =>
  /^[A-ZÁÉÍÓÚÑ]([a-záéíóúñ]| )/.test(text) ? text[0].toLowerCase() + text.slice(1) : text;
