import Link from "next/link";
import Image from "next/image";
import GarmentArt from "./GarmentArt";
import { COLORS } from "@/lib/products";
import { validPhoto } from "@/lib/product-images";
import { fa, money, toman } from "@/lib/format";

const MAX_OFFERS = 2;

/** کارت «این محصول در ست هم هست» برای صفحه‌ی محصول. فقط معرفی و تشویق است؛ انتخاب سایز در صفحه‌ی ست انجام می‌شود. */
export default function BundleOffer({ bundles, currentSlug }) {
  if (!bundles?.length) return null;
  return (
    <section className="bundle-offers" aria-label="ست‌های شامل این محصول">
      {bundles.slice(0, MAX_OFFERS).map((bundle) => (
        <div key={bundle.slug} className="bundle-offer">
          <p className="bundle-offer-title">
            <b>ست کامل کن، {fa(bundle.percent)}٪ ارزان‌تر بخر</b>
            <small className="muted">این محصول در «{bundle.name}» هست و با خرید کل ست {toman(bundle.saving)} صرفه‌جویی می‌کنی.</small>
          </p>
          <ul className="bundle-strip" aria-label="محصول‌های ست">
            {bundle.items.map((item) => {
              const photo = validPhoto(item.image);
              return (
                <li key={item.slug} className={item.slug === currentSlug ? "here" : ""}>
                  <span className={`bundle-art${photo ? " has-photo" : ""}`}>
                    {photo ? <Image src={photo} alt="" fill sizes="64px" className="photo" /> : <GarmentArt type={item.category} color={COLORS[item.colors[0]].hex} label={item.name} />}
                  </span>
                  <span className="sr">{item.name}</span>
                </li>
              );
            })}
          </ul>
          <div className="bundle-offer-row">
            <p className="price-row">
              <b className="price">{money(bundle.total)} <small>تومان</small></b>
              <s className="old">{money(bundle.listTotal)}</s>
            </p>
            <Link href={`/bundles#${bundle.slug}`} className="btn ghost sm">دیدن و خرید ست</Link>
          </div>
        </div>
      ))}
    </section>
  );
}
