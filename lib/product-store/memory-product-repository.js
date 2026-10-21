// حافظه‌ی موقت برای توسعه‌ی محلی. روی Vercel بین اجراها مشترک نیست؛ برای آنجا Redis را وصل کنید.

const globalStore = (globalThis.__arenMemoryProducts ??= { products: new Map() });

export function createMemoryProductRepository() {
  return {
    kind: "memory",

    async list() {
      return [...globalStore.products.values()];
    },

    async findBySlug(slug) {
      return globalStore.products.get(slug) ?? null;
    },

    async save(product) {
      globalStore.products.set(product.slug, product);
    },

    async saveMany(products) {
      products.forEach((product) => globalStore.products.set(product.slug, product));
    },

    async count() {
      return globalStore.products.size;
    },
  };
}
