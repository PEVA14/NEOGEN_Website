/**
 * THE GRID, WITHOUT HOLES AND WITHOUT REORDERING.
 *
 * A signature product takes two columns, so one that falls on a row's last
 * column would leave a hole. The order is the reader's — they chose "price,
 * low to high" — so it is never the thing that gives: the card's WIDTH does. A
 * signature product with one column left stands in one column, in its own
 * world, and every row is full.
 */
export function spans<T>(
  items: readonly T[],
  isWide: (item: T) => boolean,
  columns: number,
): (1 | 2)[] {
  let column = 0;
  return items.map((item) => {
    const span = isWide(item) && column + 2 <= columns ? 2 : 1;
    column = (column + span) % columns;
    return span;
  });
}

/** How many of them end on a full row, at `wanted` or just after. */
export function fullRows(widths: readonly number[], columns: number, wanted: number): number {
  let slots = 0;
  for (let i = 0; i < widths.length; i += 1) {
    slots += widths[i];
    if (i + 1 >= wanted && slots % columns === 0) return i + 1;
  }
  return widths.length;
}
