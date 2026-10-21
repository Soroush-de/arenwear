import { getOrderRepository, MAX_PANEL_ORDERS } from "@/lib/order-store";
import { getProductLookup } from "@/lib/product-store";
import { toOrderView } from "@/lib/panel/order-view-model";

/** همه‌ی سفارش‌های اخیر (حداکثر MAX_PANEL_ORDERS) به شکل آماده‌ی تحلیل؛ فقط سمت سرور. */
export async function loadOrderViews() {
  const repository = await getOrderRepository();
  const orders = await repository.listRecent(MAX_PANEL_ORDERS);
  const findProduct = await getProductLookup();
  return { orders: orders.map((order) => toOrderView(order, findProduct)), storageKind: repository.kind, isTruncated: orders.length >= MAX_PANEL_ORDERS };
}
