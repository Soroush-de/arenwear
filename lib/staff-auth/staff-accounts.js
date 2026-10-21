import { hashPassword } from "./password-hash.mjs";

// نمونه‌ی مقدار STAFF_ACCOUNTS (JSON در یک خط):
// [{"username":"sara","displayName":"سارا احمدی","title":"مسئول سفارش‌ها","passwordHash":"scrypt$…"}]

export const DEVELOPMENT_ACCOUNT_CREDENTIALS = { username: "admin", password: "aren1405" };

const isProduction = () => process.env.NODE_ENV === "production";

const isValidAccount = (account) =>
  ["username", "displayName", "passwordHash"].every(
    (field) => typeof account?.[field] === "string" && account[field],
  );

function parseConfiguredAccounts(rawJson) {
  try {
    const parsed = JSON.parse(rawJson);
    const accounts = Array.isArray(parsed) ? parsed.filter(isValidAccount) : [];
    return accounts.map((account) => ({ ...account, username: account.username.toLowerCase() }));
  } catch {
    console.error("STAFF_ACCOUNTS is not valid JSON.");
    return [];
  }
}

let developmentAccount = null;
const getDevelopmentAccount = () =>
  (developmentAccount ??= {
    username: DEVELOPMENT_ACCOUNT_CREDENTIALS.username,
    displayName: "مدیر آزمایشی",
    title: "حساب توسعه",
    passwordHash: hashPassword(DEVELOPMENT_ACCOUNT_CREDENTIALS.password),
  });

function loadStaffAccounts() {
  const rawJson = process.env.STAFF_ACCOUNTS;
  if (rawJson) return parseConfiguredAccounts(rawJson);
  return isProduction() ? [] : [getDevelopmentAccount()];
}

export const findStaffAccount = (username) =>
  loadStaffAccounts().find((account) => account.username === username) ?? null;

export const isDevelopmentAccountActive = () => !process.env.STAFF_ACCOUNTS && !isProduction();

// برای یکسان‌بودن زمان پاسخ وقتی نام کاربری وجود ندارد (جلوگیری از حدس‌زدن نام‌ها).
let placeholderHash = null;
export const getPlaceholderPasswordHash = () => (placeholderHash ??= hashPassword("placeholder-password"));
