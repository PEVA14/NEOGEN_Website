/**
 * WHAT THIS BROWSER HAS ALREADY CLOSED.
 *
 * A short list of keys (`publicView`), not only the last one: an announcement
 * published again after another keeps its key, and whoever closed it does not
 * see it twice. Nothing here says who the visitor is, and nothing is sent.
 */
const KEY = "neogen.announcements.v1";
/** More than anybody will meet; the oldest leave first. */
const KEPT = 40;

function read(): string[] {
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((k) => typeof k === "string") : [];
  } catch {
    return [];
  }
}

/**
 * False if it was closed here, and false in a browser that cannot keep the
 * answer: there it would come back on every page, which is worse than never.
 */
export function mayShow(key: string): boolean {
  try {
    const list = read();
    window.localStorage.setItem(KEY, JSON.stringify(list));
    return !list.includes(key);
  } catch {
    return false;
  }
}

export function rememberClosed(key: string): void {
  try {
    const list = read().filter((k) => k !== key);
    window.localStorage.setItem(KEY, JSON.stringify([...list, key].slice(-KEPT)));
  } catch {
    /* Storage that filled up since it was asked: it closes all the same. */
  }
}
