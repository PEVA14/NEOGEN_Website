import { routes } from "@/config/routes";

/**
 * WHERE AN ANNOUNCEMENT MAY APPEAR: the pages where a visitor looks around.
 *
 * A list of what is allowed, not of what is forbidden, so a page added later
 * is quiet until somebody decides otherwise. Left out on purpose: the bag, the
 * checkout and its payment, an order's pages and "Rastrear" (somebody is
 * buying or waiting), and the policies (the checkout opens them to be read).
 * The panel is outside this layout altogether.
 */
const SECTIONS = [routes.products, routes.research, routes.peptides, routes.faq] as const;

/** `path` without its language, as `splitLocaleFromPath` returns it. */
export function mayAppearOn(path: string): boolean {
  return path === "/" || SECTIONS.some((s) => path === s || path.startsWith(`${s}/`));
}
