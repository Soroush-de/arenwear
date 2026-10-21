import { branches, site } from "./site";
import { productPhotos } from "./product-images";

const FALLBACK_URL = "http://localhost:3000";

// آدرس دامنه‌ی اصلی. روی Vercel حتماً NEXT_PUBLIC_SITE_URL را روی دامنه‌ی نهایی بگذار (بدون / آخر)،
// وگرنه sitemap و آدرس‌های canonical به localhost اشاره می‌کنند.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_URL).replace(/\/+$/, "");

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** JSON برای داخل <script>: نویسه‌ی < را می‌گریزاند تا متنِ داخل داده نتواند تگ را ببندد. */
export const jsonLdScript = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

const hasStock = (product) => product.sizes.some((size) => !product.soldOut.includes(size));

/**
 * داده‌ی Product. گوگل برای Product تصویر می‌خواهد؛ محصول بدون عکس چیزی برنمی‌گرداند.
 * امتیاز و تعداد نظر عمداً نیست: رقم‌های فعلی داده‌ی نمایشی‌اند و داده‌ی ساختاریافته با نظر ساختگی خلاف قوانین گوگل است.
 * قیمت‌های سایت تومان است و schema.org فقط ارز استاندارد (ریال، IRR) را می‌شناسد، پس ×۱۰.
 */
export function productJsonLd(product) {
  const photos = productPhotos(product);
  if (photos.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.desc,
    image: photos.map((url) => absoluteUrl(url)),
    sku: product.slug,
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/product/${product.slug}`),
      priceCurrency: "IRR",
      price: String(product.price * 10),
      availability: hasStock(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

export const organizationJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: site.name,
      alternateName: site.title,
      url: SITE_URL,
      telephone: site.phone.tel,
    },
    {
      "@type": "WebSite",
      url: SITE_URL,
      name: site.name,
      inLanguage: "fa-IR",
      publisher: { "@id": absoluteUrl("/#organization") },
    },
  ],
});

/** شعبه‌ها برای نتیجه‌ی محلی گوگل. ساعت کاری و مختصات را نمی‌دانیم و نمی‌سازیم. */
export const branchesJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": branches.map((branch) => ({
    "@type": "ClothingStore",
    name: `${site.name} ${branch.name}`,
    url: absoluteUrl("/stores"),
    telephone: site.phone.tel,
    address: { "@type": "PostalAddress", streetAddress: branch.place, addressLocality: "اصفهان", addressCountry: "IR" },
    parentOrganization: { "@type": "Organization", name: site.name },
  })),
});
