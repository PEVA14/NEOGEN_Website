import styles from "./ops.module.css";

/*
 * THE PANEL'S LINE ICONS, drawn here: a few shapes do not need a library.
 * Always beside words, never instead of them, so each one is decoration.
 */
const PATHS = {
  alert: "M10 3.5 17.5 16.5h-15zM10 8.5v4M10 14.2v.4",
  box: "M3 6.5 10 3l7 3.5v7L10 17l-7-3.5zM3 6.5l7 3.5 7-3.5M10 10v7",
  cancel: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM7.6 7.6l4.8 4.8M12.4 7.6l-4.8 4.8",
  check: "m4.5 10.5 3.5 3.5 7.5-8",
  chevron: "m7.5 4.5 5.5 5.5-5.5 5.5",
  clock: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6.2V10l2.6 2",
  download: "M10 3v9M6.5 8.7 10 12.2l3.5-3.5M4 16h12",
  external: "M8.5 4.5H4v11.5h11.5v-4.5M11.5 4H16v4.5M16 4l-7 7",
  hash: "M8 4 6.5 16M13.5 4 12 16M4 8h12.5M3.5 12H16",
  home: "M3 9.5 10 4l7 5.5V16H3zM8 16v-4h4v4",
  label: "M4.5 3h11v14h-11zM7.3 6v4.5M9.1 6v4.5M10.9 6v4.5M12.7 6v4.5M7.3 13.5h5.4",
  list: "M4 6h12M4 10h12M4 14h7",
  lock: "M5 9h10v7.5H5zM7 9V6.7a3 3 0 0 1 6 0V9",
  mail: "M3 5h14v10H3zM3 5l7 6 7-6",
  money: "M2.5 5.5h15v9h-15zM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 10h.2M14.8 10h.2",
  pause: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM8.3 7.5v5M11.7 7.5v5",
  pencil: "M4 16l.8-3.3 8.3-8.3 2.5 2.5-8.3 8.3zM11.5 6l2.5 2.5",
  phone: "M4 4h3l1.5 3.5L6.8 9a9 9 0 0 0 4.2 4.2l1.5-1.7L16 13v3h-1.5A10.5 10.5 0 0 1 4 5.5z",
  pin: "M10 17.3s5.3-5 5.3-9A5.3 5.3 0 0 0 4.7 8.3c0 4 5.3 9 5.3 9zM10 6.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z",
  play: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM8.5 7.2v5.6l4.3-2.8z",
  print: "M6 7V3h8v4M6 13.5H3V7h14v6.5h-3M6 11h8v6H6z",
  refresh:
    "M16 8.3A6.3 6.3 0 0 0 4.8 6.5M4.5 3.5v3.3h3.3M4 11.7a6.3 6.3 0 0 0 11.2 1.8M15.5 16.5v-3.3h-3.3",
  truck:
    "M1.5 5h10v9h-10zM11.5 8h3.5l3 3v3h-6.5M5 16.2a1.6 1.6 0 1 0 0-.1M13.6 16.2a1.6 1.6 0 1 0 0-.1",
  undo: "M7 4.5 3.5 8 7 11.5M3.5 8h8.3a4 4 0 0 1 0 8H8",
  user: "M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c.6-3.3 2.9-5 6-5s5.4 1.7 6 5",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 20 20" className={styles.navIcon} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
