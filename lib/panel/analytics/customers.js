// تحلیل مشتری: گروه‌بندی بر اساس موبایل، مدال، سگمنت و دستاوردها. منطق خالص و بدون وابستگی به UI.
import { formatPersianDate } from "../date-labels";
import { DAY_MS } from "./ranges";

/** مدال بر اساس جمع خرید موفق (تومان). آستانه‌ها را اینجا تنظیم کنید. */
export const MEDALS = [
  { id: "diamond", label: "الماس", minSpent: 80_000_000 },
  { id: "gold", label: "طلایی", minSpent: 40_000_000 },
  { id: "silver", label: "نقره‌ای", minSpent: 25_000_000 },
  { id: "bronze", label: "برنزی", minSpent: 8_000_000 },
];
const MEDALS_ASCENDING = [...MEDALS].reverse();

/** سگمنت رفتاری بر اساس تازگی و تعداد خرید. اولین شرطِ برقرار برنده است. */
const RECENT_DAYS = 30;
const LOST_DAYS = 60;
const LOYAL_MIN_ORDERS = 4;

export const SEGMENTS = [
  { id: "loyal", label: "وفادار", tone: "success", hint: `حداقل ${LOYAL_MIN_ORDERS} خرید و خرید اخیر` },
  { id: "new", label: "جدید", tone: "info", hint: "اولین خرید در ۳۰ روز اخیر" },
  { id: "active", label: "فعال", tone: "neutral", hint: "خرید در ۳۰ روز اخیر" },
  { id: "at-risk", label: "در خطر ریزش", tone: "warning", hint: "۳۰ تا ۶۰ روز بدون خرید" },
  { id: "lost", label: "ازدست‌رفته", tone: "danger", hint: "بیش از ۶۰ روز بدون خرید" },
  { id: "none", label: "بدون خرید موفق", tone: "neutral", hint: "فقط سفارش لغوشده" },
];
const segmentById = (id) => SEGMENTS.find((segment) => segment.id === id);

export const ACHIEVEMENTS = [
  { id: "repeat", label: "خریدار دوباره", hint: "حداقل ۲ خرید", icon: "repeat", test: (c) => c.orderCount >= 2 },
  { id: "big-basket", label: "سبد بزرگ", hint: "یک سفارش بالای ۶ میلیون", icon: "shopping-basket", test: (c) => c.maxOrderTotal >= 6_000_000 },
  { id: "coupon", label: "شکارچی تخفیف", hint: "حداقل ۲ سفارش با کد تخفیف", icon: "ticket-percent", test: (c) => c.couponOrderCount >= 2 },
  { id: "express", label: "عجول", hint: "حداقل ۲ ارسال اکسپرس", icon: "zap", test: (c) => c.expressOrderCount >= 2 },
  { id: "explorer", label: "کاشف", hint: "خرید از ۴ دسته‌ی مختلف", icon: "compass", test: (c) => c.categoryCount >= 4 },
];

const isBillable = (order) => order.status !== "cancelled";
const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);
const byTime = (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt);

export function getMedal(totalSpent) {
  return MEDALS.find((medal) => totalSpent >= medal.minSpent) ?? null;
}

/** پیشرفت تا مدال بعدی؛ برای بالاترین مدال null. */
function getMedalProgress(totalSpent) {
  const next = MEDALS_ASCENDING.find((medal) => totalSpent < medal.minSpent);
  if (!next) return null;
  const currentFloor = getMedal(totalSpent)?.minSpent ?? 0;
  return {
    nextMedal: next,
    remaining: next.minSpent - totalSpent,
    percent: Math.min(100, Math.round(((totalSpent - currentFloor) / (next.minSpent - currentFloor)) * 100)),
  };
}

function pickSegment({ orderCount, daysSinceLast }) {
  if (orderCount === 0) return "none";
  if (daysSinceLast > LOST_DAYS) return "lost";
  if (daysSinceLast > RECENT_DAYS) return "at-risk";
  if (orderCount >= LOYAL_MIN_ORDERS) return "loyal";
  if (orderCount === 1) return "new";
  return "active";
}

function tally(billable, pick) {
  const counts = new Map();
  billable.forEach((order) =>
    order.lines.forEach((line) => {
      const { key, name, hex } = pick(line);
      const entry = counts.get(key) ?? { key, name, hex, quantity: 0, spent: 0 };
      entry.quantity += line.quantity;
      entry.spent += line.lineTotal;
      counts.set(key, entry);
    }),
  );
  return [...counts.values()].sort((a, b) => b.spent - a.spent);
}

function summarizeCustomer(orders, now) {
  const sorted = [...orders].sort(byTime);
  const latest = sorted.at(-1);
  const billable = sorted.filter(isBillable);
  const totalSpent = sum(billable, (order) => order.totals.total);
  const lastBillable = billable.at(-1);
  const daysSinceLast = lastBillable ? Math.floor((now - Date.parse(lastBillable.createdAt)) / DAY_MS) : null;
  const categories = tally(billable, (line) => ({ key: line.categoryId, name: line.categoryName }));

  const stats = {
    id: latest.customer.mobile,
    name: latest.customer.name,
    mobile: latest.customer.mobile,
    city: latest.customer.city,
    province: latest.customer.province,
    orderCount: billable.length,
    cancelledCount: sorted.length - billable.length,
    totalSpent,
    averageOrderValue: billable.length ? Math.round(totalSpent / billable.length) : 0,
    maxOrderTotal: Math.max(0, ...billable.map((order) => order.totals.total)),
    itemCount: sum(billable, (order) => order.itemCount),
    couponOrderCount: billable.filter((order) => order.couponCode).length,
    expressOrderCount: billable.filter((order) => order.shippingMethod === "express").length,
    categoryCount: categories.length,
    topCategoryName: categories[0]?.name ?? null,
    firstOrderAt: billable[0]?.createdAt ?? null,
    lastOrderAt: lastBillable?.createdAt ?? null,
    lastOrderLabel: lastBillable ? formatPersianDate(lastBillable.createdAt) : null,
    daysSinceLast,
  };

  const medal = getMedal(totalSpent);
  return {
    ...stats,
    medal,
    medalProgress: getMedalProgress(totalSpent),
    segment: segmentById(pickSegment(stats)),
    achievements: ACHIEVEMENTS.filter((achievement) => achievement.test(stats)).map(({ id, label, hint, icon }) => ({ id, label, hint, icon })),
    orders: sorted,
  };
}

/** همه‌ی مشتری‌ها (بر اساس موبایل) با رتبه‌ی خرید؛ پرخرج‌ترین اول. */
export function buildCustomerBook(allOrders, now = Date.now()) {
  const byMobile = new Map();
  allOrders.forEach((order) => {
    const list = byMobile.get(order.customer.mobile) ?? [];
    list.push(order);
    byMobile.set(order.customer.mobile, list);
  });

  const customers = [...byMobile.values()].map((orders) => summarizeCustomer(orders, now)).sort((a, b) => b.totalSpent - a.totalSpent);
  return customers.map((customer, index) => ({ ...customer, rank: index + 1 }));
}

/** نسخه‌ی سبک‌شده‌ی مشتری برای جدول/کارت؛ لیست سفارش‌ها را به کلاینت نمی‌فرستد. */
export const toCustomerRow = ({ orders, ...row }) => row;

export function summarizeBook(customers) {
  const buyers = customers.filter((customer) => customer.orderCount > 0);
  const totalRevenue = sum(buyers, (customer) => customer.totalSpent);
  return {
    customerCount: customers.length,
    repeatRate: buyers.length ? (buyers.filter((customer) => customer.orderCount >= 2).length / buyers.length) * 100 : 0,
    averageLifetimeValue: buyers.length ? Math.round(totalRevenue / buyers.length) : 0,
    medalCounts: MEDALS.map((medal) => ({ ...medal, count: customers.filter((customer) => customer.medal?.id === medal.id).length })),
    segmentCounts: SEGMENTS.map(({ id, label, tone, hint }) => ({ id, label, tone, hint, count: customers.filter((customer) => customer.segment.id === id).length })),
    // سهم ۲۰٪ بالایی مشتری‌ها از کل فروش (قانون پارتو)
    topFifthShare: totalRevenue
      ? (sum(buyers.slice(0, Math.max(1, Math.ceil(buyers.length * 0.2))), (customer) => customer.totalSpent) / totalRevenue) * 100
      : 0,
  };
}

/** داده‌ی صفحه‌ی داشبورد یک مشتری. اگر مشتری نباشد null. */
export function buildCustomerProfile(customers, mobile) {
  const customer = customers.find((entry) => entry.mobile === mobile);
  if (!customer) return null;

  const billable = customer.orders.filter(isBillable);
  let cumulative = 0;
  const spendTimeline = billable.map((order, index) => {
    cumulative += order.totals.total;
    return { key: order.id, label: `${index + 1}`, dateLabel: order.dateLabel, total: order.totals.total, cumulative };
  });

  const totalRevenue = sum(customers, (entry) => entry.totalSpent);
  const buyers = customers.filter((entry) => entry.orderCount > 0);
  const gaps = billable.slice(1).map((order, index) => (Date.parse(order.createdAt) - Date.parse(billable[index].createdAt)) / DAY_MS);

  return {
    customer: toCustomerRow(customer),
    spendTimeline,
    categories: tally(billable, (line) => ({ key: line.categoryId, name: line.categoryName })).slice(0, 6),
    colors: tally(billable, (line) => ({ key: line.colorName, name: line.colorName, hex: line.colorHex })).slice(0, 5),
    sizes: tally(billable, (line) => ({ key: line.size, name: line.size })).slice(0, 4),
    averageGapDays: gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : null,
    revenueShare: totalRevenue ? (customer.totalSpent / totalRevenue) * 100 : 0,
    rankLabel: customer.orderCount ? { rank: customer.rank, of: buyers.length } : null,
    recentOrders: [...customer.orders].reverse().slice(0, 10).map((order) => ({
      id: order.id,
      code: order.code,
      dateLabel: order.dateLabel,
      status: order.status,
      itemCount: order.itemCount,
      total: order.totals.total,
    })),
  };
}
