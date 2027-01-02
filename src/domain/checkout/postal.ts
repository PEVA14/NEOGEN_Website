import { isMxPostalCode } from "./validate";

/**
 * THE STATE A POSTAL CODE IS IN, from its first two digits.
 *
 * Every Mexican postal code starts with two digits that belong to one federal
 * entity, so the state can be proposed without asking anyone. The ranges are the
 * postal service's; 00, 17, 18 and 19 are not in use.
 *
 * Municipality and colonia cannot be worked out this way: they need a list, and
 * using one is the owner's decision (`docs/PROJECT_STATE.md`). Until then they
 * are typed.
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

/** A code of `MX_STATES`, or null while there is nothing to say. */
export function stateForPostalCode(value: string): string | null {
  if (!isMxPostalCode(value)) return null;
  const start = Number(value.replace(/\D+/g, "").slice(0, 2));
  return RANGES.find(([from, to]) => start >= from && start <= to)?.[2] ?? null;
}
