import { Suspense } from "react";
import ShopClient from "@/components/ShopClient";
import { listPublishedProducts } from "@/lib/product-store";
import { listBundleViews } from "@/lib/bundle-store";

export const metadata = { title: "فروشگاه", alternates: { canonical: "/shop" }, description: "همه‌ی لباس، کفش و اکسسوری ورزشی آرن؛ با فیلتر بر اساس فعالیت، سایز، رنگ و قیمت." };

export default async function ShopPage() {
  return (
    <Suspense fallback={<div className="page"><p className="muted">در حال بارگذاری…</p></div>}>
      <ShopClient products={await listPublishedProducts()} bundleCount={(await listBundleViews()).length} />
    </Suspense>
  );
}
