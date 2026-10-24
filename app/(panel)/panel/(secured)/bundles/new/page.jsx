import BundleForm from "@/components/panel/bundles/BundleForm";
import { listAllProducts } from "@/lib/product-store";
import { emptyBundleDraft } from "@/lib/panel/bundle-schema";

export const metadata = { title: "ست جدید" };

export default async function PanelNewBundlePage() {
  return <BundleForm mode="create" initialDraft={emptyBundleDraft()} products={await listAllProducts()} />;
}
