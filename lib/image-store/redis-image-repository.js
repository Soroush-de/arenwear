// همه‌ی تصویرها در یک hash هستند (فیلد = شناسه‌ی محتوا، مقدار = JSON با type و داده‌ی base64).
// شناسه از روی محتوای فایل ساخته می‌شود، پس بارگذاری دوباره‌ی همان عکس یک رکورد می‌ماند.
// وقتی بک‌اند آمد، فقط همین فایل را با ذخیره‌سازی فایل (مثل S3) عوض کنید؛ قرارداد (متدها) ثابت می‌ماند.

const IMAGES_KEY = "aren:images";

export function createRedisImageRepository(redis) {
  return {
    kind: "redis",

    async save({ id, type, data }) {
      await redis.command("HSET", IMAGES_KEY, id, JSON.stringify({ type, data }));
    },

    async find(id) {
      const raw = await redis.command("HGET", IMAGES_KEY, id);
      return raw ? JSON.parse(raw) : null;
    },

    async has(id) {
      return (await redis.command("HEXISTS", IMAGES_KEY, id)) === 1;
    },
  };
}
