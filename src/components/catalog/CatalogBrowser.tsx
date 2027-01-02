"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { Body, Mono } from "@/components/typography";
import { ProductCard, type CardDetailsCopy } from "@/components/ui";
import { AreaIcon } from "@/components/ui/AreaIcon";
import { AreaScope, type AreaScopeLink } from "@/components/ui/AreaSignet";
import type { DiscoveryAreaId } from "@/data/discovery";
import { localeTags, type Locale } from "@/i18n/config";

import { fullRows, spans } from "./arrange";
import {
  activeFilterCount,
  applyFilters,
  clearFilters,
  facetOptions,
  facetVisible,
  flagCounts,
  flagVisible,
  priceBounds,
  toggleValue,
  FLAG_FACETS,
  type CatalogFilters,
  type CatalogProduct,
  type FacetOption,
  type FlagFacet,
  type ListFacet,
  suggestNames,
  type Sort,
} from "./filters";
import { RegisterMatrix, type RegisterMatrixCopy } from "./RegisterMatrix";
import { leaveResults } from "./returnToResults";
import { useUrlFilters, useUrlPages } from "./useUrlFilters";
import styles from "./CatalogBrowser.module.css";

export type { CatalogProduct } from "./filters";

export interface CatalogCopy {
  searchLabel: string;
  searchPlaceholder: string;
  searchClear: string;
  categoryLabels: Record<string, string>;
  from: string;
  sortLabel: string;
  sortIndex: string;
  sortName: string;
  sortNameDesc: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortPresentations: string;
  filtersApplied: string;
  filterApplied: string;
  viewLabel: string;
  viewGrid: string;
  viewIndex: string;
  countLabel: string;
  empty: string;
  /** "Ningún compuesto coincide con «{q}»…" — a search with no other filter. */
  emptySearch: string;
  clearSearch: string;
  /** Before the names close to a search that found nothing. */
  closeTo: string;
  clear: string;
  matrix: RegisterMatrixCopy;
  facets: {
    hide: string;
    show: string;
    heading: string;
    area: string;
    alsoIn: string;
    category: string;
    type: string;
    format: string;
    vials: string;
    availability: string;
    price: string;
    priceMin: string;
    priceMax: string;
    selection: string;
    flagship: string;
    documented: string;
    photographed: string;
    formats: Record<string, string>;
    vialsValue: string;
    active: string;
    remove: string;
    clearAll: string;
    showResults: string;
    showResult: string;
  };
  areaLabels: Record<string, string>;
  typeLabels: Record<string, string>;
  availabilityLabels: Record<string, string>;
  card: CardDetailsCopy;
}

function useMediaQuery(query: string, onServer = false): boolean {
  const subscribeQuery = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribeQuery,
    () => window.matchMedia(query).matches,
    () => onServer,
  );
}

const isSignature = (product: CatalogProduct) => product.world !== null;

const FORMAT_ORDER = ["solid", "solution", "volume", "iu", "blend"];
const AVAILABILITY_ORDER = ["in-stock", "made-to-order", "unavailable"];

/**
 * THE CATALOGUE BROWSER — faceted search over the published catalogue, and
 * over one area when an area page scopes it.
 *
 * WHAT IT FILTERS ON IS WHAT THE REGISTRY HOLDS: search (names in both
 * languages, classification, strengths), area, classification, product type,
 * format, price range, pack size, flagship — and, the
 * moment their data exists, availability, public documentation and
 * photography. A facet that cannot discriminate in the current scope is not
 * rendered: Materials, three solvents in one format, shows no format filter.
 *
 * COUNTS ARE DISJUNCTIVE (see `filters.ts`): each option shows how many results
 * it would give with the other filters applied, and an option that would give
 * none is disabled rather than hidden, so the facet keeps its shape.
 *
 * THE PANEL CAN BE PUT AWAY. On a wide screen a toolbar button hides the
 * sidebar and gives its column to the results; the active filters stay applied
 * and stay visible as chips, and the button states how many there are. The
 * choice lasts for the visit, not the URL — it changes the view, not the result.
 *
 * LAYOUT. On a wide screen the facets are a sidebar beside the results. Below
 * 64rem they collapse behind one disclosure stating how many filters are
 * active, so products start immediately on a phone. A `<details>` element: it
 * works before hydration and needs no focus trap.
 */
export function CatalogBrowser({
  products,
  copy,
  localeTag,
  areaFacet = "area",
  areaOrder,
  cardHeadingLevel = 2,
  search = true,
  pageSize,
  moreCopy,
  variant = "default",
  areaScopes,
}: {
  products: readonly CatalogProduct[];
  copy: CatalogCopy;
  /** Full BCP-47 tag, for formatting the price range. */
  localeTag: string;
  /** On an area page the area facet reads "Also in" and omits the area itself. */
  areaFacet?: "area" | "alsoIn";
  /** Area ids in display order — on an area page, the OTHER areas. */
  areaOrder: readonly string[];
  cardHeadingLevel?: 2 | 3;
  /** False where the page provides the search field itself (the storefront masthead). */
  search?: boolean;
  /**
   * Grid paging. Every result is still in the HTML — the ones past the page are
   * `hidden` until "show more" — so the full catalogue stays indexable and
   * works before hydration; the page is simply not 20,000px tall on a phone.
   */
  pageSize?: number;
  moreCopy?: { show: string; showing: string };
  /** "store": the storefront card and grid (/productos). */
  variant?: "default" | "store";
  /**
   * Each area as a scope (areas identity pass): what the results become when
   * the reader narrows them to areas — the area's signet and name, how much
   * of it there is, and the way to its page and its research. `several` is
   * "{n} áreas", for more than one.
   */
  areaScopes?: {
    areas: Record<string, { name: string; detail: string; links: readonly AreaScopeLink[] }>;
    several: string;
  };
}) {
  const [filters, setFilters] = useUrlFilters();
  const wide = useMediaQuery("(min-width: 64rem)");
  const searchId = useId();
  const sortId = useId();
  const sheetId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  /* The store opens on its products: the areas stand above them, and the
     secondary filters wait in a panel of their own. */
  const store = variant === "store";
  const [panelHidden, setPanelHidden] = useState(store);
  const large = useMediaQuery("(min-width: 80rem)", true);
  const three = useMediaQuery("(min-width: 40rem)", true);
  /* As the stylesheet sets them: the open filters take the fifth. */
  const columns = large ? (panelHidden ? 5 : 4) : three ? 3 : 2;

  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  /* The order is the reader's; only a signature card's width may give. */
  const widths = useMemo(
    () => (store ? spans(results, isSignature, columns) : []),
    [results, store, columns],
  );
  /* A new search or filter starts again at the first page. */
  const [pages, setPages] = useUrlPages();
  const wanted = pageSize ? pageSize * pages : Infinity;
  const visible = store && pageSize ? fullRows(widths, columns, wanted) : wanted;
  const active = activeFilterCount(filters);
  /* The areas the reader has narrowed to — the results take their identity. */
  const scoped =
    areaScopes && areaFacet === "area"
      ? (filters.lists.area.filter((id) => id in areaScopes.areas) as DiscoveryAreaId[])
      : [];
  const bounds = useMemo(() => priceBounds(products), [products]);
  const money = useMemo(
    () =>
      new Intl.NumberFormat(localeTag, {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0,
      }),
    [localeTag],
  );
  /* The page's language, for the card images' alt text. */
  const cardLocale: Locale =
    (Object.keys(localeTags) as Locale[]).find((l) => localeTags[l] === localeTag) ?? "es";
  const categoryOrder = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  const listFacets: { facet: ListFacet; legend: string; order?: readonly string[] }[] = [
    { facet: "area", legend: copy.facets[areaFacet], order: areaOrder },
    { facet: "category", legend: copy.facets.category, order: categoryOrder },
    { facet: "type", legend: copy.facets.type, order: Object.keys(copy.typeLabels) },
    { facet: "format", legend: copy.facets.format, order: FORMAT_ORDER },
    { facet: "vials", legend: copy.facets.vials },
    { facet: "availability", legend: copy.facets.availability, order: AVAILABILITY_ORDER },
  ];

  const labelFor = (facet: ListFacet, value: string): string => {
    switch (facet) {
      case "area":
        return copy.areaLabels[value] ?? value;
      case "category":
        return copy.categoryLabels[value] ?? value;
      case "type":
        return copy.typeLabels[value] ?? value;
      case "format":
        return copy.facets.formats[value] ?? value;
      case "vials":
        return copy.facets.vialsValue.replace("{n}", value);
      case "availability":
        return copy.availabilityLabels[value] ?? value;
    }
  };
  const flagLabel: Record<FlagFacet, string> = {
    flagship: copy.facets.flagship,
    documented: copy.facets.documented,
    photographed: copy.facets.photographed,
  };

  const groups = listFacets
    /* In the store the areas are chosen in their own row and bar. */
    .filter((group) => !(store && group.facet === "area"))
    .map((group) => ({
      ...group,
      options: facetOptions(products, filters, group.facet, group.order),
    }))
    .filter((group) => facetVisible(group.options));
  const flags = FLAG_FACETS.map((flag) => ({
    flag,
    ...flagCounts(products, filters, flag),
  })).filter((f) => flagVisible(f));

  /* The active filters, as removable chips. */
  const chips: {
    key: string;
    label: string;
    remove: CatalogFilters;
    area?: DiscoveryAreaId;
  }[] = [
    ...(filters.query.trim()
      ? [{ key: "q", label: `“${filters.query.trim()}”`, remove: { ...filters, query: "" } }]
      : []),
    ...listFacets.flatMap(({ facet }) =>
      filters.lists[facet].map((value) => ({
        key: `${facet}:${value}`,
        label: labelFor(facet, value),
        remove: toggleValue(filters, facet, value),
        area: facet === "area" ? (value as DiscoveryAreaId) : undefined,
      })),
    ),
    ...FLAG_FACETS.filter((flag) => filters.flags[flag]).map((flag) => ({
      key: flag,
      label: flagLabel[flag],
      remove: { ...filters, flags: { ...filters.flags, [flag]: false } },
    })),
    ...(filters.priceMin !== null || filters.priceMax !== null
      ? [
          {
            key: "price",
            label: `${money.format(filters.priceMin ?? bounds?.min ?? 0)} – ${money.format(
              filters.priceMax ?? bounds?.max ?? 0,
            )}`,
            remove: { ...filters, priceMin: null, priceMax: null },
          },
        ]
      : []),
  ];

  const sorts: [Sort, string][] = [
    ["index", copy.sortIndex],
    ["name", copy.sortName],
    ["name-desc", copy.sortNameDesc],
    ["price-asc", copy.sortPriceAsc],
    ["price-desc", copy.sortPriceDesc],
    ["presentations", copy.sortPresentations],
  ];

  const showLabel =
    results.length === 1
      ? copy.facets.showResult
      : copy.facets.showResults.replace("{n}", String(results.length));
  const clearAll = () => setFilters(clearFilters(filters));
  const searchOnly = filters.query.trim().length > 0 && chips.length === 1;
  const close = useMemo(
    () => (results.length === 0 ? suggestNames(products, filters.query) : []),
    [results, products, filters.query],
  );

  /* "/" focuses the search from anywhere on the page, unless the reader is typing. */
  useEffect(() => {
    if (!search) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [search]);

  return (
    <div className={styles.browser} data-variant={variant}>
      {/*
       * THE SEARCH FIELD — quiet, and precise. One hairline field with the
       * result count at its edge, a clear control once there is a query, and
       * "/" to reach it from anywhere on the page.
       */}
      {search ? (
        <search className={styles.search}>
          <label htmlFor={searchId} className={styles.controlLabel}>
            <Mono size="2xs">{copy.searchLabel}</Mono>
          </label>
          <div className={styles.searchField}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </svg>
            <input
              ref={searchRef}
              id={searchId}
              type="search"
              value={filters.query}
              onChange={(event) => setFilters({ ...filters, query: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Escape" && filters.query) {
                  event.preventDefault();
                  setFilters({ ...filters, query: "" });
                }
              }}
              placeholder={copy.searchPlaceholder}
              className={styles.searchInput}
              autoComplete="off"
              spellCheck={false}
              aria-keyshortcuts="/"
            />
            {filters.query ? (
              <button
                type="button"
                className={styles.searchClear}
                aria-label={copy.searchClear}
                onClick={() => {
                  setFilters({ ...filters, query: "" });
                  searchRef.current?.focus();
                }}
              >
                ×
              </button>
            ) : (
              <kbd className={styles.searchKey} aria-hidden="true">
                /
              </kbd>
            )}
            {/* The toolbar count below is the announced one; this is its echo, for the eye. */}
            <span className={styles.searchCount} aria-hidden="true">
              {String(results.length).padStart(2, "0")} / {String(products.length).padStart(2, "0")}
            </span>
          </div>
        </search>
      ) : null}

      <div className={styles.layout} data-panel={panelHidden ? "hidden" : undefined}>
        <details id={sheetId} className={styles.sheet} open={wide || undefined}>
          <summary>
            <span>{copy.facets.heading}</span>
            {active > 0 ? (
              <span>
                {active} {active === 1 ? copy.filterApplied : copy.filtersApplied}
              </span>
            ) : null}
          </summary>

          <div className={styles.panel}>
            {groups.map((group) => (
              <FacetGroup
                key={group.facet}
                areas={group.facet === "area"}
                legend={group.legend}
                options={group.options}
                selected={filters.lists[group.facet]}
                label={(value) => labelFor(group.facet, value)}
                onToggle={(value) => setFilters(toggleValue(filters, group.facet, value))}
              />
            ))}

            {bounds ? (
              <PriceRange
                legend={copy.facets.price}
                minLabel={copy.facets.priceMin}
                maxLabel={copy.facets.priceMax}
                bounds={bounds}
                min={filters.priceMin}
                max={filters.priceMax}
                format={(n) => money.format(n)}
                onChange={(priceMin, priceMax) => setFilters({ ...filters, priceMin, priceMax })}
              />
            ) : null}

            {flags.length > 0 ? (
              <fieldset className={styles.group}>
                <legend className={styles.legend}>
                  <Mono size="2xs">{copy.facets.selection}</Mono>
                </legend>
                <ul className={styles.optionList}>
                  {flags.map(({ flag, count }) => (
                    <li key={flag}>
                      <label className={styles.option} data-empty={count === 0 || undefined}>
                        <input
                          type="checkbox"
                          className={styles.checkbox}
                          checked={filters.flags[flag]}
                          disabled={count === 0 && !filters.flags[flag]}
                          onChange={() =>
                            setFilters({
                              ...filters,
                              flags: { ...filters.flags, [flag]: !filters.flags[flag] },
                            })
                          }
                        />
                        <span className={styles.optionLabel}>{flagLabel[flag]}</span>
                        <span className={styles.optionCount}>{String(count).padStart(2, "0")}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            ) : null}

            {active > 0 ? (
              <button type="button" className={styles.reset} onClick={clearAll}>
                {copy.facets.clearAll}
              </button>
            ) : null}

            {/* On a phone the panel ends in a way back to the results it narrowed. */}
            <a href="#catalog-results" className={styles.showResults}>
              {showLabel}
            </a>
          </div>
        </details>

        <div
          className={styles.results}
          id="catalog-results"
          data-area={scoped.length === 1 ? scoped[0] : undefined}
        >
          {areaScopes && scoped.length > 0 ? (
            <AreaScope
              key={scoped.join()}
              className={styles.scope}
              areas={scoped}
              name={
                scoped.length === 1
                  ? areaScopes.areas[scoped[0]].name
                  : scoped.map((id) => copy.areaLabels[id] ?? id).join(" · ")
              }
              detail={
                scoped.length === 1
                  ? areaScopes.areas[scoped[0]].detail
                  : areaScopes.several.replace("{n}", String(scoped.length))
              }
              links={scoped.length === 1 ? areaScopes.areas[scoped[0]].links : []}
            />
          ) : null}
          <div className={styles.toolbar}>
            {/* Announced, so a filter change is perceivable without sight. */}
            <Mono size="2xs" className={styles.count} aria-live="polite">
              {copy.countLabel}{" "}
              {/* Paged: what is on screen of what matched. Otherwise: matched of all. */}
              {String(
                pageSize && filters.view === "grid"
                  ? Math.min(visible, results.length)
                  : results.length,
              ).padStart(2, "0")}{" "}
              /{" "}
              {String(
                pageSize && filters.view === "grid" ? results.length : products.length,
              ).padStart(2, "0")}
            </Mono>

            <div className={styles.toolbarControls}>
              {/* Wide screens only — below 64rem the panel is already a disclosure. */}
              <button
                type="button"
                className={`${styles.chip} ${styles.panelToggle}`}
                aria-controls={sheetId}
                aria-expanded={!panelHidden}
                onClick={() => setPanelHidden((hidden) => !hidden)}
              >
                {panelHidden ? copy.facets.show : copy.facets.hide}
                {panelHidden && active > 0 ? ` (${active})` : null}
              </button>

              <div className={styles.select}>
                <label htmlFor={sortId} className={styles.controlLabel}>
                  <Mono size="2xs">{copy.sortLabel}</Mono>
                </label>
                <select
                  id={sortId}
                  value={filters.sort}
                  onChange={(event) => setFilters({ ...filters, sort: event.target.value as Sort })}
                  className={styles.selectInput}
                >
                  {sorts.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset className={styles.group}>
                <legend className={styles.controlLabel}>
                  <Mono size="2xs">{copy.viewLabel}</Mono>
                </legend>
                <div className={styles.options}>
                  {(
                    [
                      ["grid", copy.viewGrid],
                      ["index", copy.viewIndex],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={styles.chip}
                      aria-pressed={filters.view === value}
                      onClick={() => setFilters({ ...filters, view: value })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>

          {chips.length > 0 ? (
            <div className={styles.active}>
              <Mono size="2xs" className={styles.controlLabel}>
                {copy.facets.active}
              </Mono>
              <ul className={styles.chipList}>
                {chips.map((chip) => (
                  <li key={chip.key}>
                    <button
                      type="button"
                      className={styles.activeChip}
                      data-area={chip.area}
                      data-symbol-host={chip.area ? "" : undefined}
                      onClick={() => setFilters(chip.remove)}
                      aria-label={`${copy.facets.remove}: ${chip.label}`}
                    >
                      {chip.area ? <AreaIcon id={chip.area} className={styles.chipIcon} /> : null}
                      {chip.label}
                      <span aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
                <li>
                  <button type="button" className={styles.clearLink} onClick={clearAll}>
                    {copy.facets.clearAll}
                  </button>
                </li>
              </ul>
            </div>
          ) : null}

          {results.length === 0 ? (
            <div className={styles.empty}>
              {/* A search on its own names what was searched; filters, the rule. */}
              {searchOnly ? (
                <Body tone="muted">{copy.emptySearch.replace("{q}", filters.query.trim())}</Body>
              ) : (
                <Body tone="muted">{copy.empty}</Body>
              )}
              {/* Names close to it, to try: never put in place of what was typed. */}
              {close.length > 0 ? (
                <p className={styles.suggest}>
                  {copy.closeTo}{" "}
                  {close.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={styles.suggestion}
                      onClick={() => setFilters({ ...clearFilters(filters), query: name })}
                    >
                      {name}
                    </button>
                  ))}
                </p>
              ) : null}
              <button type="button" className={styles.reset} onClick={clearAll}>
                {searchOnly ? copy.clearSearch : copy.clear}
              </button>
            </div>
          ) : filters.view === "grid" ? (
            <>
              {/* Opening a card is remembered, so its page can come back here. */}
              <div className={styles.grid} onClickCapture={leaveResults}>
                {results.map((product, i) => (
                  <div
                    key={product.id}
                    className={styles.cell}
                    hidden={i >= visible || undefined}
                    /* In the store, a signature product is a double-width
                       moment in its own world: the grid's rhythm breaks where
                       the catalogue's three flagships stand. */
                    data-feature={widths[i] === 2 ? "" : undefined}
                  >
                    <ProductCard
                      format={variant === "store" && product.world ? "flagship" : "standard"}
                      narrow={widths[i] === 1}
                      slug={product.slug}
                      locale={cardLocale}
                      world={product.world}
                      worldLabel={product.worldLabel}
                      areaId={product.areaId as never}
                      areaLabel={product.areaId ? copy.areaLabels[product.areaId] : undefined}
                      eyebrow={product.categoryLabel}
                      name={product.name}
                      subtitle={product.subtitle}
                      studiedFor={product.studiedFor}
                      simpleEffects={product.simpleEffects}
                      href={product.href}
                      price={product.price}
                      priceFrom={copy.from}
                      presentationRange={product.range}
                      presentations={product.presentations}
                      index={product.index}
                      ctaLabel={product.ctaLabel}
                      headingLevel={cardHeadingLevel}
                      details={product.details}
                      detailsCopy={copy.card}
                      faces={store ? product.faces : undefined}
                      query={filters.query}
                      variant={variant}
                      /* The vial transition: the grid lists each product
                         once, so its cards can be transition origins. */
                      transition
                    />
                  </div>
                ))}
              </div>
              {pageSize && moreCopy && results.length > visible ? (
                <div className={styles.more}>
                  <Mono size="2xs" className={styles.moreCount}>
                    {moreCopy.showing
                      .replace("{shown}", String(visible))
                      .replace("{total}", String(results.length))}
                  </Mono>
                  <button
                    type="button"
                    className={styles.moreButton}
                    onClick={() => setPages(pages + 1)}
                  >
                    {moreCopy.show.replace(
                      "{n}",
                      String(
                        (store
                          ? fullRows(widths, columns, pageSize * (pages + 1))
                          : Math.min(visible + pageSize, results.length)) - visible,
                      ),
                    )}
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <RegisterMatrix products={results} copy={copy.matrix} localeTag={localeTag} />
          )}
        </div>
      </div>
    </div>
  );
}

function FacetGroup({
  legend,
  options,
  selected,
  label,
  onToggle,
  areas = false,
}: {
  /** The area facet: each option is its area — its symbol, its colour. */
  areas?: boolean;
  legend: string;
  options: readonly FacetOption[];
  selected: readonly string[];
  label: (value: string) => string;
  onToggle: (value: string) => void;
}) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>
        <Mono size="2xs">{legend}</Mono>
      </legend>
      <ul className={styles.optionList}>
        {options.map((option) => {
          const checked = selected.includes(option.value);
          return (
            <li key={option.value} data-area={areas ? option.value : undefined}>
              <label
                className={styles.option}
                data-empty={option.count === 0 || undefined}
                data-checked={checked || undefined}
                data-symbol-host={areas ? "" : undefined}
              >
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={checked}
                  disabled={option.count === 0 && !checked}
                  onChange={() => onToggle(option.value)}
                />
                <span className={styles.optionLabel}>
                  {areas ? (
                    <AreaIcon id={option.value as DiscoveryAreaId} className={styles.optionIcon} />
                  ) : null}
                  {label(option.value)}
                </span>
                <span className={styles.optionCount}>{String(option.count).padStart(2, "0")}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

/**
 * PRICE — two native range inputs over the scope's real price span.
 *
 * Native sliders, so keyboard steps, screen-reader values and touch work
 * without a library. A handle dragged back to the edge of the span is stored
 * as "no bound", so it removes the filter instead of leaving one that excludes
 * nothing.
 */
function PriceRange({
  legend,
  minLabel,
  maxLabel,
  bounds,
  min,
  max,
  format,
  onChange,
}: {
  legend: string;
  minLabel: string;
  maxLabel: string;
  bounds: { min: number; max: number };
  min: number | null;
  max: number | null;
  format: (n: number) => string;
  onChange: (min: number | null, max: number | null) => void;
}) {
  const minId = useId();
  const maxId = useId();
  const low = Math.max(bounds.min, Math.min(min ?? bounds.min, bounds.max));
  const high = Math.min(bounds.max, Math.max(max ?? bounds.max, bounds.min));
  const step = bounds.max - bounds.min > 5000 ? 100 : 50;
  const normalise = (value: number, edge: number) => (value === edge ? null : value);

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>
        <Mono size="2xs">{legend}</Mono>
      </legend>
      <p className={styles.priceValues} aria-hidden="true">
        {format(low)} – {format(high)}
      </p>
      <div className={styles.range}>
        <label htmlFor={minId} className={styles.rangeLabel}>
          <Mono size="2xs">{minLabel}</Mono>
        </label>
        <input
          id={minId}
          type="range"
          className={styles.rangeInput}
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={low}
          aria-valuetext={format(low)}
          onChange={(event) => {
            const value = Math.min(Number(event.target.value), high);
            onChange(normalise(value, bounds.min), normalise(high, bounds.max));
          }}
        />
      </div>
      <div className={styles.range}>
        <label htmlFor={maxId} className={styles.rangeLabel}>
          <Mono size="2xs">{maxLabel}</Mono>
        </label>
        <input
          id={maxId}
          type="range"
          className={styles.rangeInput}
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={high}
          aria-valuetext={format(high)}
          onChange={(event) => {
            const value = Math.max(Number(event.target.value), low);
            onChange(normalise(low, bounds.min), normalise(value, bounds.max));
          }}
        />
      </div>
    </fieldset>
  );
}
