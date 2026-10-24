// همه‌ی ست‌ها در یک hash هستند (فیلد = slug، مقدار = JSON)؛ مثل انبار محصول‌ها.
const BUNDLES_KEY = "aren:bundles";

export function createRedisBundleRepository(redis) {
  return {
    kind: "redis",
    async list() {
      const raw = await redis.command("HVALS", BUNDLES_KEY);
      return raw.map((entry) => JSON.parse(entry));
    },
    async findBySlug(slug) {
      const raw = await redis.command("HGET", BUNDLES_KEY, slug);
      return raw ? JSON.parse(raw) : null;
    },
    async save(bundle) {
      await redis.command("HSET", BUNDLES_KEY, bundle.slug, JSON.stringify(bundle));
    },
    async saveMany(bundles) {
      if (bundles.length === 0) return;
      await redis.pipeline(bundles.map((bundle) => ["HSET", BUNDLES_KEY, bundle.slug, JSON.stringify(bundle)]));
    },
    async remove(slug) {
      await redis.command("HDEL", BUNDLES_KEY, slug);
    },
    count() {
      return redis.command("HLEN", BUNDLES_KEY);
    },
  };
}
