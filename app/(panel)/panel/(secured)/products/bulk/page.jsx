import BulkProductsWorkspace from "@/components/panel/products/BulkProductsWorkspace";
import { listAllProducts } from "@/lib/product-store";

export const metadata = { title: "ویرایش گروهی محصول‌ها" };

export default async function PanelBulkProductsPage() {
  return <BulkProductsWorkspace products={await listAllProducts()} />;
}
