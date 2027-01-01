/**
 * HOW THE BAG'S BAYS SHARE THE LEDGE.
 *
 * Every row is filled: the last bay (the free water, when there is one) takes
 * whatever its row has left, so the stone never ends halfway across. The
 * column is also what tells each bay which stretch of the photograph is its
 * own, which is why it is counted here and not left to the browser.
 */
interface Cell {
  cols: number;
  col: number;
  span: number;
}

export interface Bay {
  /** Beside the summary, on a computer. */
  wide: Cell;
  /** The full width of a tablet. */
  medium: Cell;
}

const columnsFor = (n: number, max: number) => {
  if (n <= max) return n;
  for (let cols = max; cols >= max - 1; cols -= 1) if (n % cols === 0) return cols;
  return max;
};

const cellFor = (i: number, n: number, max: number): Cell => {
  const cols = columnsFor(n, max);
  const col = i % cols;
  return { cols, col, span: i === n - 1 ? cols - col : 1 };
};

export function bayGrid(n: number): readonly Bay[] {
  return Array.from({ length: n }, (_, i) => ({
    wide: cellFor(i, n, 4),
    medium: cellFor(i, n, 3),
  }));
}
