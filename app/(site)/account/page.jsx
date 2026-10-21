import AccountView from "@/components/AccountView";
import { listPublishedProducts } from "@/lib/product-store";

export const metadata = { title: "حساب من", robots: { index: false, follow: false } };

export default async function AccountPage() {
  return <AccountView products={await listPublishedProducts()} />;
}

