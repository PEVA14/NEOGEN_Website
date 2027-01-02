"use client";

import { useCallback, useMemo } from "react";

import { useUrlSearch } from "@/lib/useUrlSearch";

import { parseFilters, serializeFilters, type CatalogFilters } from "./filters";

/*
 * The catalogue's filters, read from and written to the query string. The
 * URL mechanics — server snapshot, `replaceState`, back-button sync — live in
 * `useUrlSearch`, shared with the research compendium.
 */
export function useUrlFilters(): [CatalogFilters, (next: CatalogFilters) => void] {
  const [search, setSearch] = useUrlSearch();
  const filters = useMemo(() => parseFilters(search), [search]);
  const setFilters = useCallback(
    (next: CatalogFilters) => setSearch(serializeFilters(next)),
    [setSearch],
  );
  return [filters, setFilters];
}

/** How many pages of results are open. In the address too, under this name. */
const PAGES_PARAM = "paginas";
const MOST_PAGES = 20;

/**
 * "Show more", kept in the address with the filters (UX-03): a visitor who
 * opens a product from the third page and goes back finds three pages, at the
 * card they left. A new search or filter writes the address afresh
 * (`serializeFilters`), which is what starts it again at the first.
 */
export function useUrlPages(): [number, (pages: number) => void] {
  const [search, setSearch] = useUrlSearch();
  const asked = Number(new URLSearchParams(search).get(PAGES_PARAM));
  const pages = Number.isInteger(asked) && asked > 1 ? Math.min(asked, MOST_PAGES) : 1;
  const setPages = useCallback(
    (next: number) => {
      const params = new URLSearchParams(search);
      params.set(PAGES_PARAM, String(next));
      setSearch(params.toString());
    },
    [search, setSearch],
  );
  return [pages, setPages];
}
