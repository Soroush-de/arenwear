export const ORDER_STATUSES = [
  { id: "registered", label: "ثبت‌شده", tone: "info" },
  { id: "processing", label: "در حال آماده‌سازی", tone: "warning" },
  { id: "shipped", label: "ارسال‌شده", tone: "violet" },
  { id: "delivered", label: "تحویل‌شده", tone: "success" },
  { id: "cancelled", label: "لغوشده", tone: "danger" },
];

export const ORDER_STATUS_IDS = ORDER_STATUSES.map((status) => status.id);

export const isOrderStatus = (value) => ORDER_STATUS_IDS.includes(value);

export const getOrderStatus = (statusId) =>
  ORDER_STATUSES.find((status) => status.id === statusId) ?? ORDER_STATUSES[0];

const NEXT_STATUS_BY_STATUS = {
  registered: "processing",
  processing: "shipped",
  shipped: "delivered",
};

/** گام منطقیِ بعد در مسیر سفارش؛ برای وضعیت‌های پایانی undefined برمی‌گرداند. */
export const getNextStatus = (statusId) => NEXT_STATUS_BY_STATUS[statusId];
