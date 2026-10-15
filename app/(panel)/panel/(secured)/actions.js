"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getOrderRepository } from "@/lib/order-store";
import { isOrderStatus } from "@/lib/panel/order-status";
import { endStaffSession, requireStaffSession, LOGIN_PATH } from "@/lib/staff-auth/session";

export async function signOutAction() {
  await endStaffSession();
  redirect(LOGIN_PATH);
}

export async function changeOrderStatusAction(orderId, nextStatus) {
  const session = await requireStaffSession();
  if (!isOrderStatus(nextStatus)) return { ok: false, message: "وضعیت نامعتبر است." };

  const repository = await getOrderRepository();
  const order = await repository.findById(orderId);
  if (!order) return { ok: false, message: "این سفارش دیگر پیدا نمی‌شود." };
  if (order.status === nextStatus) return { ok: true };

  await repository.save({
    ...order,
    status: nextStatus,
    history: [
      ...(order.history ?? []),
      { status: nextStatus, at: new Date().toISOString(), by: session.displayName },
    ],
  });

  revalidatePath("/panel");
  return { ok: true };
}
