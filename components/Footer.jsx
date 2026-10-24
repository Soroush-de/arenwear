import Link from "next/link";
import Logo from "./Logo";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-grid">
        <div>
          <Logo />
          <p className="foot-slogan">{site.tagline}</p>
          <p className="muted">{site.title}</p>
        </div>
        <nav aria-label="فوتر">
          <h4>فروشگاه</h4>
          <Link href="/shop?gender=men">مردانه</Link>
          <Link href="/shop?gender=women">زنانه</Link>
          <Link href="/shop?category=shoes">کفش</Link>
          <Link href="/bundles">ست‌ها</Link>
          <Link href="/shop?sale=1">حراج</Link>
        </nav>
        <nav aria-label="خدمات">
          <h4>خدمات</h4>
          <Link href="/account">پیگیری سفارش</Link>
          <Link href="/stores">شعبه‌ها</Link>
          <Link href="/cart">سبد خرید</Link>
        </nav>
        <nav aria-label="راهنما">
          <h4>راهنما</h4>
          <Link href="/faq">سؤالات متداول</Link>
          <Link href="/shipping">ارسال و پرداخت</Link>
          <Link href="/returns">تعویض و بازگشت</Link>
          <Link href="/terms">قوانین و مقررات</Link>
          <Link href="/privacy">حریم خصوصی</Link>
          <Link href="/about">درباره‌ی ما</Link>
          <Link href="/contact">تماس با ما</Link>
        </nav>
        <div>
          <h4>تماس</h4>
          <a href={`tel:${site.phone.tel}`} dir="ltr" className="foot-phone">{site.phone.display}</a>
          <p className="muted">ارسال به سراسر ایران</p>
        </div>
      </div>
      <p className="foot-copy">© ۱۴۰۵ Aren Wear · همه‌ی حقوق محفوظ است</p>
    </footer>
  );
}
