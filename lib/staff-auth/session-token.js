import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_LIFETIME_SECONDS = 12 * 60 * 60;

const DEVELOPMENT_SECRET = "aren-development-session-secret-not-for-production";
const MINIMUM_SECRET_LENGTH = 32;

function getSigningSecret() {
  const secret = process.env.STAFF_SESSION_SECRET;
  if (secret && secret.length >= MINIMUM_SECRET_LENGTH) return secret;
  if (process.env.NODE_ENV !== "production") return DEVELOPMENT_SECRET;
  throw new Error(`STAFF_SESSION_SECRET must be set to at least ${MINIMUM_SECRET_LENGTH} characters.`);
}

const sign = (encodedPayload) =>
  createHmac("sha256", getSigningSecret()).update(encodedPayload).digest("base64url");

/** توکن = payload (base64url) + نقطه + امضای HMAC. چیزی در سرور ذخیره نمی‌شود. */
export function createSessionToken(account, nowMs = Date.now()) {
  const payload = {
    username: account.username,
    displayName: account.displayName,
    title: account.title ?? "",
    expiresAtMs: nowMs + SESSION_LIFETIME_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encodedPayload}.${sign(encodedPayload)}`;
}

/** اگر توکن دست‌کاری یا منقضی شده باشد null برمی‌گرداند. */
export function readSessionToken(token, nowMs = Date.now()) {
  const [encodedPayload, signature] = String(token).split(".");
  if (!encodedPayload || !signature) return null;

  const expectedSignature = Buffer.from(sign(encodedPayload));
  const receivedSignature = Buffer.from(signature);
  const isAuthentic =
    expectedSignature.length === receivedSignature.length &&
    timingSafeEqual(expectedSignature, receivedSignature);
  if (!isAuthentic) return null;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
    return payload.expiresAtMs > nowMs ? payload : null;
  } catch {
    return null;
  }
}
