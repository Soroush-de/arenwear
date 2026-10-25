"use client";

// قطعه‌های کوچک مشترک بین لیست و فرم محصول.
import Image from "next/image";
import GarmentArt from "@/components/GarmentArt";
import { COLORS } from "@/lib/products";
import { allPhotos, coverFor } from "@/lib/product-images";
import { fa } from "@/lib/format";

/** تصویر کوچک محصول: عکس اصلی اگر باشد، وگرنه گرافیک SVG. */
export function ProductThumb({ product }) {
  const photo = coverFor(product, product.colors?.[0]) ?? allPhotos(product)[0];
  if (photo) {
    return (
      <span className="pn-thumb pn-has-photo" aria-hidden="true">
        <Image src={photo} alt="" fill sizes="52px" className="pn-photo" />
      </span>
    );
  }
  const color = COLORS[product.colors[0]]?.hex ?? "#17171a";
  return (
    <span className="pn-thumb" aria-hidden="true">
      <GarmentArt type={product.category} color={color} />
    </span>
  );
}

/** خلاصه‌ی موجودی از روی سایزهای ناموجود. */
export function StockPill({ product }) {
  const soldOutCount = product.soldOut.length;
  const isAllSoldOut = soldOutCount >= product.sizes.length;
  const tone = isAllSoldOut ? "danger" : soldOutCount > 0 ? "warning" : "success";
  const label = isAllSoldOut ? "ناموجود" : soldOutCount > 0 ? `${fa(soldOutCount)} سایز ناموجود` : "همه‌ی سایزها موجود";
  return (
    <span className="pn-pill" data-tone={tone}>
      {label}
    </span>
  );
}

/** کلید روشن/خاموش دسترس‌پذیر (role=switch). */
export function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className="pn-switch"
      onClick={(event) => {
        event.stopPropagation();
        onChange(!checked);
      }}
    >
      <span className="pn-switch-thumb" />
    </button>
  );
}
