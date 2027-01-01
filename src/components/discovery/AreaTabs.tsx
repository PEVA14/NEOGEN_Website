"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";

import { AreaIcon } from "@/components/ui/AreaIcon";

import styles from "./AreaTabs.module.css";

import type { DiscoveryAreaId } from "@/data/discovery";

export interface AreaTab {
  id: DiscoveryAreaId;
  href: string;
  label: string;
}

/**
 * THE EIGHT AREAS, AS THE HOMEPAGE'S TABS — but each one is a page, so they
 * are links and the one being read says so (`aria-current`).
 *
 * On a phone the row is swiped. The area being read is brought into view
 * before the first paint, by moving the row only: never the page.
 */
export function AreaTabs({
  label,
  tabs,
  current,
}: {
  /** Names the navigation — "Áreas de investigación". */
  label: string;
  tabs: readonly AreaTab[];
  current: DiscoveryAreaId;
}) {
  const row = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const list = row.current;
    const here = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !here) return;
    const box = here.getBoundingClientRect();
    const frame = list.getBoundingClientRect();
    list.scrollLeft += box.left + box.width / 2 - (frame.left + frame.width / 2);
  }, [current]);

  return (
    <nav aria-label={label}>
      <ul className={styles.tabs} ref={row}>
        {tabs.map((tab) => (
          <li key={tab.id} className={styles.cell} data-area={tab.id}>
            <Link
              href={tab.href}
              prefetch={false}
              className={styles.tab}
              aria-current={tab.id === current ? "page" : undefined}
              data-symbol-host=""
            >
              <AreaIcon id={tab.id} className={styles.icon} />
              <span>{tab.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
