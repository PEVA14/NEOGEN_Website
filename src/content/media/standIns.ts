import STAND_INS from "./standIns.json" with { type: "json" };

/**
 * A flagship's stand-in wearing another presentation's label, so a vial that
 * leaves its card as 40 mg lands as 40 mg. Same canvas, same frame, same crop
 * as the default one in `specimens.json`, which is the first presentation's.
 * Written by `npm run capture:specimen -- <slug> --stage`; server only, like
 * every file named after a variant.
 */
const FILES = STAND_INS as Record<string, string>;

export const standInFile = (slug: string, variantId: string): string | null =>
  FILES[`${slug} ${variantId}`] ?? null;
