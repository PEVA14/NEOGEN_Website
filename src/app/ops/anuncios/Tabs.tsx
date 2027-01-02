import Link from "next/link";

import panel from "../ops.module.css";

const TABS = [
  { id: "announcements", href: "/ops/anuncios", label: "Anuncios" },
  { id: "notices", href: "/ops/anuncios/notificaciones", label: "Notificaciones" },
] as const;

/** The two things the shop says by itself: a large announcement, and small notices. */
export function AnnouncementTabs({ current }: { current: (typeof TABS)[number]["id"] }) {
  return (
    <nav aria-label="Lo que dice la tienda" className={panel.tabGroups}>
      <ul className={panel.tabs}>
        {TABS.map((t) => (
          <li key={t.id}>
            <Link
              href={t.href}
              className={panel.tab}
              aria-current={t.id === current ? "page" : undefined}
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
