"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { ReactNode } from "react";

/**
 * A HEADER LINK THAT KNOWS WHERE YOU ARE (Research architecture pass,
 * 2026-10-05). Inside a section — any page under its path — the link is
 * marked `aria-current` ("page" on the section's own page, "true" below it),
 * and the header styles it by weight and underline, never by colour.
 *
 * `others` are the header's links to single pages inside this section (the
 * peptide guide, inside Research): on one of those, only its own link is marked.
 */
export function NavLink({
  href,
  className,
  others = [],
  children,
}: {
  href: string;
  className?: string;
  others?: readonly string[];
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const inside = pathname.startsWith(`${href}/`) && !others.includes(pathname);
  const current = pathname === href ? "page" : inside ? "true" : undefined;
  return (
    <Link href={href} className={className} aria-current={current}>
      {children}
    </Link>
  );
}
