/**
 * NEOGEN, DRAWN FROM THE LOGO. Not a typeface: the brand's own artwork
 * (`public/branding/NEOGEN Full Logo.png`), measured off it and redrawn as
 * geometry, so it stays sharp at any size and its letters can move apart.
 *
 * Units: 1000 to the cap height, y down, the cap line at 0.
 */
export const LOGO_WEIGHT = 0.163;

export type Glyph = "N" | "E" | "O" | "G";
export const WIDTHS: Record<Glyph, number> = { N: 845, E: 729, O: 1027, G: 919 };
/** The round letters overshoot, as drawn. */
export const OVERSHOOT = 18;

const f = (n: number) => String(Math.round(n * 10) / 10);

export function glyphPath(glyph: Glyph, weight = LOGO_WEIGHT): string {
  const s = weight * 1000;
  const W = WIDTHS[glyph];
  if (glyph === "N") {
    /* Two parallel edges, `h` apart on the level, cut by the cap line and the
       foot: the diagonal keeps the stem's weight at any weight. */
    const cut = s * 1.04;
    const h = s * 1.35;
    const m = 1000 / (W - 2 * cut + h);
    const y = (W - s - cut) * m;
    return `M0 0H${f(cut)}L${f(W - s)} ${f(y)}V0H${f(W)}V1000H${f(W - cut)}L${f(s)} ${f(1000 - y)}V1000H0Z`;
  }
  if (glyph === "E") {
    const mid = 500;
    const t = s * 0.97;
    return `M0 0H${W}V${f(t)}H${f(s)}V${f(mid - t / 2)}H${f(W * 0.911)}V${f(mid + t / 2)}H${f(s)}V${f(1000 - t)}H${W}V1000H0Z`;
  }
  const ry = 500 + OVERSHOOT;
  if (glyph === "O") {
    const rx = W / 2;
    const ix = rx - s * 1.04;
    const iy = ry - s;
    return `M0 500A${f(rx)} ${ry} 0 1 1 ${W} 500A${f(rx)} ${ry} 0 1 1 0 500ZM${f(rx - ix)} 500A${f(ix)} ${f(iy)} 0 1 0 ${f(rx + ix)} 500A${f(ix)} ${f(iy)} 0 1 0 ${f(rx - ix)} 500Z`;
  }
  /* G: an open ring, cut square to its stroke, with a bar and a short stem. */
  const cx = 523;
  const R = 520;
  const r = R - s * 1.02;
  const a = (-45.6 * Math.PI) / 180;
  const top = [cx + R * Math.cos(a), 500 + R * Math.sin(a)];
  const inTop = [cx + r * Math.cos(a), 500 + r * Math.sin(a)];
  const foot = 500 + Math.sqrt(R * R - (W - cx) ** 2);
  const inX = W - s;
  const inFoot = 500 + Math.sqrt(Math.max(0, r * r - (inX - cx) ** 2));
  return `M${f(top[0])} ${f(top[1])}A${R} ${R} 0 1 0 ${W} ${f(foot)}V450H508V${f(450 + s * 0.89)}H${f(inX)}V${f(inFoot)}A${f(r)} ${f(r)} 0 1 1 ${f(inTop[0])} ${f(inTop[1])}Z`;
}
