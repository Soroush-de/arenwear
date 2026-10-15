import { toEn } from "./format";

export const ORDERS_KEY = "aren-orders-v1";

export const ordersOfMobile = (orders, mobile) =>
  orders.filter((order) => toEn(order.customer?.mobile?.trim() || "") === mobile);
