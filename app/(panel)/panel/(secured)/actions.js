"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getOrderRepository } from "@/lib/order-store";
import { isOrderStatus } from "@/lib/panel/order-status";
import { parseTrackingCode } from "@/lib/panel/tracking-code";
import { endStaffSession, requireStaffSession, LOGIN_PATH } from "@/lib/staff-auth/session";

export async function signOutAction() {
  await endStaffSession();
  redirect(LOGIN_PATH);
}

/** برای «ارسال‌شده» کد رهگیری الزامی است؛ در وضعیت ارسال‌شده، فقط کد را هم می‌شود اصلاح کرد. */
export async function changeOrderStatusAction(orderId, nextStatus, trackingCode) {
  const session = await requireStaffSession();
  if (!isOrderStatus(nextStatus)) return { ok: false, message: "وضعیت نامعتبر است." };

  const repository = await getOrderRepository();
  const order = await repository.findById(orderId);
  if (!order) return { ok: false, message: "این سفارش دیگر پیدا نمی‌شود." };

  let tracking = order.tracking ?? null;
  if (nextStatus === "shipped") {
    const parsed = parseTrackingCode(trackingCode);
    if (!parsed.ok) return { ok: false, message: parsed.message };
    if (parsed.code !== tracking?.code) tracking = { code: parsed.code, at: new Date().toISOString(), by: session.displayName };
  }

  const isSameStatus = order.status === nextStatus;
  if (isSameStatus && tracking?.code === order.tracking?.code) return { ok: true };

  await repository.save({
    ...order,
    status: nextStatus,
    tracking,
    history: isSameStatus
      ? order.history
      : [...(order.history ?? []), { status: nextStatus, at: new Date().toISOString(), by: session.displayName }],
  });

  revalidatePath("/panel");
  return { ok: true };
}
