// حافظه‌ی موقت برای توسعه‌ی محلی؛ روی Vercel برای ماندگاری Redis را وصل کنید.
const globalStore = (globalThis.__arenMemoryBundles ??= { bundles: new Map() });

export function createMemoryBundleRepository() {
  return {
    kind: "memory",
    async list() {
      return [...globalStore.bundles.values()];
    },
    async findBySlug(slug) {
      return globalStore.bundles.get(slug) ?? null;
    },
    async save(bundle) {
      globalStore.bundles.set(bundle.slug, bundle);
    },
    async saveMany(bundles) {
      bundles.forEach((bundle) => globalStore.bundles.set(bundle.slug, bundle));
    },
    async remove(slug) {
      globalStore.bundles.delete(slug);
    },
    async count() {
      return globalStore.bundles.size;
    },
  };
}
