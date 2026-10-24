import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import JsonLd from "@/components/JsonLd";
import { productJsonLd } from "@/lib/seo";
import { productPhotos } from "@/lib/product-images";
import { relatedTo, categoryLabel } from "@/lib/products";
import { findPublishedProduct, listPublishedProducts } from "@/lib/product-store";
import { listBundleViews } from "@/lib/bundle-store";
import { bundlesContaining } from "@/lib/bundles";

export async function generateStaticParams() {
  return (await listPublishedProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await findPublishedProduct(slug);
  if (!p) return { title: "محصول پیدا نشد" };
  const photo = productPhotos(p)[0];
  return {
    title: p.name,
    description: p.desc,
    alternates: { canonical: `/product/${p.slug}` },
    // openGraph فرزند کل openGraph والد را عوض می‌کند، پس مقدارهای ثابت را دوباره می‌آوریم.
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: "Aren Wear",
      title: p.name,
      description: p.desc,
      url: `/product/${p.slug}`,
      ...(photo ? { images: [{ url: photo, alt: p.name }] } : {}),
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await findPublishedProduct(slug);
  if (!product) notFound();
  const jsonLd = productJsonLd(product);
  const bundles = bundlesContaining(await listBundleViews(), product.slug);
  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      <ProductView product={product} related={relatedTo(product, 4, await listPublishedProducts())} catLabel={categoryLabel(product.category)} bundles={bundles} />
    </>
  );
}
