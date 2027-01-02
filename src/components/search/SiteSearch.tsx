"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import { track } from "@/analytics/client";
import { PRESENTATION_PARAM, intendPresentation } from "@/components/commerce/presentationIntent";
import { BOX } from "@/content/media/catalogueStills";
import { holdPage } from "@/lib/holdPage";
import { foldIndex } from "@/lib/search";
import { pushUrlSearch } from "@/lib/useUrlSearch";

import {
  answer,
  MIN_QUERY,
  stockOf,
  type ProductHit,
  type SearchIndex,
  type TopicKind,
} from "./answer";
import styles from "./SiteSearch.module.css";

export interface SiteSearchCopy {
  trigger: string;
  title: string;
  label: string;
  placeholder: string;
  hint: string;
  clear: string;
  close: string;
  loading: string;
  failed: string;
  retry: string;
  products: string;
  topics: string;
  productOne: string;
  productMany: string;
  topicOne: string;
  topicMany: string;
  and: string;
  none: string;
  noProducts: string;
  closeTo: string;
  edit: string;
  catalog: string;
  all: string;
  more: string;
  from: string;
  mixed: string;
  kinds: Record<TopicKind, string>;
}

/** How long after the last key a query is answered. */
const SETTLE_MS = 200;
/** An index older than this is asked for again: stock moves. */
const FRESH_MS = 10 * 60_000;
const GIVE_UP_MS = 12_000;
const PRODUCTS_SHOWN = 6;
const TOPICS_SHOWN = 5;

/**
 * THE SITE'S SEARCH — one, from every page (BUS-01).
 *
 * In the header: a field on a wide screen, a magnifier on a phone. Either opens
 * this dialog with the cursor already in its field. It stands OVER the page and
 * changes nothing in it, so closing it gives back the page's own query, filters
 * and position exactly as they were. Without script the control is a link to
 * the catalogue, which searches from its address.
 *
 * Products come first and are told apart from what there is to read. Answers
 * are worked out in the browser (`answer.ts`), 200 ms after the last key.
 */
export function SiteSearch({
  source,
  catalog,
  resultsId,
  copy,
  availability,
}: {
  /** `/api/buscar/<locale>`. */
  source: string;
  /** The catalogue's address, which takes `?q=`. */
  catalog: string;
  /** The catalogue's results, for when the visitor is already there. */
  resultsId: string;
  copy: SiteSearchCopy;
  availability: Record<"in-stock" | "made-to-order" | "unavailable", string>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState("");
  const [allTopics, setAllTopics] = useState(false);
  const [shown, setShown] = useState(false);
  const loadedAt = useRef(0);
  const loading = useRef(false);
  const timer = useRef(0);
  /** Where the page was: a phone's keyboard may move it under the dialog. */
  const place = useRef(0);

  const load = useCallback(() => {
    if (loading.current || Date.now() - loadedAt.current < FRESH_MS) return;
    loading.current = true;
    setFailed(false);
    const stop = new AbortController();
    const giveUp = window.setTimeout(() => stop.abort(), GIVE_UP_MS);
    fetch(source, { signal: stop.signal })
      .then((r) =>
        r.ok ? (r.json() as Promise<SearchIndex>) : Promise.reject(new Error("status")),
      )
      .then((next) => {
        loadedAt.current = Date.now();
        setIndex(next);
      })
      .catch(() => setFailed(true))
      .finally(() => {
        window.clearTimeout(giveUp);
        loading.current = false;
      });
  }, [source]);

  const open = useCallback(() => {
    const box = dialog.current;
    if (!box || box.open) return;
    place.current = window.scrollY;
    box.showModal();
    setShown(true);
    /* In the same turn as the tap, or a phone will not raise its keyboard. */
    field.current?.focus();
    field.current?.select();
    load();
  }, [load]);

  const close = () => dialog.current?.close();

  /* "/" opens it, except where the page has a search field of its own. */
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        document.querySelector("dialog[open], input[aria-keyshortcuts='/']") ||
        (target instanceof Element &&
          target.closest("input, textarea, select, [contenteditable='true']"))
      ) {
        return;
      }
      event.preventDefault();
      open();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => (shown ? holdPage() : undefined), [shown]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** `now`: a cleared field or a picked correction does not wait. */
  const ask = (next: string, now = false) => {
    setQuery(next);
    setAllTopics(false);
    window.clearTimeout(timer.current);
    if (now) setAsked(next);
    else timer.current = window.setTimeout(() => setAsked(next), SETTLE_MS);
  };

  const found = useMemo(() => (index ? answer(index, asked) : null), [index, asked]);
  const asking = query.trim().length >= MIN_QUERY;
  const settled = found !== null && asked.trim().length >= MIN_QUERY && asking;
  const nothing = settled && found.products.length + found.topics.length === 0;

  const report = (chose: "product" | "topic" | "catalog" | null) => {
    if (!settled) return;
    track({
      name: "site_searched",
      products: found.products.length,
      topics: found.topics.length,
      chose,
    });
  };
  const chose = useRef(false);
  const leave = (to: "product" | "topic" | "catalog") => {
    chose.current = true;
    report(to);
    close();
  };

  /** Every product the query matches, in the catalogue itself. */
  const toCatalog = (event?: MouseEvent) => {
    const search = asking ? `?q=${encodeURIComponent(query.trim())}` : "";
    if (pathname !== catalog) {
      leave("catalog");
      if (!event) router.push(`${catalog}${search}`);
      return;
    }
    event?.preventDefault();
    leave("catalog");
    pushUrlSearch(search);
    document.getElementById(resultsId)?.scrollIntoView({ block: "start" });
  };

  /* The arrows walk the results; Tab does too. Escape closes at once: a browser
     would spend the first one on emptying the field. */
  const walk = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const hits = [...(dialog.current?.querySelectorAll<HTMLElement>("a[data-hit]") ?? [])];
    if (hits.length === 0) return;
    const at = hits.indexOf(document.activeElement as HTMLElement);
    if (at < 0 && document.activeElement !== field.current) return;
    event.preventDefault();
    const next = at + (event.key === "ArrowDown" ? 1 : -1);
    if (next < 0) field.current?.focus();
    else hits[Math.min(next, hits.length - 1)]?.focus();
  };

  const count = (n: number, one: string, many: string) =>
    n === 1 ? one : many.replace("{n}", String(n));
  const status = !asking
    ? ""
    : failed && !index
      ? copy.failed
      : !settled
        ? copy.loading
        : nothing
          ? copy.none.replace("{q}", found.query)
          : [
              found.products.length
                ? count(found.products.length, copy.productOne, copy.productMany)
                : null,
              found.topics.length
                ? count(found.topics.length, copy.topicOne, copy.topicMany)
                : null,
            ]
              .filter(Boolean)
              .join(copy.and);

  const catalogHref =
    asking && !nothing ? `${catalog}?q=${encodeURIComponent(query.trim())}` : catalog;

  return (
    <>
      <Link
        href={catalog}
        prefetch={false}
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-label={copy.trigger}
        aria-keyshortcuts="/"
        data-outside-checkout=""
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          open();
        }}
      >
        <Glass className={styles.glass} />
        <span className={styles.triggerText} aria-hidden="true">
          {copy.trigger}
        </span>
      </Link>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={titleId}
        onKeyDown={walk}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={() => {
          setShown(false);
          if (!chose.current) {
            report(null);
            if (Math.abs(window.scrollY - place.current) > 1)
              window.scrollTo({ top: place.current, behavior: "instant" });
          }
          chose.current = false;
        }}
      >
        <div className={styles.sheet}>
          <h2 id={titleId} className={styles.srOnly}>
            {copy.title}
          </h2>
          <form
            className={styles.bar}
            role="search"
            action={catalog}
            method="get"
            onSubmit={(event) => {
              event.preventDefault();
              if (asking) toCatalog();
            }}
          >
            <Glass className={styles.glass} />
            <input
              ref={field}
              type="search"
              name="q"
              className={styles.field}
              value={query}
              maxLength={80}
              placeholder={copy.placeholder}
              aria-label={copy.label}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              onChange={(event) => ask(event.target.value)}
            />
            {query ? (
              <button
                type="button"
                className={styles.clear}
                onClick={() => {
                  ask("", true);
                  field.current?.focus();
                }}
              >
                {copy.clear}
              </button>
            ) : null}
            <button type="button" className={styles.close} onClick={close} aria-label={copy.close}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            </button>
          </form>

          <div className={styles.body}>
            <p className={styles.status} role="status" data-nothing={nothing || undefined}>
              {status}
            </p>

            {!asking ? <p className={styles.hint}>{copy.hint}</p> : null}

            {failed && !index ? (
              <button type="button" className={styles.button} onClick={load}>
                {copy.retry}
              </button>
            ) : null}

            {settled && found.close.length > 0 ? (
              <p className={styles.closeTo}>
                <span>{nothing ? copy.closeTo : `${copy.noProducts} ${copy.closeTo}`}</span>{" "}
                {found.close.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={styles.button}
                    onClick={() => {
                      ask(name, true);
                      field.current?.focus();
                    }}
                  >
                    {name}
                  </button>
                ))}
              </p>
            ) : null}

            {nothing ? (
              <div className={styles.ways}>
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => {
                    field.current?.focus();
                    field.current?.setSelectionRange(query.length, query.length);
                  }}
                >
                  {copy.edit}
                </button>
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => {
                    ask("", true);
                    field.current?.focus();
                  }}
                >
                  {copy.clear}
                </button>
                <Link
                  href={catalog}
                  prefetch={false}
                  className={styles.button}
                  onClick={() => leave("catalog")}
                >
                  {copy.catalog}
                </Link>
              </div>
            ) : null}

            {settled && found.products.length > 0 ? (
              <section aria-labelledby={`${titleId}-products`}>
                <h3 id={`${titleId}-products`} className={styles.heading}>
                  {copy.products}
                </h3>
                <ul className={styles.hits}>
                  {found.products.slice(0, PRODUCTS_SHOWN).map((hit) => (
                    <li key={hit.product.slug}>
                      <ProductRow
                        hit={hit}
                        query={found.query}
                        copy={copy}
                        availability={availability}
                        onChoose={() => leave("product")}
                      />
                    </li>
                  ))}
                </ul>
                {found.products.length > PRODUCTS_SHOWN ? (
                  <Link
                    href={catalogHref}
                    prefetch={false}
                    className={styles.all}
                    data-hit=""
                    onClick={toCatalog}
                  >
                    {copy.all.replace("{n}", String(found.products.length))}
                  </Link>
                ) : null}
              </section>
            ) : null}

            {settled && found.topics.length > 0 ? (
              <section aria-labelledby={`${titleId}-topics`}>
                <h3 id={`${titleId}-topics`} className={styles.heading}>
                  {copy.topics}
                </h3>
                <ul className={styles.hits} data-topics="">
                  {found.topics.slice(0, allTopics ? undefined : TOPICS_SHOWN).map((topic) => (
                    <li key={topic.href}>
                      <Link
                        href={topic.href}
                        prefetch={false}
                        className={styles.topic}
                        data-hit=""
                        onClick={() => leave("topic")}
                      >
                        <span className={styles.name}>
                          <Marked text={topic.name} query={found.query} />
                        </span>
                        <span className={styles.kind}>{copy.kinds[topic.kind]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {!allTopics && found.topics.length > TOPICS_SHOWN ? (
                  <button type="button" className={styles.all} onClick={() => setAllTopics(true)}>
                    {copy.more.replace("{n}", String(found.topics.length - TOPICS_SHOWN))}
                  </button>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}

/** One product: its vial, its official name, what it comes in, its stock and its price. */
function ProductRow({
  hit: { product, named },
  query,
  copy,
  availability,
  onChoose,
}: {
  hit: ProductHit;
  query: string;
  copy: SiteSearchCopy;
  availability: Record<string, string>;
  onChoose: () => void;
}) {
  const shown = named ? [named] : product.presentations;
  const stock = stockOf(shown);
  const cheapest = shown.reduce<(typeof shown)[number] | null>(
    (low, p) => (p.amount !== null && (low?.amount ?? Infinity) > p.amount ? p : low),
    null,
  );
  /* The presentation the query named is the one the page opens on. */
  const first = product.presentations[0];
  const href =
    named && named.id !== first?.id
      ? `${product.href}?${PRESENTATION_PARAM}=${named.id}`
      : product.href;
  return (
    <Link
      href={href}
      prefetch={false}
      className={styles.product}
      data-hit=""
      onClick={() => {
        intendPresentation(named?.id);
        onChoose();
      }}
    >
      <span className={styles.picture} aria-hidden="true">
        {product.image ? (
          <Image src={product.image} alt="" width={BOX.width} height={BOX.height} sizes="2.5rem" />
        ) : null}
      </span>
      <span className={styles.what}>
        <span className={styles.name}>
          <Marked text={product.name} query={query} />
        </span>
        <span className={styles.facts}>{shown.map((p) => p.label).join(" · ")}</span>
      </span>
      <span className={styles.terms}>
        {cheapest?.price ? (
          <span className={styles.price}>
            {shown.length > 1 ? copy.from.replace("{price}", cheapest.price) : cheapest.price}
          </span>
        ) : null}
        {stock ? (
          <span className={styles.facts}>
            {stock === "mixed" ? copy.mixed : availability[stock]}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/** The letters that answered, where they run together in the name. */
function Marked({ text, query }: { text: string; query: string }) {
  const at = foldIndex(text, query);
  if (!at) return text;
  return (
    <>
      {text.slice(0, at[0])}
      <mark className={styles.mark}>{text.slice(at[0], at[1])}</mark>
      {text.slice(at[1])}
    </>
  );
}

function Glass({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>
  );
}
