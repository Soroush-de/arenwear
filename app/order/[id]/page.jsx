import OrderView from "@/components/OrderView";
export const metadata = { title: "سفارش ثبت شد" };
export default async function OrderPage({ params }) {
  const { id } = await params;
  return <OrderView id={id} />;
}
