import { notFound } from "next/navigation";
import CustomerProfile from "@/components/panel/customers/CustomerProfile";
import { buildCustomerBook, buildCustomerProfile } from "@/lib/panel/analytics/customers";
import { loadOrderViews } from "@/lib/panel/analytics/load-orders";
import { toEn } from "@/lib/format";

export const metadata = { title: "داشبورد مشتری" };

export default async function PanelCustomerPage({ params }) {
  const mobile = toEn(decodeURIComponent((await params).mobile));
  const { orders } = await loadOrderViews();
  const profile = buildCustomerProfile(buildCustomerBook(orders), mobile);
  if (!profile) notFound();

  return <CustomerProfile profile={profile} />;
}
