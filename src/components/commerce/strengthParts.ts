/** "5 mg" → ["5", "mg"]; a blend's "5 mg + 5 mg" stays whole. */
const measure = (label: string) => /^([\d.,]+)\s*(\S+)$/.exec(label)?.slice(1) ?? null;

export const isMeasure = (label: string) => measure(label) !== null;

/**
 * A row of strengths as it is printed: figures with their shared unit said once
 * at the end ("5 10 15 30 mg"), or whole labels when they do not share one.
 */
export function strengthRow(labels: readonly string[]): { figures: string[]; unit: string | null } {
  const parts = labels.map(measure);
  const unit = parts[0]?.[1];
  const shared = unit !== undefined && parts.every((part) => part?.[1] === unit);
  return shared
    ? { figures: parts.map((part) => part?.[0] ?? ""), unit }
    : { figures: [...labels], unit: null };
}
