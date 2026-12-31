/**
 * THE GRID'S ORDER, WITHOUT HOLES.
 *
 * A signature product takes two columns, so one that falls on a row's last
 * column would leave it empty. CSS can fill the hole by drawing cards out of
 * order (`dense`), but then the eye and the keyboard read different lists. So
 * the list itself is settled here: the next standard card steps in front, and
 * what is read is what is seen. With no card left to step in, the signature
 * product goes one place earlier. Nothing is repeated and nothing is dropped.
 */
export function arrange<T>(
  items: readonly T[],
  isWide: (item: T) => boolean,
  columns: number,
): T[] {
  const queue = [...items];
  const out: T[] = [];
  let column = 0;
  while (queue.length > 0) {
    let next = 0;
    if (isWide(queue[0]) && column === columns - 1) {
      const step = queue.findIndex((item) => !isWide(item));
      if (step === -1) {
        /* Only signature products left: the card before them moves to the end. */
        const last = out.at(-1);
        if (last !== undefined && !isWide(last)) {
          out.pop();
          queue.push(last);
          column -= 1;
          continue;
        }
      } else next = step;
    }
    const [item] = queue.splice(next, 1);
    out.push(item);
    const span = isWide(item) ? 2 : 1;
    column = column + span > columns ? span % columns : (column + span) % columns;
  }
  return out;
}

/** How many of them end on a full row, at `wanted` or just after. */
export function fullRows<T>(
  items: readonly T[],
  isWide: (item: T) => boolean,
  columns: number,
  wanted: number,
): number {
  let slots = 0;
  for (let i = 0; i < items.length; i += 1) {
    slots += isWide(items[i]) ? 2 : 1;
    if (i + 1 >= wanted && slots % columns === 0) return i + 1;
  }
  return items.length;
}
