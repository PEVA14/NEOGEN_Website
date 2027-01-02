/**
 * "SHOW WHAT WENT IN" — how any control that adds to the bag opens its summary
 * (`components/commerce/BagSummary`), which lives once, in the header. A signal
 * and not part of the bag: undoing a removal or another tab adding something
 * changes the bag and must not open anything.
 */
export interface SummaryRequest {
  key: number;
  /** What was just added. */
  variantIds: readonly string[];
  /** Its pictures, when the control already had them on screen. */
  images: Readonly<Record<string, string | null>>;
}

let request: SummaryRequest | null = null;
const listeners = new Set<() => void>();

export function showBagSummary(
  variantIds: readonly string[],
  images: Readonly<Record<string, string | null>> = {},
): void {
  request = { key: (request?.key ?? 0) + 1, variantIds, images };
  for (const listener of listeners) listener();
}

export function subscribeSummary(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getSummaryRequest = (): SummaryRequest | null => request;
export const getServerSummaryRequest = (): SummaryRequest | null => null;
