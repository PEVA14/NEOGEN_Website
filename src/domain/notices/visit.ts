/**
 * WHAT THIS VISIT HAS ALREADY SEEN. It lives in `sessionStorage`, so it ends
 * with the tab; nothing says who the visitor is, and nothing is sent. Closing
 * one notice ends them all until the next visit.
 *
 * A browser that refuses storage keeps the answer for as long as the page is
 * open.
 */
const KEY = "neogen.notices.v1";

export interface Visit {
  closed: boolean;
  seen: string[];
}

let here: Visit = { closed: false, seen: [] };

export function visit(): Visit {
  try {
    const raw: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null");
    if (raw && typeof raw === "object") {
      const { closed, seen } = raw as Partial<Visit>;
      here = {
        closed: closed === true || here.closed,
        seen: Array.isArray(seen) ? seen.filter((s) => typeof s === "string") : here.seen,
      };
    }
  } catch {
    /* Blocked or unreadable: what this page remembers. */
  }
  return here;
}

function keep(next: Visit): void {
  here = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* As above. */
  }
}

export function rememberSeen(id: string): void {
  const v = visit();
  if (!v.seen.includes(id)) keep({ ...v, seen: [...v.seen, id] });
}

export function endVisitNotices(): void {
  keep({ ...visit(), closed: true });
}
