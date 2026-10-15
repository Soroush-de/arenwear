import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { allProducts, getProduct, relatedTo, categoryLabel } from "@/lib/products";

export function generateStaticParams() {
  return allProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = getProduct(slug);
  return p ? { title: p.name, description: p.desc } : { title: "محصول پیدا نشد" };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  return <ProductView product={product} related={relatedTo(product)} catLabel={categoryLabel(product.category)} />;
}
