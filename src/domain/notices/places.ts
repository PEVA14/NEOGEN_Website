import { routes } from "@/config/routes";

/**
 * WHERE A NOTICE MAY APPEAR: the homepage and the products. Not in Research,
 * which is for reading; and, like the announcements, never in the bag, the
 * checkout, an order's pages or the policies.
 *
 * `path` without its language, as `splitLocaleFromPath` returns it.
 */
export function noticesMayAppearOn(path: string): boolean {
  return path === "/" || path === routes.products || path.startsWith(`${routes.products}/`);
}

/** The product a page is about, or null. */
export function productOf(path: string): string | null {
  const rest = path.startsWith(`${routes.products}/`) ? path.slice(routes.products.length + 1) : "";
  return rest !== "" && !rest.includes("/") ? rest : null;
}
