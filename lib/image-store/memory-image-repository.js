// حافظه‌ی موقت برای توسعه‌ی محلی. روی Vercel بین اجراها مشترک نیست؛ برای آنجا Redis را وصل کنید.

const globalStore = (globalThis.__arenMemoryImages ??= { images: new Map() });

export function createMemoryImageRepository() {
  return {
    kind: "memory",

    async save({ id, type, data }) {
      globalStore.images.set(id, { type, data });
    },

    async find(id) {
      return globalStore.images.get(id) ?? null;
    },

    async has(id) {
      return globalStore.images.has(id);
    },
  };
}
