// منطق قیمت‌گذاری مشترک بین فرانت و API (بعداً همین را در بک‌اند نود می‌نویسید).
export const FREE_SHIP = 3000000;
export const SHIP_COST = 120000;
export const EXPRESS_COST = 220000;

export const COUPONS = {
  AREN10: { percent: 10, label: "۱۰٪ تخفیف اولین خرید" },
  RUN5: { percent: 5, label: "۵٪ تخفیف دونده‌ها" },
};

export function calcTotals(items, couponCode, express = false) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const coupon = couponCode ? COUPONS[String(couponCode).toUpperCase()] : null;
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const after = subtotal - discount;
  const free = after >= FREE_SHIP || subtotal === 0;
  const shipping = subtotal === 0 ? 0 : express ? EXPRESS_COST : free ? 0 : SHIP_COST;
  return { subtotal, discount, shipping, total: after + shipping, free, remaining: Math.max(0, FREE_SHIP - after) };
}
