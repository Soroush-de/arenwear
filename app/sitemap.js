import { listPublishedProducts } from "@/lib/product-store";
import { LEGAL_PAGES, LEGAL_SLUGS, isPageReady } from "@/lib/legal-pages";
import { absoluteUrl } from "@/lib/seo";

// محصول تازه از پنل تا حداکثر یک ساعت بعد در sitemap می‌آید.
export const revalidate = 3600;

export default async function sitemap() {
  const products = await listPublishedProducts();
  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/shop") },
    { url: absoluteUrl("/bundles") },
    { url: absoluteUrl("/stores") },
    // صفحه‌ی دارای جای خالی [ ] وارد sitemap نمی‌شود.
    ...LEGAL_SLUGS.filter((slug) => isPageReady(LEGAL_PAGES[slug])).map((slug) => ({ url: absoluteUrl(`/${slug}`) })),
    ...products.map((product) => ({ url: absoluteUrl(`/product/${product.slug}`) })),
  ];
}
