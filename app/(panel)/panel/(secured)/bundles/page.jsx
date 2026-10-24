import BundlesWorkspace from "@/components/panel/bundles/BundlesWorkspace";
import { getBundleRepository, listAllBundles } from "@/lib/bundle-store";
import { listAllProducts } from "@/lib/product-store";

export const metadata = { title: "ست‌ها" };

export default async function PanelBundlesPage() {
  const [bundles, products] = await Promise.all([listAllBundles(), listAllProducts()]);
  const { kind } = await getBundleRepository();
  return <BundlesWorkspace bundles={bundles} products={products} storageKind={kind} />;
}
