import { Suspense } from "react";
import ShopClient from "@/components/ShopClient";
import { allProducts } from "@/lib/products";

export const metadata = { title: "فروشگاه", description: "همه‌ی لباس، کفش و اکسسوری ورزشی آرن؛ با فیلتر بر اساس فعالیت، سایز، رنگ و قیمت." };

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="page"><p className="muted">در حال بارگذاری…</p></div>}>
      <ShopClient products={allProducts()} />
    </Suspense>
  );
}
