import Link from "next/link";
import { Suspense } from "react";

import { activeProvider } from "@/payments";
import { logoutAction } from "@/server/ops/actions";
import { orderRepository, storageKind } from "@/server/persistence";

import { NavLabel, RevealTarget } from "./client";
import { NOT_DONE, OPS } from "./copy";
import styles from "./ops.module.css";

type Section = "home" | "orders" | "inventory" | "messages" | "announcements" | "content" | "help";

/* Plain line icons, drawn here: a few shapes do not need an icon library. */
const ICON: Record<Section, React.ReactNode> = {
  home: <path d="M3 9.5 10 4l7 5.5V16H3zM8 16v-4h4v4" />,
  orders: <path d="M3 6.5 10 3l7 3.5v7L10 17l-7-3.5zM3 6.5l7 3.5 7-3.5M10 10v7" />,
  inventory: <path d="M3 4h14v12H3zM3 8h14M3 12h14M8 4v4M12 8v4M7 12v4" />,
  messages: <path d="M3 5h14v10H3zM3 5l7 6 7-6" />,
  announcements: <path d="M3 8v4h3l8 4V4L6 8zM6 12v4h2.5v-3M17 8v4" />,
  content: <path d="M5 3h10v14H5zM8 7h4M8 10h4M8 13h2" />,
  help: (
    <path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM8 8.2a2 2 0 1 1 2.9 1.8c-.6.3-.9.7-.9 1.4M10 13.4v.9" />
  ),
};

const LINKS: readonly { id: Exclude<Section, "help">; href: string }[] = [
  { id: "home", href: "/ops" },
  { id: "orders", href: "/ops/pedidos" },
  { id: "inventory", href: "/ops/inventario" },
  { id: "messages", href: "/ops/mensajes" },
  { id: "announcements", href: "/ops/anuncios" },
  { id: "content", href: "/ops/contenido/efectos" },
];

/**
 * The console frame: six places and what each is for, help, who is signed in,
 * and — always visible —
 * what kind of environment this is. An operator must never have to wonder
 * whether a payment here is real money, or whether an order here will last.
 * "Pedidos" carries the number of orders that need a person, from the same
 * count the order list uses.
 */
export async function Shell({
  current,
  operator,
  children,
}: {
  current: Section;
  operator: string;
  children: React.ReactNode;
}) {
  const now = new Date().toISOString();
  let attention = 0;
  try {
    attention = (await orderRepository().counts(now)).attention;
  } catch {
    /* The bar must render even if the store is unreachable; the page says why. */
  }
  const provider = activeProvider();
  const notices: string[] = [];
  if (!provider.isConfigured()) {
    notices.push("Los pagos no están configurados.");
  } else if (provider.mode() === "test") {
    notices.push("Modo de prueba: los pagos no son dinero real.");
  }
  if (storageKind() === "memory") {
    notices.push("Datos temporales: se borran al reiniciar.");
  }

  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skip}>
        Ir al contenido
      </a>
      <header className={styles.bar}>
        <Link href="/ops" className={styles.brand}>
          NEOGEN
          <span className={styles.brandSub}>Panel</span>
        </Link>
        <nav aria-label="Secciones del panel" className={styles.nav}>
          {LINKS.map((l) => (
            <Link
              key={l.id}
              href={l.href}
              className={styles.navLink}
              aria-current={l.id === current ? "page" : undefined}
            >
              <svg viewBox="0 0 20 20" className={styles.navIcon} aria-hidden="true">
                {ICON[l.id]}
              </svg>
              <span className={styles.navText}>
                <NavLabel>{OPS.nav[l.id]}</NavLabel>
                <span className={styles.navHint}>{OPS.navHint[l.id]}</span>
              </span>
              {l.id === "orders" && attention > 0 ? (
                <span className={styles.navAlert}>
                  {attention}
                  <span className="sr-only"> necesitan tu ayuda</span>
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
        <Link
          href="/ops/ayuda"
          className={styles.helpLink}
          aria-current={current === "help" ? "page" : undefined}
        >
          <svg viewBox="0 0 20 20" className={styles.navIcon} aria-hidden="true">
            {ICON.help}
          </svg>
          <NavLabel>{OPS.nav.help}</NavLabel>
        </Link>
        <form action={logoutAction} className={styles.session}>
          <span className={styles.sessionName}>
            {OPS.signedInAs} <strong>{operator}</strong>
          </span>
          <button type="submit" className={styles.signOut}>
            {OPS.signOut}
          </button>
        </form>
      </header>
      <div className={styles.stage}>
        {notices.length > 0 ? (
          <p className={`${styles.envNotice} ${styles.noPrint}`}>{notices.join(" ")}</p>
        ) : null}
        <main id="main-content" className={styles.main}>
          {children}
        </main>
      </div>
      <Suspense fallback={null}>
        <RevealTarget />
      </Suspense>
    </div>
  );
}

/** `?ok=` / `?error=` from an action, as one sentence from the copy. */
export function Flash({ ok, error }: { ok?: string; error?: string }) {
  const done = OPS.done as Record<string, string>;
  const refusals = OPS.refusals as Record<string, string>;
  if (ok && done[ok]) {
    if (NOT_DONE.has(ok)) {
      return (
        <p className={styles.flash} data-tone="error" role="alert">
          {done[ok]}
        </p>
      );
    }
    return (
      <p className={styles.flash} data-tone="ok" role="status">
        {done[ok]}
      </p>
    );
  }
  if (error) {
    return (
      <p className={styles.flash} data-tone="error" role="alert">
        {refusals[error] ?? OPS.refusals.invalid_input}
      </p>
    );
  }
  return null;
}
