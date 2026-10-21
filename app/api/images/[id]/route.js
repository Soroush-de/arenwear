import { getImageRepository } from "@/lib/image-store";
import { IMAGE_ID_REGEX } from "@/lib/product-images";

// عمومی است (سایت از همین آدرس تصویر را می‌گیرد). شناسه از روی محتوا ساخته می‌شود،
// پس محتوای یک آدرس هیچ‌وقت عوض نمی‌شود و کش دائمی امن است.
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!IMAGE_ID_REGEX.test(id)) return new Response("Not found", { status: 404 });

  const image = await getImageRepository().find(id);
  if (!image) return new Response("Not found", { status: 404 });

  const bytes = Buffer.from(image.data, "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": image.type,
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
