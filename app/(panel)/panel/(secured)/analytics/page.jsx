import SalesDashboard from "@/components/panel/analytics/SalesDashboard";
import { loadOrderViews } from "@/lib/panel/analytics/load-orders";
import { parseRange } from "@/lib/panel/analytics/ranges";
import { buildSalesAnalytics } from "@/lib/panel/analytics/sales";

export const metadata = { title: "تحلیل فروش" };

export default async function PanelAnalyticsPage({ searchParams }) {
  const range = parseRange((await searchParams).range);
  const { orders, storageKind, isTruncated } = await loadOrderViews();

  return (
    <SalesDashboard
      analytics={buildSalesAnalytics(orders, range)}
      ranges={{ activeId: range.id }}
      storageKind={storageKind}
      isTruncated={isTruncated}
    />
  );
}
