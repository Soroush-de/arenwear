// محاسبه‌ی تحلیل فروش از روی سفارش‌های آماده‌ی نمایش (خروجی toOrderView). منطق خالص و بدون وابستگی به UI.
import { getOrderStatus, ORDER_STATUSES } from "../order-status";
import { getShippingMethod } from "../shipping-methods";
import { DAY_MS, WEEKDAYS, dayLabel, listDayKeys, splitByRange, tehranDayKey, weekdayIndex } from "./ranges";

const TOP_LIMIT = 6;
const WEEKLY_BUCKET_THRESHOLD_DAYS = 45;

const isBillable = (order) => order.status !== "cancelled";
const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);
const percentChange = (current, previous) => (previous > 0 ? ((current - previous) / previous) * 100 : null);

function summarizePeriod(orders) {
  const billable = orders.filter(isBillable);
  const revenue = sum(billable, (order) => order.totals.total);
  return {
    revenue,
    orderCount: billable.length,
    averageOrderValue: billable.length ? Math.round(revenue / billable.length) : 0,
    customerCount: new Set(billable.map((order) => order.customer.mobile)).size,
    itemCount: sum(billable, (order) => order.itemCount),
    cancelRate: orders.length ? (orders.filter((order) => !isBillable(order)).length / orders.length) * 100 : 0,
  };
}

/** اولین سفارش موفق هر مشتری در کل تاریخچه؛ برای تشخیص «مشتری جدید» و «مشتری برگشتی». */
function firstOrderIdByMobile(allOrders) {
  const firstByMobile = new Map();
  [...allOrders].filter(isBillable).sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)).forEach((order) => {
    if (!firstByMobile.has(order.customer.mobile)) firstByMobile.set(order.customer.mobile, order.id);
  });
  return new Set(firstByMobile.values());
}

function buildTrend(billable, startMs, endMs, firstOrderIds) {
  const dayKeys = listDayKeys(tehranDayKey(startMs), tehranDayKey(endMs));
  const byDay = new Map(dayKeys.map((key) => [key, { key, label: dayLabel(key), revenue: 0, orders: 0, newRevenue: 0, returningRevenue: 0 }]));

  billable.forEach((order) => {
    const bucket = byDay.get(tehranDayKey(order.createdAt));
    if (!bucket) return;
    bucket.revenue += order.totals.total;
    bucket.orders += 1;
    if (firstOrderIds.has(order.id)) bucket.newRevenue += order.totals.total;
    else bucket.returningRevenue += order.totals.total;
  });

  const days = [...byDay.values()];
  if (days.length <= WEEKLY_BUCKET_THRESHOLD_DAYS) return { granularity: "day", points: days };

  // بازه‌های بلند: جمع هفتگی تا نمودار شلوغ نشود.
  const points = [];
  for (let index = 0; index < days.length; index += 7) {
    const chunk = days.slice(index, index + 7);
    points.push({
      key: chunk[0].key,
      label: chunk[0].label,
      revenue: sum(chunk, (day) => day.revenue),
      orders: sum(chunk, (day) => day.orders),
      newRevenue: sum(chunk, (day) => day.newRevenue),
      returningRevenue: sum(chunk, (day) => day.returningRevenue),
    });
  }
  return { granularity: "week", points };
}

function groupLines(billable, keyOf, nameOf) {
  const groups = new Map();
  billable.forEach((order) =>
    order.lines.forEach((line) => {
      const key = keyOf(line);
      const group = groups.get(key) ?? { key, name: nameOf(line), revenue: 0, quantity: 0 };
      group.revenue += line.lineTotal;
      group.quantity += line.quantity;
      groups.set(key, group);
    }),
  );
  return [...groups.values()].sort((a, b) => b.revenue - a.revenue);
}

function buildInsights({ current, previous, hasComparison }, categories, weekdays, customerMix) {
  const insights = [];
  const change = hasComparison ? percentChange(current.revenue, previous.revenue) : null;
  if (change !== null) {
    const direction = change >= 0 ? "رشد" : "کاهش";
    insights.push({ tone: change >= 0 ? "success" : "danger", text: `فروش نسبت به بازه‌ی قبل ${Math.abs(Math.round(change))}٪ ${direction} داشته است.` });
  }
  if (categories[0]) insights.push({ tone: "info", text: `«${categories[0].name}» پرفروش‌ترین دسته است.` });
  const bestDay = [...weekdays].sort((a, b) => b.revenue - a.revenue)[0];
  if (bestDay?.revenue > 0) insights.push({ tone: "info", text: `${bestDay.label} بهترین روز هفته برای فروش است.` });
  if (customerMix.returningShare !== null) insights.push({ tone: "violet", text: `${Math.round(customerMix.returningShare)}٪ فروش از مشتری‌های برگشتی است.` });
  return insights;
}

export function buildSalesAnalytics(allOrders, range, now = Date.now()) {
  const period = splitByRange(allOrders, range, now);
  const current = summarizePeriod(period.current);
  const previous = summarizePeriod(period.previous);
  const billable = period.current.filter(isBillable);
  const firstOrderIds = firstOrderIdByMobile(allOrders);

  const kpis = Object.fromEntries(
    Object.keys(current).map((key) => [key, { value: current[key], change: period.hasComparison ? percentChange(current[key], previous[key]) : null }]),
  );

  const categories = groupLines(billable, (line) => line.categoryId, (line) => line.categoryName);
  const products = groupLines(billable, (line) => line.slug, (line) => line.productName);

  const weekdays = WEEKDAYS.map((day) => ({ label: day.label, revenue: 0, orders: 0 }));
  billable.forEach((order) => {
    const day = weekdays[weekdayIndex(order.createdAt)];
    if (!day) return;
    day.revenue += order.totals.total;
    day.orders += 1;
  });

  const cityMap = new Map();
  billable.forEach((order) => {
    const city = cityMap.get(order.customer.city) ?? { name: order.customer.city, revenue: 0, orders: 0 };
    city.revenue += order.totals.total;
    city.orders += 1;
    cityMap.set(order.customer.city, city);
  });

  const statuses = ORDER_STATUSES.map((status) => ({
    id: status.id,
    label: getOrderStatus(status.id).label,
    count: period.current.filter((order) => order.status === status.id).length,
  }));

  const shipping = ["standard", "express"].map((id) => {
    const orders = billable.filter((order) => order.shippingMethod === id);
    return { id, label: getShippingMethod(id).label, orders: orders.length, revenue: sum(orders, (order) => order.totals.total) };
  });

  const couponOrders = billable.filter((order) => order.couponCode);
  const newRevenue = sum(billable.filter((order) => firstOrderIds.has(order.id)), (order) => order.totals.total);
  const customerMix = {
    newRevenue,
    returningRevenue: current.revenue - newRevenue,
    returningShare: current.revenue > 0 ? ((current.revenue - newRevenue) / current.revenue) * 100 : null,
  };

  return {
    rangeId: range.id,
    hasComparison: period.hasComparison,
    kpis,
    trend: buildTrend(billable, period.startMs, period.endMs, firstOrderIds),
    categories: categories.slice(0, TOP_LIMIT),
    products: products.slice(0, TOP_LIMIT),
    weekdays,
    cities: [...cityMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, TOP_LIMIT),
    statuses,
    shipping,
    coupons: {
      orderCount: couponOrders.length,
      usageRate: billable.length ? (couponOrders.length / billable.length) * 100 : 0,
      discountTotal: sum(couponOrders, (order) => order.totals.discount),
    },
    customerMix,
    insights: buildInsights({ current, previous, hasComparison: period.hasComparison }, categories, weekdays, customerMix),
    spanDays: Math.max(1, Math.round((period.endMs - period.startMs) / DAY_MS)),
  };
}
