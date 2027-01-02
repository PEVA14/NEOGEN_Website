"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { fold, stem } from "@/lib/search";

import { OpenWord } from "../record/OpenWord";
import styles from "./home.module.css";
import { QUESTION_KINDS, type Question, type QuestionKind } from "./questions";

export interface QuestionSearchCopy {
  title: string;
  label: string;
  placeholder: string;
  kinds: string;
  all: string;
  kind: Record<QuestionKind, string>;
  more: Record<QuestionKind, string>;
  count: string;
  one: string;
  none: string;
  elsewhere: string;
  showMore: string;
  loading: string;
  failed: string;
  close: string;
}

type Found = Question & { find: string; name: string };
const FIRST = 18;

const OpenSearch = createContext<(() => void) | null>(null);

/** Opens the questions. Without script it is a link to the compounds index, which has its own search. */
export function SearchButton({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const open = useContext(OpenSearch);
  return (
    <Link
      href={href}
      prefetch={false}
      className={className}
      aria-haspopup="dialog"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !open) return;
        event.preventDefault();
        open();
      }}
    >
      {children}
    </Link>
  );
}

/**
 * EVERY QUESTION RESEARCH ANSWERS, found as the reader types, each answered
 * where it stands. The questions are fetched the first time it opens
 * (`/api/preguntas/<locale>`). A word no question has goes on to the compounds
 * index, which also knows aliases and strengths.
 */
export function QuestionSearch({
  copy,
  source,
  compounds,
  children,
}: {
  copy: QuestionSearchCopy;
  source: string;
  /** The compounds index, which takes `?q=`. */
  compounds: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [list, setList] = useState<readonly Found[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<QuestionKind | "all">("all");
  const [opened, setOpened] = useState<string | null>(null);
  const [limit, setLimit] = useState(FIRST);

  const open = useCallback(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    field.current?.focus();
    if (list) return;
    setFailed(false);
    fetch(source)
      .then((r) => (r.ok ? (r.json() as Promise<Question[]>) : Promise.reject(new Error("status"))))
      .then((questions) =>
        setList(
          questions.map((q) => {
            const words = `${q.question} ${q.answer.map((a) => a.text).join("")} ${q.also}`;
            /* "TB-500" and "TB 500" are also found as "tb500". */
            const joined = fold(words)
              .replace(/-/g, "")
              .replace(/(\p{L})\s+(?=\d)/gu, "$1");
            return {
              ...q,
              find: `${fold(words)} ${stem(words)} ${joined}`,
              name: stem(q.question),
            };
          }),
        ),
      )
      .catch(() => setFailed(true));
  }, [list, source]);

  const asked = useDeferredValue(query.trim());
  const found = useMemo(() => {
    const words = stem(asked).split(/\s+/).filter(Boolean);
    const hits = (list ?? []).filter(
      (q) => (kind === "all" || q.kind === kind) && words.every((w) => q.find.includes(w)),
    );
    if (words.length === 0) return hits;
    const named = (q: Found) => Number(words.every((w) => q.name.includes(w)));
    return hits.sort((a, b) => named(b) - named(a));
  }, [asked, kind, list]);

  return (
    <OpenSearch value={open}>
      {children}
      <dialog ref={dialog} className={styles.search} aria-labelledby="search-title">
        <div className={styles.searchClose}>
          <button
            type="button"
            className={styles.close}
            onClick={() => dialog.current?.close()}
            aria-label={copy.close}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div className={styles.searchGrid}>
          <div className={styles.searchSide}>
            <h2 id="search-title">{copy.title}</h2>
            <form
              action={compounds}
              method="get"
              role="search"
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                ref={field}
                type="search"
                name="q"
                className={styles.field}
                value={query}
                placeholder={copy.placeholder}
                aria-label={copy.label}
                autoComplete="off"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setLimit(FIRST);
                }}
              />
            </form>
            <div className={styles.kinds} role="group" aria-label={copy.kinds}>
              {(["all", ...QUESTION_KINDS] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={kind === k}
                  onClick={() => {
                    setKind(k);
                    setLimit(FIRST);
                  }}
                >
                  {k === "all" ? copy.all : copy.kind[k]}
                </button>
              ))}
            </div>
            <p className={styles.found} role="status">
              {failed
                ? copy.failed
                : !list
                  ? copy.loading
                  : found.length === 1
                    ? copy.one
                    : copy.count.replace("{n}", String(found.length))}
            </p>
          </div>

          <div>
            {list && found.length === 0 ? (
              <p className={styles.nothing}>{copy.none.replace("{q}", asked)}</p>
            ) : null}
            <ul className={styles.questions}>
              {found.slice(0, limit).map((q) => {
                const isOpen = opened === q.id;
                return (
                  <li key={q.id}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`answer-${q.id}`}
                        onClick={() => setOpened(isOpen ? null : q.id)}
                      >
                        {q.question}
                        <i aria-hidden="true">+</i>
                      </button>
                    </h3>
                    <div id={`answer-${q.id}`} className={styles.answer} hidden={!isOpen}>
                      <p>
                        {q.answer.map((a, i) =>
                          a.definition && a.href ? (
                            <OpenWord
                              key={i}
                              href={a.href}
                              text={a.text}
                              definition={a.definition}
                            />
                          ) : (
                            a.text
                          ),
                        )}
                      </p>
                      <Link href={q.href} className={styles.more}>
                        {copy.more[q.kind]} <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
            {found.length > limit ? (
              <button
                type="button"
                className={styles.showMore}
                onClick={() => setLimit(limit + 30)}
              >
                {copy.showMore}
              </button>
            ) : null}
            {failed || (list && asked) ? (
              <p className={styles.elsewhere}>
                <Link
                  href={asked ? `${compounds}?q=${encodeURIComponent(asked)}` : compounds}
                  prefetch={false}
                  className={styles.more}
                >
                  {copy.elsewhere.replace("{q}", asked)} <span aria-hidden="true">→</span>
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      </dialog>
    </OpenSearch>
  );
}
