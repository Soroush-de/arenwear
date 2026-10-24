import { COLORS, categoryLabel, getProduct } from "@/lib/products";
import { getOrderStatus } from "./order-status";
import { getShippingMethod } from "./shipping-methods";
import { formatPersianDate, formatTime } from "./date-labels";

const FALLBACK_COLOR = { name: "نامشخص", hex: "#8b8d92" };

function toOrderLine(item, findProduct) {
  const product = findProduct(item.slug);
  const color = COLORS[item.colorKey] ?? FALLBACK_COLOR;

  return {
    slug: item.slug,
    productName: product?.name ?? item.slug,
    categoryId: product?.category ?? "tshirt",
    categoryName: product ? categoryLabel(product.category) : "",
    size: item.size,
    colorName: color.name,
    colorHex: color.hex,
    quantity: item.qty,
    unitPrice: item.price,
    lineTotal: item.price * item.qty,
    isBundle: Boolean(item.bundle),
  };
}

const toHistoryEntry = (entry) => ({
  statusId: entry.status,
  statusLabel: getOrderStatus(entry.status).label,
  dateLabel: formatPersianDate(entry.at),
  timeLabel: formatTime(entry.at),
  actorName: entry.by,
});

/**
 * تبدیل سفارش ذخیره‌شده به آبجکتِ ساده و آماده‌ی نمایش.
 * تاریخ‌ها همین‌جا (سمت سرور) فرمت می‌شوند تا بین سرور و مرورگر اختلاف ساعت پیش نیاید.
 */
export function toOrderView(order, findProduct = getProduct) {
  const lines = order.items.map((item) => toOrderLine(item, findProduct));

  return {
    id: order.id,
    code: order.code,
    createdAt: order.createdAt,
    dateLabel: formatPersianDate(order.createdAt),
    timeLabel: formatTime(order.createdAt),
    status: order.status,
    shippingMethod: getShippingMethod(order.shippingMethod).id,
    couponCode: order.couponCode ?? null,
    customer: order.customer,
    totals: order.totals,
    lines,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    trackingCode: order.tracking?.code ?? null,
    history: (order.history ?? []).map(toHistoryEntry),
  };
}
