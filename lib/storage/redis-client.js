// کلاینت کوچک Redis روی REST (Upstash). عمداً بدون وابستگی اضافه نوشته شده تا package-lock دست نخورد.
// متغیرها را Vercel با اتصال Upstash Redis خودش می‌سازد؛ هر دو نام رایج پشتیبانی می‌شود.

function readRedisCredentials() {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function postJson({ url, token }, path, body) {
  const response = await fetch(`${url}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Redis request failed with status ${response.status}`);
  }
  return response.json();
}

function createRedisClient(credentials) {
  async function command(...parts) {
    const { result, error } = await postJson(credentials, "", parts);
    if (error) throw new Error(`Redis command failed: ${error}`);
    return result;
  }

  async function pipeline(commands) {
    const replies = await postJson(credentials, "/pipeline", commands);
    return replies.map(({ result, error }) => {
      if (error) throw new Error(`Redis pipeline failed: ${error}`);
      return result;
    });
  }

  return { command, pipeline };
}

/** اگر Redis تنظیم نشده باشد null برمی‌گرداند و برنامه به حافظه‌ی موقت برمی‌گردد. */
export function getRedisClient() {
  const credentials = readRedisCredentials();
  return credentials ? createRedisClient(credentials) : null;
}
