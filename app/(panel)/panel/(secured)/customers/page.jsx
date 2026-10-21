import CustomersWorkspace from "@/components/panel/customers/CustomersWorkspace";
import { buildCustomerBook, summarizeBook, toCustomerRow } from "@/lib/panel/analytics/customers";
import { loadOrderViews } from "@/lib/panel/analytics/load-orders";

export const metadata = { title: "مشتری‌ها" };

export default async function PanelCustomersPage() {
  const { orders, storageKind } = await loadOrderViews();
  const book = buildCustomerBook(orders);

  return <CustomersWorkspace customers={book.map(toCustomerRow)} summary={summarizeBook(book)} storageKind={storageKind} />;
}
