import { getImageProps } from "next/image";

import styles from "./Polyptych.module.css";

const VERSION = "v1";

/** One light of the polyptych: the lying vial on a wide window, the standing one on a narrow one. */
export function Light({ name, at }: { name: string; at: string }) {
  const common = { alt: "", loading: "lazy" as const };
  const wide = getImageProps({
    ...common,
    src: `/images/explora/poly-${name}-${VERSION}.webp`,
    width: 2600,
    height: 1625,
    sizes: "100vw",
  }).props;
  const tall = getImageProps({
    ...common,
    src: `/images/explora/poly-${name}-tall-${VERSION}.webp`,
    width: 1700,
    height: 1700,
    sizes: "(min-width: 48rem) 60rem, 54rem",
  }).props;
  return (
    <picture className={styles.light} data-light={at}>
      <source media="(min-width: 64rem)" srcSet={wide.srcSet} sizes={wide.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- art direction through getImageProps, which carries the alt */}
      <img {...tall} />
    </picture>
  );
}
