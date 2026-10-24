import { getRedisClient } from "@/lib/storage/redis-client";
import { listPublishedProducts } from "@/lib/product-store";
import { buildBundleIndex, buildBundleView, seedBundles } from "@/lib/bundles";
import { createRedisBundleRepository } from "./redis-bundle-repository";
import { createMemoryBundleRepository } from "./memory-bundle-repository";

const redis = getRedisClient();
const repository = redis ? createRedisBundleRepository(redis) : createMemoryBundleRepository();

async function seedWhenEmpty() {
  if ((await repository.count()) > 0) return;
  await repository.saveMany(seedBundles);
}

const seedPromise = (globalThis.__arenBundleSeed ??= { current: null });

/** تنها در‌ورودیِ ذخیره‌ی ست‌ها؛ سایت، API سفارش و پنل همه از همین استفاده می‌کنند. */
export async function getBundleRepository() {
  seedPromise.current ??= seedWhenEmpty().catch((error) => {
    seedPromise.current = null;
    throw error;
  });
  await seedPromise.current;
  return repository;
}

/** همه‌ی ست‌ها برای پنل (شامل پنهان‌ها). */
export async function listAllBundles() {
  return (await (await getBundleRepository()).list()).sort((a, b) => a.id - b.id);
}

export async function findAnyBundle(slug) {
  return (await getBundleRepository()).findBySlug(slug);
}

/**
 * ست‌های قابل‌نمایش برای مشتری: منتشرشده، با همه‌ی محصول‌های منتشرشده و صرفه‌ی واقعی.
 * هر خطایی در انبار یعنی «ستی نیست»؛ ست هیچ‌وقت نباید صفحه‌ی محصول یا فروشگاه را خراب کند.
 */
export async function listBundleViews() {
  try {
    const [bundles, products] = await Promise.all([listAllBundles(), listPublishedProducts()]);
    const productBySlug = new Map(products.map((product) => [product.slug, product]));
    return bundles
      .filter((bundle) => bundle.isPublished)
      .map((bundle) => buildBundleView(bundle, productBySlug))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function getBundleIndex() {
  return buildBundleIndex(await listBundleViews());
}
