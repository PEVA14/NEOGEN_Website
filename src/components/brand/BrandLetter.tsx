import { glyphPath, WIDTHS, type Glyph } from "./letterforms";
import { WordmarkLetter } from "./Wordmark";

import type { ReactNode } from "react";

/**
 * How the large NEOGEN is made: in the hero, and behind the six vials.
 *
 *   tinta     the logo's own letters, in ink. The approved lettering.
 *   relieve   the same letters pressed blind into the surface: no ink at all,
 *             only the light and the shadow of a real edge (rendered).
 *   molecula  the skeleton of the same letters, drawn as the emblem is: bonds
 *             and atoms.
 *   materia   the same letters cut out of the package itself: cap, aluminium,
 *             glass and paper, photographed close.
 */
export type Lettering = "tinta" | "relieve" | "molecula" | "materia";

const NAME: readonly Glyph[] = ["N", "E", "O", "G", "E", "N"];

/** Where each letter's relief stands, in cap heights: it carries its shadow. */
const RELIEF = { x: -0.05, y: -0.06, margin: 0.21, h: 1.24 };

type Atom = readonly [x: number, y: number, r: number];
const MOLECULE: Record<Glyph, { bonds: string; atoms: readonly Atom[] }> = {
  N: {
    bonds: "M36 964V36L809 964V36",
    atoms: [
      [36, 964, 49],
      [36, 36, 30],
      [809, 964, 30],
      [809, 36, 55],
    ],
  },
  E: {
    bonds: "M690 36H36V964H690M36 500H600",
    atoms: [
      [690, 36, 30],
      [36, 36, 30],
      [36, 500, 43],
      [36, 964, 30],
      [690, 964, 49],
      [600, 500, 34],
    ],
  },
  O: {
    bonds: "M36 500A477 482 0 1 1 990 500A477 482 0 1 1 36 500Z",
    atoms: [
      [848, 157, 53],
      [100, 742, 43],
      [752, 918, 30],
    ],
  },
  G: {
    bonds: "M776 190A424 482 0 1 0 878 500H508",
    atoms: [
      [776, 190, 49],
      [878, 500, 30],
      [508, 500, 55],
      [100, 760, 30],
    ],
  },
};

/** The four materials of the closed vial, and which piece each letter shows. */
const MATERIAL = ["cap", "metal", "glass", "label", "foot", "cap-side"] as const;

/**
 * One letter. Its box is the logo's glyph whatever it is made of: 1em is the
 * cap height, so a letter in the hero and the same letter on the shelf are one
 * box at two sizes, which is what `HeroHandoff` scales between.
 */
export function BrandLetter({
  index,
  lettering = "tinta",
  place = "line",
}: {
  index: number;
  lettering?: Lettering;
  /** Materia needs an id for its clip; the letter exists twice on the page. */
  place?: "hero" | "line";
}) {
  const glyph = NAME[index];
  const width = WIDTHS[glyph];
  if (lettering === "tinta") return <WordmarkLetter index={index} />;

  if (lettering === "relieve") {
    return (
      <span
        aria-hidden="true"
        style={{
          display: "block",
          position: "relative",
          inlineSize: `${width / 1000}em`,
          blockSize: "1em",
        }}
      >
        {/* The face, faintly, so the letter reads where no edge catches light. */}
        <Drawing width={width} fill>
          <path fillRule="evenodd" d={glyphPath(glyph, 0.125)} />
        </Drawing>
        {/* eslint-disable-next-line @next/next/no-img-element -- light and shadow only, laid over any ground */}
        <img
          src={`/images/brand/relief-${index}.webp`}
          alt=""
          style={{
            position: "absolute",
            maxInlineSize: "none",
            left: `${RELIEF.x}em`,
            top: `${RELIEF.y}em`,
            inlineSize: `${width / 1000 + RELIEF.margin}em`,
            blockSize: `${RELIEF.h}em`,
          }}
        />
      </span>
    );
  }

  if (lettering === "molecula") {
    const { bonds, atoms } = MOLECULE[glyph];
    return (
      <Drawing width={width}>
        <path d={bonds} fill="none" stroke="currentColor" strokeWidth={24} strokeLinejoin="round" />
        <g style={{ fill: "var(--atom, #1f4fe0)" }}>
          {atoms.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      </Drawing>
    );
  }

  const clip = `materia-${place}-${index}`;
  return (
    <Drawing width={width}>
      <clipPath id={clip}>
        <path clipRule="evenodd" d={glyphPath(glyph, 0.2)} />
      </clipPath>
      <image
        href={`/images/brand/materia-${MATERIAL[index]}-v1.webp`}
        x={width / 2 - 560}
        y={-60}
        width={1120}
        height={1120}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clip})`}
      />
      {/* On the hero's black, dark glass needs its edge lit. */}
      {place === "hero" ? (
        <path
          d={glyphPath(glyph, 0.2)}
          fill="none"
          stroke="#dfe6f5"
          strokeOpacity={0.5}
          strokeWidth={4}
        />
      ) : null}
    </Drawing>
  );
}

function Drawing({
  width,
  fill = false,
  children,
}: {
  width: number;
  /** Laid behind something else in the same box. */
  fill?: boolean;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} 1000`}
      fill="currentColor"
      aria-hidden="true"
      style={{
        display: "block",
        overflow: "visible",
        inlineSize: `${width / 1000}em`,
        blockSize: "1em",
        ...(fill ? { position: "absolute", inset: 0 } : null),
      }}
    >
      {children}
    </svg>
  );
}
