import { notFound } from "next/navigation";
import ProductForm from "@/components/panel/products/ProductForm";
import { findAnyProduct } from "@/lib/product-store";
import { toDraft } from "@/lib/panel/product-options";

export const metadata = { title: "ویرایش محصول" };

export default async function PanelEditProductPage({ params }) {
  const product = await findAnyProduct((await params).slug);
  if (!product) notFound();

  // key: با رفتن از یک محصول به محصول دیگر، فرم از نو ساخته شود.
  return <ProductForm key={product.slug} mode="edit" initialDraft={toDraft(product)} />;
}
