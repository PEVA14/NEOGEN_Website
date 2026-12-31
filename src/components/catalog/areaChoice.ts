"use client";

import { useCallback } from "react";

import { prefersReducedMotion } from "@/lib/reducedMotion";

import { activeFilterCount, clearFilters, toggleValue } from "./filters";
import { useUrlFilters } from "./useUrlFilters";

/**
 * The start of the results: where a choice of area takes the visitor. Once the
 * new list is laid out: a smooth scroll begun before it is cut short by it.
 */
export function goToResults(resultsId: string): void {
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      document
        .getElementById(resultsId)
        ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" }),
    ),
  );
}

/**
 * THE CHOICE OF AREAS, ONE STATE. The tiles, the results
 * and the chips all read and write the same place — the address
 * (`useUrlFilters`) — so none of them can disagree. Several areas add up, as
 * they always have.
 */
export function useAreaChoice() {
  const [filters, setFilters] = useUrlFilters();
  const chosen = filters.lists.area;
  const toggle = useCallback(
    (id: string) => setFilters(toggleValue(filters, "area", id)),
    [filters, setFilters],
  );
  const clear = useCallback(() => setFilters(clearFilters(filters)), [filters, setFilters]);
  return {
    chosen,
    toggle,
    clear,
    active: activeFilterCount(filters),
    searching: filters.query.trim().length > 0,
  };
}
