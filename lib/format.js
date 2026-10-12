const FA = "۰۱۲۳۴۵۶۷۸۹";
export const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]);
export const money = (n) => fa(String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "٬"));
export const toman = (n) => `${money(n)} تومان`;
