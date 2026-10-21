import { getRedisClient } from "@/lib/storage/redis-client";
import { products as seedProducts } from "@/lib/products";
import { createRedisProductRepository } from "./redis-product-repository";
import { createMemoryProductRepository } from "./memory-product-repository";

const redis = getRedisClient();
const repository = redis ? createRedisProductRepository(redis) : createMemoryProductRepository();

// دیتای اولیه همان محصول‌های lib/products.js است؛ فقط وقتی انبار خالی است یک‌بار نوشته می‌شود.
// هر محصول isPublished دارد (پیش‌فرض true)؛ پنل با آن محصول را از سایت پنهان می‌کند.
const toStoredProduct = (product) => ({ ...product, isPublished: product.isPublished ?? true });

async function seedWhenEmpty() {
  if ((await repository.count()) > 0) return;
  await repository.saveMany(seedProducts.map(toStoredProduct));
}

const seedPromise = (globalThis.__arenProductSeed ??= { current: null });

/** تنها در‌ورودیِ ذخیره‌ی محصول‌ها؛ سایت، API و پنل همه از همین استفاده می‌کنند. */
export async function getProductRepository() {
  seedPromise.current ??= seedWhenEmpty().catch((error) => {
    seedPromise.current = null;
    throw error;
  });
  await seedPromise.current;
  return repository;
}

const byId = (a, b) => a.id - b.id;

/** همه‌ی محصول‌ها برای پنل (شامل پنهان‌ها). */
export async function listAllProducts() {
  return (await (await getProductRepository()).list()).sort(byId);
}

/** فقط محصول‌های منتشرشده؛ چیزی که مشتری در سایت می‌بیند. */
export async function listPublishedProducts() {
  return (await listAllProducts()).filter((product) => product.isPublished);
}

/** محصول منتشرشده برای سایت و API؛ پنهان‌ها مثل «وجود ندارد» رفتار می‌کنند. */
export async function findPublishedProduct(slug) {
  const product = await (await getProductRepository()).findBySlug(slug);
  return product?.isPublished ? product : null;
}

/** برای پنل: همه‌ی محصول‌ها، حتی پنهان. */
export async function findAnyProduct(slug) {
  return (await getProductRepository()).findBySlug(slug);
}

/** تابع جست‌وجوی سبک برای ساخت نمای سفارش‌ها؛ سفارش قدیمی محصول پنهان‌شده هم باید نامش را نشان دهد. */
export async function getProductLookup() {
  const bySlug = new Map((await listAllProducts()).map((product) => [product.slug, product]));
  return (slug) => bySlug.get(slug) ?? null;
}
