import { getRedisClient } from "@/lib/storage/redis-client";
import { createRedisOrderRepository } from "./redis-order-repository";
import { createMemoryOrderRepository } from "./memory-order-repository";
import { buildDemoOrders } from "@/lib/panel/demo-orders";

export const MAX_PANEL_ORDERS = 1000;

const redis = getRedisClient();
const repository = redis ? createRedisOrderRepository(redis) : createMemoryOrderRepository();

const isDemoDataRequested = () =>
  process.env.PANEL_DEMO_DATA === "1" ||
  (repository.kind === "memory" && process.env.NODE_ENV !== "production");

async function seedDemoOrdersWhenEmpty() {
  if (!isDemoDataRequested()) return;
  if ((await repository.count()) > 0) return;
  await repository.saveMany(buildDemoOrders());
}

// seed فقط یک‌بار در هر پردازه اجرا می‌شود، حتی اگر چند درخواست هم‌زمان برسند.
const seedPromise = (globalThis.__arenDemoSeed ??= { current: null });

/** تنها در‌ورودیِ ذخیره‌ی سفارش‌ها؛ هم API فروشگاه و هم پنل از همین استفاده می‌کنند. */
export async function getOrderRepository() {
  seedPromise.current ??= seedDemoOrdersWhenEmpty().catch((error) => {
    seedPromise.current = null;
    throw error;
  });
  await seedPromise.current;
  return repository;
}
