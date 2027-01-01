import type { Announcement, AnnouncementStore, StoredImage } from "../types";

/** IN-MEMORY ANNOUNCEMENTS — development and tests only, like the order store. */
interface Store {
  items: Map<string, Announcement>;
  images: Map<string, StoredImage>;
}

const KEY = "__neogen_announcement_store__";

function store(): Store {
  const g = globalThis as typeof globalThis & { [KEY]?: Store };
  g[KEY] ??= { items: new Map(), images: new Map() };
  return g[KEY];
}

export const memoryAnnouncementStore: AnnouncementStore = {
  async list() {
    return [...store().items.values()]
      .map((a) => structuredClone(a))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
  },
  async get(id) {
    const a = store().items.get(id);
    return a ? structuredClone(a) : null;
  },
  async create(a) {
    if (store().items.has(a.id)) return false;
    store().items.set(a.id, structuredClone({ ...a, version: 1 }));
    return true;
  },
  async update(a) {
    if (store().items.get(a.id)?.version !== a.version) return false;
    store().items.set(a.id, structuredClone({ ...a, version: a.version + 1 }));
    return true;
  },
  async remove(id) {
    store().items.delete(id);
  },
  async saveImage(image) {
    store().images.set(image.id, image);
  },
  async image(id) {
    const i = store().images.get(id);
    return i ? { id: i.id, width: i.width, height: i.height, tone: i.tone } : null;
  },
  async imageFile(id, width) {
    return (
      store()
        .images.get(id)
        ?.files.find((f) => f.width === width)?.webp ?? null
    );
  },
  async sweepImages(before) {
    const s = store();
    const used = new Set([...s.items.values()].map((a) => a.content.image?.id));
    const unused = [...s.images.values()].filter((i) => !used.has(i.id) && i.createdAt < before);
    for (const i of unused) s.images.delete(i.id);
    return unused.length;
  },
};
