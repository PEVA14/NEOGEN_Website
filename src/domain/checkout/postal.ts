import { compact } from "@/lib/search";

import { digits, isMxPostalCode } from "./validate";

/**
 * WHERE A POSTAL CODE IS.
 *
 * THE STATE comes from its first two digits: every Mexican postal code starts
 * with two that belong to one federal entity, so it can be proposed without
 * asking anyone. The ranges are the postal service's; 00, 17, 18 and 19 are not
 * in use.
 *
 * THE MUNICIPALITY AND ITS COLONIAS come from a list (GeoNames, CC BY 4.0, which
 * the form credits), split by those two digits into `public/postal`
 * (`scripts/import-postal-codes.mjs`). It proposes and never decides: it can be
 * out of date, so what is not on it can always be written, and nothing here is
 * asked when an order is validated.
 */
const RANGES: readonly [from: number, to: number, state: string][] = [
  [1, 16, "CMX"],
  [20, 20, "AGU"],
  [21, 22, "BCN"],
  [23, 23, "BCS"],
  [24, 24, "CAM"],
  [25, 27, "COA"],
  [28, 28, "COL"],
  [29, 30, "CHP"],
  [31, 33, "CHH"],
  [34, 35, "DUR"],
  [36, 38, "GUA"],
  [39, 41, "GRO"],
  [42, 43, "HID"],
  [44, 49, "JAL"],
  [50, 57, "MEX"],
  [58, 61, "MIC"],
  [62, 62, "MOR"],
  [63, 63, "NAY"],
  [64, 67, "NLE"],
  [68, 71, "OAX"],
  [72, 75, "PUE"],
  [76, 76, "QUE"],
  [77, 77, "ROO"],
  [78, 79, "SLP"],
  [80, 82, "SIN"],
  [83, 85, "SON"],
  [86, 86, "TAB"],
  [87, 89, "TAM"],
  [90, 90, "TLA"],
  [91, 96, "VER"],
  [97, 97, "YUC"],
  [98, 99, "ZAC"],
];

const stateAt = (start: string) =>
  RANGES.find(([from, to]) => Number(start) >= from && Number(start) <= to)?.[2] ?? null;

/** A code of `MX_STATES`, or null while there is nothing to say. */
export function stateForPostalCode(value: string): string | null {
  return isMxPostalCode(value) ? stateAt(digits(value).slice(0, 2)) : null;
}

/** One file of the list: a postal code, then what `placeIn` reads from it. */
export type PostalRegion = Readonly<Record<string, readonly string[]>>;

export interface PostalPlace {
  /** The municipality, or the borough in Mexico City. It is what is proposed. */
  city: string;
  /** The city, where it has another name: Cancún is in Benito Juárez. */
  town: string | null;
  colonias: readonly string[];
}

/** Which file a postal code is in, known from its second digit on. */
export function postalRegion(value: string): string | null {
  const start = digits(value).slice(0, 2);
  return start.length === 2 && stateAt(start) ? start : null;
}

export function placeIn(region: PostalRegion, postalCode: string): PostalPlace | null {
  const code = digits(postalCode);
  if (!Object.hasOwn(region, code)) return null;
  const [city, town, ...colonias] = region[code];
  return { city, town: town || null, colonias };
}

/** The same name, however its accents, capitals and spaces were written. */
export const sameName = (a: string, b: string) => compact(a) !== "" && compact(a) === compact(b);

/**
 * Whether what was written as the city can be where the postal code is. People
 * write the municipality, the city, half of either ("San Pedro"), "CDMX" or their
 * own town, and all of them are right: only another place is worth a word.
 */
export function cityFits(written: string, place: PostalPlace): boolean {
  const said = compact(written).replace(/^cdmx$/, "ciudaddemexico");
  if (!said) return true;
  return (
    [place.city, place.town ?? ""]
      .map(compact)
      .some((name) => name !== "" && (name.includes(said) || said.includes(name))) ||
    place.colonias.some((name) => compact(name) === said)
  );
}

/* ---- the colonia --------------------------------------------------------- */

/**
 * THE COLONIA, which is the one thing a postal code cannot always answer: most
 * have one or two, some have hundreds.
 *
 * With a list it is chosen (`writing: false`), and "not on the list" is always
 * there. Without one, or when it is not on it, it is written.
 */
export interface ColoniaState {
  value: string;
  /** The colonias of the last postal code that was found. Null without one. */
  list: readonly string[] | null;
  writing: boolean;
}

export type ColoniaEvent =
  | { type: "set"; value: string }
  /** A postal code was looked up: its colonias, or null when it gave none. */
  | { type: "place"; colonias: readonly string[] | null }
  | { type: "write" }
  | { type: "choose" };

/**
 * What a change of postal code does to it. One that was written by hand stays,
 * as does one that is also in the new list. One chosen from the list before is
 * of another postal code, so it goes. When nothing was found nothing is erased.
 */
export function coloniaAfter(state: ColoniaState, event: ColoniaEvent): ColoniaState {
  switch (event.type) {
    case "set":
      return { ...state, value: event.value };
    case "write":
      return { ...state, value: "", writing: true };
    case "choose":
      return { ...state, value: only(state.list), writing: !state.list };
    case "place": {
      const { colonias: list } = event;
      if (!list?.length) return { ...state, list: null, writing: true };
      const known = list.find((name) => sameName(name, state.value));
      if (known) return { value: known, list, writing: false };
      if (state.value && state.writing) return { ...state, list };
      return { value: only(list), list, writing: false };
    }
  }
}

/** With a single answer there is nothing to ask. */
const only = (list: readonly string[] | null) => (list?.length === 1 ? list[0] : "");
