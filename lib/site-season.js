import { unstable_cache } from "next/cache";
import { getRedisClient } from "@/lib/storage/redis-client";

// تم مناسبتی سایت مشتری. پنل آن را عوض می‌کند و تا تغییر بعدی در Redis می‌ماند
// (بدون Redis فقط در حافظه‌ی همین پردازش؛ مثل بقیه‌ی انبارها).
export const SEASONS = ["normal", "halloween", "blackfriday", "daughter"];
export const isSeason = (value) => SEASONS.includes(value);
export const SEASON_TAG = "site-season";

const KEY = "aren:site-season";
const redis = getRedisClient();
const memory = (globalThis.__arenSeason ??= { value: "normal" });

/** مقدار تازه، بدون کش؛ برای پنل. هر خطایی یعنی سایت عادی. */
export async function readSeason() {
  try {
    const value = redis ? await redis.command("GET", KEY) : memory.value;
    return isSeason(value) ? value : "normal";
  } catch {
    return "normal";
  }
}

/** برای سایت: کش‌شده تا صفحه‌ها ایستا بمانند؛ با revalidateTag(SEASON_TAG) تازه می‌شود. */
export const getSeason = unstable_cache(readSeason, ["site-season"], { tags: [SEASON_TAG] });

export async function writeSeason(season) {
  if (redis) await redis.command("SET", KEY, season);
  else memory.value = season;
}
