// حافظه‌ی موقت برای توسعه‌ی محلی. روی Vercel بین اجراها مشترک نیست؛ برای آنجا Redis را وصل کنید.

const globalStore = (globalThis.__arenMemoryOrders ??= { orders: new Map(), sequence: 0 });

export function createMemoryOrderRepository() {
  return {
    kind: "memory",

    async nextSequence() {
      globalStore.sequence += 1;
      return globalStore.sequence;
    },

    async save(order) {
      globalStore.orders.set(order.id, order);
    },

    async saveMany(orders) {
      orders.forEach((order) => globalStore.orders.set(order.id, order));
    },

    async findById(orderId) {
      return globalStore.orders.get(orderId) ?? null;
    },

    async listRecent(limit) {
      return [...globalStore.orders.values()]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit);
    },

    async count() {
      return globalStore.orders.size;
    },
  };
}
