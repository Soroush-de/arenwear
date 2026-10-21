// همه‌ی محصول‌ها در یک hash هستند (فیلد = slug، مقدار = JSON). ذخیره‌ی هر محصول مستقل است،
// پس ویرایش هم‌زمان دو محصول مختلف همدیگر را خراب نمی‌کند.
// وقتی دیتابیس آماده شد، فقط همین فایل را با پیاده‌سازی دیتابیس عوض کنید؛ قرارداد (متدها) ثابت می‌ماند.

const PRODUCTS_KEY = "aren:products";

export function createRedisProductRepository(redis) {
  return {
    kind: "redis",

    async list() {
      const rawProducts = await redis.command("HVALS", PRODUCTS_KEY);
      return rawProducts.map((raw) => JSON.parse(raw));
    },

    async findBySlug(slug) {
      const raw = await redis.command("HGET", PRODUCTS_KEY, slug);
      return raw ? JSON.parse(raw) : null;
    },

    async save(product) {
      await redis.command("HSET", PRODUCTS_KEY, product.slug, JSON.stringify(product));
    },

    async saveMany(products) {
      if (products.length === 0) return;
      await redis.pipeline(products.map((product) => ["HSET", PRODUCTS_KEY, product.slug, JSON.stringify(product)]));
    },

    count() {
      return redis.command("HLEN", PRODUCTS_KEY);
    },
  };
}
