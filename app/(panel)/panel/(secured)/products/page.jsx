import ProductsWorkspace from "@/components/panel/products/ProductsWorkspace";
import { getProductRepository, listAllProducts } from "@/lib/product-store";

export const metadata = { title: "محصول‌ها" };

export default async function PanelProductsPage() {
  const products = await listAllProducts();
  const { kind } = await getProductRepository();

  return <ProductsWorkspace products={products} storageKind={kind} />;
}
