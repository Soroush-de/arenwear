import { absoluteUrl } from "@/lib/seo";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        // /api/images/ باز می‌ماند تا عکس محصول در گوگل (و پیش‌نمایش لینک) دیده شود.
        allow: ["/", "/api/images/"],
        disallow: ["/panel", "/api/", "/cart", "/checkout", "/account", "/order/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
