// هر سفارش یک کلید JSON است و یک sorted set (امتیاز = زمان ثبت) ترتیب زمانی را نگه می‌دارد.
// وقتی دیتابیس آماده شد، فقط همین فایل را با پیاده‌سازی دیتابیس عوض کنید؛ قرارداد (متدها) ثابت می‌ماند.

const ORDER_INDEX_KEY = "aren:orders:by-time";
const ORDER_SEQUENCE_KEY = "aren:orders:sequence";
const orderKey = (orderId) => `aren:order:${orderId}`;

const toSaveCommands = (order) => [
  ["SET", orderKey(order.id), JSON.stringify(order)],
  ["ZADD", ORDER_INDEX_KEY, Date.parse(order.createdAt), order.id],
];

export function createRedisOrderRepository(redis) {
  return {
    kind: "redis",

    nextSequence() {
      return redis.command("INCR", ORDER_SEQUENCE_KEY);
    },

    async save(order) {
      await redis.pipeline(toSaveCommands(order));
    },

    async saveMany(orders) {
      if (orders.length === 0) return;
      await redis.pipeline(orders.flatMap(toSaveCommands));
    },

    async findById(orderId) {
      const raw = await redis.command("GET", orderKey(orderId));
      return raw ? JSON.parse(raw) : null;
    },

    async listRecent(limit) {
      const orderIds = await redis.command("ZRANGE", ORDER_INDEX_KEY, 0, limit - 1, "REV");
      if (orderIds.length === 0) return [];
      const rawOrders = await redis.command("MGET", ...orderIds.map(orderKey));
      return rawOrders.filter(Boolean).map((raw) => JSON.parse(raw));
    },

    count() {
      return redis.command("ZCARD", ORDER_INDEX_KEY);
    },
  };
}
