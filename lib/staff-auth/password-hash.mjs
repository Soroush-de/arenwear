// هش رمز با scrypt داخلی Node (بدون وابستگی). قالب ذخیره: scrypt$<salt>$<hash>
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCHEME = "scrypt";
const SALT_BYTES = 16;
const HASH_BYTES = 64;

export function hashPassword(password) {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const hash = scryptSync(password, salt, HASH_BYTES).toString("hex");
  return `${SCHEME}$${salt}$${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [scheme, salt, expectedHex] = String(storedHash).split("$");
  if (scheme !== SCHEME || !salt || !expectedHex) return false;

  const expected = Buffer.from(expectedHex, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(actual, expected);
}
