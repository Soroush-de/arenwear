import { jsonLdScript } from "@/lib/seo";

/** داده‌ی ساختاریافته‌ی schema.org برای گوگل. */
export default function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }} />;
}
