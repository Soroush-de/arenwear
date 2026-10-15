export const SHIPPING_METHODS = [
  { id: "standard", label: "ارسال عادی" },
  { id: "express", label: "ارسال اکسپرس" },
];

export const getShippingMethod = (methodId) =>
  SHIPPING_METHODS.find((method) => method.id === methodId) ?? SHIPPING_METHODS[0];
