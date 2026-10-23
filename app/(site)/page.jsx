import Link from "next/link";
import ClothHero from "@/components/ClothHero";
import ProductCard from "@/components/ProductCard";
import GarmentArt from "@/components/GarmentArt";
import Reveal from "@/components/Reveal";
import Branches from "@/components/Branches";
import Dial from "@/components/Dial";
import { ACTIVITIES } from "@/lib/products";
import { listPublishedProducts } from "@/lib/product-store";
import { site } from "@/lib/site";
import { fa } from "@/lib/format";
import LogoShape from "@/components/LogoShape";
import JsonLd from "@/components/JsonLd";
import { organizationJsonLd } from "@/lib/seo";
import { getSeason } from "@/lib/site-season";

const HERO_BADGE = { halloween: "ویژه‌ی هالووین", blackfriday: "بلک فرایدی", daughter: "ویژه‌ی روز دختر" };
const HERO_LINE = {
  halloween: "این هالووین از هیچ‌چیز نترس؛ جز تمام شدن سایزت.",
  daughter: "روز دختر مبارک! یه هدیه‌ی خوشگل برای دخترِ قصه، یا برای خودت.",
};
const SALE_LABEL = { daughter: "هدیه‌های روز دختر" };

export const metadata = { alternates: { canonical: "/" } };

const ACT_ART = {
  run: ["shoes", "#e0212f"],
  gym: ["tshirt", "#17171a"],
  yoga: ["leggings", "#6d7556"],
  daily: ["hoodie", "#8b8d92"],
};

export default async function Home() {
  const products = await listPublishedProducts();
  const season = await getSeason();
  const fresh = products.filter((p) => p.tag === "new");
  const best = products
    .filter((p) => p.tag === "best" || p.tag === "sale")
    .slice(0, 4);
  const spot = products.find((p) => p.slug === "seamless-legging-women");

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <section className="hero" aria-label="Aren Wear">
        <ClothHero />
        <div className="hero-shade" />
        <div className="hero-in">
          <p className="hero-season" data-in style={{ "--i": 0 }}>
            {HERO_BADGE[season] ?? "کالکشن پاییز ۱۴۰۵"}
          </p>
          <h1 className="hero-title" aria-label="Aren Wear" data-in style={{ "--i": 1 }}>
            <LogoShape />
          </h1>
          <p className="hero-slogan" data-in style={{ "--i": 2 }}>
            {site.tagline}
          </p>
          <p className="hero-line" data-in style={{ "--i": 3 }}>
            {HERO_LINE[season] ?? "لباسی که با تو می‌دود، نه جلوی تو را می‌گیرد."}
          </p>
          <div className="hero-cta" data-in style={{ "--i": 4 }}>
            <Link href="/shop" className="btn">
              شروع خرید
            </Link>
            <Link href="/shop?sale=1" className="btn ghost">
              {SALE_LABEL[season] ?? "حراج پاییزه"}
            </Link>
          </div>
        </div>
        <ul
          className="hero-acts"
          aria-label="خرید بر اساس فعالیت"
          data-in
          style={{ "--i": 5 }}
        >
          {ACTIVITIES.map((a) => (
            <li key={a.id}>
              <Link href={`/shop?activity=${a.id}`}>{a.label}</Link>
            </li>
          ))}
        </ul>
        <p className="hero-hint" aria-hidden="true">
          پارچه را بکش
        </p>
      </section>

      <div className="ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i}>
              {season === "daughter" ? (
                <>
                  HAPPY DAUGHTER&rsquo;S DAY <i>&hearts;</i>{" "}
                </>
              ) : (
                <>
                  MOVE &amp; OUTRUN <i>/</i>{" "}
                </>
              )}
            </span>
          ))}
        </div>
      </div>

      <section className="section" aria-labelledby="act-t">
        <Reveal className="sec-head">
          <p className="eyebrow">امروز چی تو برنامه‌ست؟</p>
          <h2 id="act-t">خرید بر اساس حرکت</h2>
        </Reveal>
        <ul className="acts">
          {ACTIVITIES.map((a) => {
            const [type, color] = ACT_ART[a.id];
            const n = products.filter((p) => p.activity.includes(a.id)).length;
            return (
              <Reveal as="li" key={a.id}>
                <Link href={`/shop?activity=${a.id}`} className="act">
                  <span className="act-art">
                    <GarmentArt type={type} color={color} label={a.label} />
                  </span>
                  <span className="act-txt">
                    <b>{a.label}</b>
                    <small>{a.hint}</small>
                  </span>
                  <span className="act-n">{fa(n)} محصول</span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </section>

      <section className="section tight" aria-labelledby="new-t">
        <Reveal className="sec-head row">
          <div>
            <p className="eyebrow">تازه از راه رسیده</p>
            <h2 id="new-t">جدیدترین‌ها</h2>
          </div>
          <Link href="/shop?sort=new" className="textlink">
            همه‌ی جدیدها
          </Link>
        </Reveal>
        <div className="rail" role="list">
          {fresh.map((p) => (
            <div role="listitem" key={p.id}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>

      {spot && (
        <section className="spot" aria-labelledby="spot-t">
          <Reveal className="spot-in">
            <div className="spot-txt">
              <p className="eyebrow">انتخاب این هفته</p>
              <h2 id="spot-t">{spot.name}</h2>
              <p className="muted">{spot.desc}</p>
              <div className="dials">
                <Dial label="کشسانی" value={spot.stats[0]} />
                <Dial label="تنفس‌پذیری" value={spot.stats[1]} />
                <Dial label="سبکی" value={spot.stats[2]} />
              </div>
              <Link href={`/product/${spot.slug}`} className="btn">
                دیدن محصول
              </Link>
            </div>
            <div className="spot-art">
              <span aria-hidden="true"><LogoShape /></span>
              <GarmentArt
                type={spot.category}
                color="#17171a"
                label={spot.name}
              />
            </div>
          </Reveal>
        </section>
      )}

      <section className="section tight" aria-labelledby="best-t">
        <Reveal className="sec-head row">
          <div>
            <p className="eyebrow">پرفروش‌ها و فرصت‌ها</p>
            <h2 id="best-t">انتخاب دونده‌ها</h2>
          </div>
          <Link href="/shop" className="textlink">
            دیدن همه
          </Link>
        </Reveal>
        <div className="grid">
          {best.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <Branches />
    </>
  );
}
