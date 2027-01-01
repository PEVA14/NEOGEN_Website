"use client";

import Link from "next/link";
import { Fragment, useState } from "react";

import styles from "./article.module.css";

import type { Piece } from "@/content/chains";

export interface BuildChainCopy {
  label: string;
  hint: string;
  slots: string;
  slot: string;
  empty: string;
  pieces: string;
  names: Readonly<Record<Piece, string>>;
  missing: string;
  missingOne: string;
  known: string;
  copper: string;
  unknown: string;
  page: string;
  try: string;
  reset: string;
}

const EMPTY: readonly (Piece | null)[] = [null, null, null];

/**
 * THREE PIECES, IN ORDER. Any three make a peptide, and changing one or its
 * place makes another: that is the whole lesson. It says which of them have a
 * page here and nothing about the rest, except that no page of ours names them.
 */
export function BuildChain({
  copy,
  pieces,
  chains,
}: {
  copy: BuildChainCopy;
  pieces: readonly Piece[];
  chains: readonly {
    name: string;
    sequence: readonly Piece[];
    copper: boolean;
    product: string;
    href: string;
  }[];
}) {
  const [chain, setChain] = useState(EMPTY);
  const [at, setAt] = useState(0);
  const letters = chain.join("");
  const missing = chain.filter((piece) => piece === null).length;
  const known = missing ? undefined : chains.find((c) => c.sequence.join("") === letters);

  const put = (piece: Piece) => {
    const next = chain.map((old, i) => (i === at ? piece : old));
    setChain(next);
    const gap = next.indexOf(null);
    if (gap >= 0) setAt(gap);
  };

  return (
    <figure className={styles.figure} aria-label={copy.label}>
      <p className={styles.hint}>{copy.hint}</p>
      <div className={styles.slots} role="group" aria-label={copy.slots}>
        {chain.map((piece, i) => (
          <Fragment key={i}>
            {i ? (
              <span
                className={styles.bond}
                data-made={piece && chain[i - 1] ? "" : undefined}
                aria-hidden="true"
              />
            ) : null}
            <button
              type="button"
              className={styles.slot}
              data-filled={piece ? "" : undefined}
              aria-pressed={i === at}
              aria-label={copy.slot
                .replace("{n}", String(i + 1))
                .replace("{piece}", piece ? copy.names[piece] : copy.empty)}
              onClick={() => setAt(i)}
            >
              {piece ? (
                <>
                  {piece}
                  <small>{copy.names[piece]}</small>
                </>
              ) : (
                i + 1
              )}
            </button>
          </Fragment>
        ))}
      </div>
      <div className={styles.pieces} role="group" aria-label={copy.pieces}>
        {pieces.map((piece) => (
          <button key={piece} type="button" onClick={() => put(piece)}>
            <b aria-hidden="true">{piece}</b> {copy.names[piece]}
          </button>
        ))}
      </div>
      <p className={styles.result} aria-live="polite">
        {missing === 3 ? null : missing ? (
          missing === 1 ? (
            copy.missingOne
          ) : (
            copy.missing.replace("{n}", String(missing))
          )
        ) : (
          <>
            <b>{letters}.</b>{" "}
            {known
              ? (known.copper ? copy.copper : copy.known).replace("{name}", known.product)
              : copy.unknown}{" "}
            {known ? (
              <Link href={known.href} prefetch={false} className={styles.link}>
                {copy.page}
              </Link>
            ) : null}
          </>
        )}
      </p>
      <div className={styles.picks}>
        <span>{copy.try}</span>
        {chains.map((c) => (
          <button
            key={c.name}
            type="button"
            aria-pressed={known === c}
            onClick={() => {
              setChain(c.sequence);
              setAt(0);
            }}
          >
            {c.name}
          </button>
        ))}
        <button
          type="button"
          disabled={missing === 3}
          onClick={() => {
            setChain(EMPTY);
            setAt(0);
          }}
        >
          {copy.reset}
        </button>
      </div>
    </figure>
  );
}
