import ProductForm from "@/components/panel/products/ProductForm";
import { emptyDraft } from "@/lib/panel/product-options";

export const metadata = { title: "محصول جدید" };

export default function PanelNewProductPage() {
  return <ProductForm mode="create" initialDraft={emptyDraft()} />;
}
