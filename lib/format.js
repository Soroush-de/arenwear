const FA = "۰۱۲۳۴۵۶۷۸۹";
export const MOBILE = /^09\d{9}$/;
export const toEn = (s) =>
  s
    .replace(/[۰-۹]/g, (d) => FA.indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
export const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]);
export const money = (n) => fa(String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "٬"));
export const toman = (n) => `${money(n)} تومان`;
