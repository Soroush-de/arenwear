import Link from "next/link";
import BundleCard from "@/components/BundleCard";
import JsonLd from "@/components/JsonLd";
import { listBundleViews } from "@/lib/bundle-store";
import { absoluteUrl } from "@/lib/seo";

const DESCRIPTION = "ست‌های آماده‌ی آرن: چند محصول هماهنگ برای دویدن، باشگاه و یوگا با تخفیف ویژه‌ی خرید یک‌جا.";

export const metadata = { title: "ست‌ها", description: DESCRIPTION, alternates: { canonical: "/bundles" } };

export default async function BundlesPage() {
  const bundles = await listBundleViews();
  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ست‌های آرن",
    itemListElement: bundles.flatMap((bundle) => bundle.items).map((item, index) => ({ "@type": "ListItem", position: index + 1, url: absoluteUrl(`/product/${item.slug}`) })),
  };

  return (
    <div className="page bundles">
      {bundles.length > 0 && <JsonLd data={listJsonLd} />}
      <header className="shop-head">
        <p className="eyebrow">خرید یک‌جا، ارزان‌تر</p>
        <h1>ست‌های آرن</h1>
        <p className="muted lead">محصول‌هایی که با هم ست شده‌اند. سایز و رنگ هر قلم را خودت انتخاب می‌کنی و تخفیف ست خودکار اعمال می‌شود.</p>
      </header>

      {bundles.length === 0 ? (
        <div className="empty">
          <p>فعلاً ستی نداریم. به‌زودی ست‌های تازه می‌آید.</p>
          <Link href="/shop" className="btn">برو به فروشگاه</Link>
        </div>
      ) : (
        <div className="bundle-list">
          {bundles.map((bundle) => (
            <BundleCard key={bundle.slug} bundle={bundle} />
          ))}
        </div>
      )}
    </div>
  );
}
