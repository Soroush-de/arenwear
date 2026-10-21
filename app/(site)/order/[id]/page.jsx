import OrderView from "@/components/OrderView";
export const metadata = { title: "سفارش ثبت شد", robots: { index: false, follow: false } };
export default async function OrderPage({ params }) {
  const { id } = await params;
  return <OrderView id={id} />;
}
