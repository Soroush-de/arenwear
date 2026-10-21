"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { SEASON_TAG, isSeason, writeSeason } from "@/lib/site-season";
import { requireStaffSession } from "@/lib/staff-auth/session";

/** تم سایت مشتری را عوض می‌کند و کل سایت را دوباره می‌سازد. */
export async function setSeasonAction(season) {
  await requireStaffSession();
  if (!isSeason(season)) return { ok: false, message: "تم نامعتبر است." };
  try {
    await writeSeason(season);
  } catch {
    return { ok: false, message: "ذخیره نشد؛ اتصال به انبار داده برقرار نیست. دوباره تلاش کن." };
  }
  revalidateTag(SEASON_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}
