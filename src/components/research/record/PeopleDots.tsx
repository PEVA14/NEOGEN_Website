/**
 * ONE DOT, ONE PERSON. Two patterned rectangles, so 281 people and 2,539 cost
 * the page the same. The number is in the text above it.
 */
export function PeopleDots({ n, id }: { n: number; id: string }) {
  const columns = n > 900 ? 100 : 60;
  const step = 10;
  const rows = Math.floor(n / columns);
  const rest = n % columns;
  const fill = `url(#dots-${id})`;
  return (
    <svg viewBox={`0 0 ${columns * step} ${(rows + (rest ? 1 : 0)) * step}`} aria-hidden="true">
      <defs>
        <pattern id={`dots-${id}`} width={step} height={step} patternUnits="userSpaceOnUse">
          <circle cx={step / 2} cy={step / 2} r="3.1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width={columns * step} height={rows * step} fill={fill} />
      {rest > 0 ? <rect y={rows * step} width={rest * step} height={step} fill={fill} /> : null}
    </svg>
  );
}
