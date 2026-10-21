// فقط در مرورگر. عکس را قبل از ارسال کوچک می‌کند تا از سقف سرور رد شود و بارگذاری سریع باشد:
// بلندترین ضلع حداکثر ۱۶۰۰ پیکسل، فرمت WebP (یا JPEG در مرورگری که WebP نمی‌سازد) و حجم هدف حدود ۴۵۰ کیلوبایت.

const MAX_EDGE = 1600;
const TARGET_BYTES = 450 * 1024;
const QUALITIES = [0.86, 0.78, 0.7, 0.6];
const MAX_SHRINK_ROUNDS = 3;

const canvasToBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

let webpEncodeSupport;
function canEncodeWebp() {
  webpEncodeSupport ??= document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
  return webpEncodeSupport;
}

export async function compressImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("این فایل به‌عنوان تصویر باز نشد.");
  }

  const type = canEncodeWebp() ? "image/webp" : "image/jpeg";
  let scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  let smallest = null;

  try {
    for (let round = 0; round <= MAX_SHRINK_ROUNDS; round++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (type === "image/jpeg") {
        // JPEG شفافیت ندارد؛ بدون پس‌زمینه‌ی سفید، نواحی شفاف PNG سیاه می‌شود.
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of QUALITIES) {
        const blob = await canvasToBlob(canvas, type, quality);
        if (!blob) continue;
        if (!smallest || blob.size < smallest.size) smallest = blob;
        if (blob.size <= TARGET_BYTES) return blob;
      }
      scale *= 0.8;
    }
  } finally {
    bitmap.close?.();
  }

  if (!smallest) throw new Error("کوچک‌کردن تصویر انجام نشد.");
  return smallest; // سرور اگر باز هم از سقفش بزرگ‌تر بود، با پیام مناسب رد می‌کند.
}
