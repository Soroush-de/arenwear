"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { findStaffAccount, getPlaceholderPasswordHash } from "@/lib/staff-auth/staff-accounts";
import { verifyPassword } from "@/lib/staff-auth/password-hash.mjs";
import { startStaffSession } from "@/lib/staff-auth/session";
import { isLoginBlocked, recordFailedLogin, clearFailedLogins } from "@/lib/staff-auth/login-rate-limiter";

const MESSAGES = {
  blocked: "تلاش‌های ناموفق زیاد بود. چند دقیقه‌ی دیگر دوباره امتحان کن.",
  invalidCredentials: "نام کاربری یا رمز عبور درست نیست.",
};

async function readClientId() {
  const requestHeaders = await headers();
  return requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() || "unknown-client";
}

export async function signInAction(_previousState, formData) {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const clientId = await readClientId();

  if (await isLoginBlocked(clientId)) return { error: MESSAGES.blocked, username };

  const account = findStaffAccount(username);
  const isPasswordCorrect = verifyPassword(password, account?.passwordHash ?? getPlaceholderPasswordHash());

  if (!account || !isPasswordCorrect) {
    await recordFailedLogin(clientId);
    return { error: MESSAGES.invalidCredentials, username };
  }

  await clearFailedLogins(clientId);
  await startStaffSession(account);
  redirect("/panel");
}
