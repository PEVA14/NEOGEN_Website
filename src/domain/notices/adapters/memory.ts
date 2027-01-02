import type { NoticeStore, SavedNotices } from "../types";

/** IN-MEMORY NOTICE SETTINGS — development and tests only, like the order store. */
const KEY = "__neogen_notice_store__";
type Globals = typeof globalThis & { [KEY]?: SavedNotices | null };

export const memoryNoticeStore: NoticeStore = {
  async read() {
    return structuredClone((globalThis as Globals)[KEY] ?? null);
  },
  async write(next, version) {
    const g = globalThis as Globals;
    if ((g[KEY]?.version ?? 0) !== version) return false;
    g[KEY] = structuredClone({ ...next, version: version + 1 });
    return true;
  },
};
