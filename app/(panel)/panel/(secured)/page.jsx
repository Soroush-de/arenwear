import OrdersWorkspace from "@/components/panel/orders/OrdersWorkspace";
import { getOrderRepository, MAX_PANEL_ORDERS } from "@/lib/order-store";
import { parseOrderFilters } from "@/lib/panel/order-filters";
import { queryOrders, collectCities } from "@/lib/panel/order-query";
import { getProductLookup } from "@/lib/product-store";
import { toOrderView } from "@/lib/panel/order-view-model";

export const metadata = { title: "سفارش‌ها" };

export default async function PanelOrdersPage({ searchParams }) {
  const filters = parseOrderFilters(await searchParams);
  const repository = await getOrderRepository();
  const findProduct = await getProductLookup();
  const orders = (await repository.listRecent(MAX_PANEL_ORDERS)).map((order) => toOrderView(order, findProduct));

  const result = queryOrders(orders, filters);
  const linkedOrder = orders.find((order) => order.id === filters.orderId) ?? null;

  return (
    <OrdersWorkspace
      pageOrders={result.page.items}
      linkedOrder={linkedOrder}
      pagination={result.page}
      summary={result.summary}
      statusCounts={result.statusCounts}
      statusTotalCount={result.statusTotalCount}
      cities={collectCities(orders)}
      storageKind={repository.kind}
    />
  );
}
