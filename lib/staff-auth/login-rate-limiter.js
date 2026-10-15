import { getRedisClient } from "@/lib/storage/redis-client";

const MAX_FAILED_ATTEMPTS = 6;
const WINDOW_SECONDS = 10 * 60;

const redis = getRedisClient();
const memoryAttempts = (globalThis.__arenLoginAttempts ??= new Map());

const attemptsKey = (clientId) => `aren:login-attempts:${clientId}`;

async function readAttemptCount(clientId) {
  if (redis) return Number(await redis.command("GET", attemptsKey(clientId))) || 0;
  const entry = memoryAttempts.get(clientId);
  return entry && entry.expiresAtMs > Date.now() ? entry.count : 0;
}

export async function isLoginBlocked(clientId) {
  return (await readAttemptCount(clientId)) >= MAX_FAILED_ATTEMPTS;
}

export async function recordFailedLogin(clientId) {
  if (redis) {
    const count = await redis.command("INCR", attemptsKey(clientId));
    if (count === 1) await redis.command("EXPIRE", attemptsKey(clientId), WINDOW_SECONDS);
    return;
  }
  const count = (await readAttemptCount(clientId)) + 1;
  memoryAttempts.set(clientId, { count, expiresAtMs: Date.now() + WINDOW_SECONDS * 1000 });
}

export async function clearFailedLogins(clientId) {
  if (redis) await redis.command("DEL", attemptsKey(clientId));
  else memoryAttempts.delete(clientId);
}
