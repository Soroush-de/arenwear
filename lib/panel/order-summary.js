import { ORDER_STATUS_IDS } from "./order-status";

export function summarizeOrders(orders) {
  const billableOrders = orders.filter((order) => order.status !== "cancelled");
  const revenue = billableOrders.reduce((sum, order) => sum + order.totals.total, 0);

  return {
    orderCount: orders.length,
    revenue,
    averageOrderValue: billableOrders.length ? Math.round(revenue / billableOrders.length) : 0,
    awaitingReviewCount: orders.filter((order) => order.status === "registered").length,
  };
}

export function countByStatus(orders) {
  const counts = Object.fromEntries(ORDER_STATUS_IDS.map((statusId) => [statusId, 0]));
  orders.forEach((order) => {
    counts[order.status] += 1;
  });
  return counts;
}
