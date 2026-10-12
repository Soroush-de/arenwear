# Aren Wear — فروشگاه آنلاین (نسخه‌ی نمایشی)

Next.js 15 + React 19 + three.js. دیتا فیک است، ولی ساختار طوری است که بعداً بک‌اند نود را به آن وصل کنید.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## صفحه‌ها
| مسیر | کار |
|---|---|
| `/` | هیرو (بدون اسکرول‌جکینگ)، خرید بر اساس فعالیت، جدیدها، انتخاب هفته، شعبه‌ها |
| `/shop` | فیلتر (جنسیت، فعالیت، دسته، سایز، رنگ، قیمت، تخفیف) و مرتب‌سازی؛ روی موبایل bottom-sheet |
| `/product/[slug]` | گالری، رنگ، سایز، راهنمای سایز، نوار خرید چسبان موبایل |
| `/cart`، `/checkout`، `/order/[id]` | سبد، تسویه (اعتبارسنجی فارسی/لاتین)، تأییدیه |
| `/account` | سفارش‌ها و علاقه‌مندی‌ها |
| `/stores` | شعبه‌ها |

## وصل کردن بک‌اند (بعداً)
- `lib/products.js`: دیتا و توابع `getProduct`, `filterProducts`؛ با دیتابیس عوض شود.
- `app/api/products`, `app/api/orders`, `app/api/coupon`: همین قرارداد JSON را در Node پیاده کنید و فرانت دست نمی‌خورد.
- `app/api/orders/route.js`: قیمت سمت سرور دوباره حساب می‌شود؛ محل اتصال درگاه پرداخت همین‌جاست.
- `lib/pricing.js`: قانون ارسال رایگان و کد تخفیف (`AREN10`, `RUN5`).
- سبد و علاقه‌مندی در localStorage ذخیره می‌شود (`components/CartProvider.jsx`).

## عکس محصولات
فعلاً تصویرهای گرافیکی SVG هستند (`components/GarmentArt.jsx`). برای عکس واقعی، در `ProductCard.jsx` و `ProductView.jsx` به‌جای `GarmentArt` از `next/image` استفاده کنید.
