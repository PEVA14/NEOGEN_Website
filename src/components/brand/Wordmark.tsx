import { glyphPath, WIDTHS, type Glyph } from "./letterforms";

const NAME: readonly Glyph[] = ["N", "E", "O", "G", "E", "N"];
/** The space between letters, as the logo sets it. */
const TRACK = 215;

const SET = (() => {
  let x = 0;
  const letters = NAME.map((glyph) => {
    const at = x;
    x += WIDTHS[glyph] + TRACK;
    return { at, d: glyphPath(glyph) };
  });
  return { letters, width: x - TRACK };
})();

/** The six letters in place, for a renderer that is not the page (the share card). */
export const wordmarkLetters = () => SET.letters;

/**
 * NEOGEN as the logo writes it, inked in `currentColor`. Sized like a word:
 * its capitals are as tall as the surrounding text's (0.7em). Decorative
 * unless it is given a `label`.
 */
export function Wordmark({ label, className }: { label?: string; className?: string }) {
  return (
    <svg
      viewBox={`0 -18 ${SET.width} 1036`}
      width={SET.width}
      height={1036}
      fill="currentColor"
      className={className}
      style={{ inlineSize: `${(0.7 * SET.width) / 1000}em`, blockSize: "0.7252em", flex: "none" }}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {SET.letters.map(({ at, d }, i) => (
        <path key={i} fillRule="evenodd" transform={`translate(${at} 0)`} d={d} />
      ))}
    </svg>
  );
}

/**
 * One letter of it, for where the name comes apart (the hero, the six vials).
 * Its box is the glyph: 1em is the cap height, so the same letter in two
 * places is the same box at two sizes, which is what `HeroHandoff` needs.
 */
export function WordmarkLetter({ index }: { index: number }) {
  const glyph = NAME[index];
  const width = WIDTHS[glyph];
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
      }}
    >
      <path fillRule="evenodd" d={glyphPath(glyph)} />
    </svg>
  );
}
