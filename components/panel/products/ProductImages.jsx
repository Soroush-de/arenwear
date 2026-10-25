"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, ImagePlus, Star, Trash2 } from "lucide-react";
import { compressImage } from "@/lib/panel/compress-image";
import { MAX_PRODUCT_IMAGES } from "@/lib/product-images";
import { fa } from "@/lib/format";

const ACCEPT = "image/jpeg,image/png,image/webp";
const ACCEPTED_TYPE = /^image\/(jpeg|png|webp)$/;
// بارگذاری زیر /panel است چون کوکی نشست کارکنان فقط به همین مسیر ارسال می‌شود.
const UPLOAD_URL = "/panel/api/images";

async function uploadImage(file) {
  const blob = await compressImage(file);
  const body = new FormData();
  body.append("file", blob, "image");

  let response;
  try {
    response = await fetch(UPLOAD_URL, { method: "POST", body });
  } catch {
    throw new Error("اتصال برقرار نشد؛ اینترنت را بررسی کن.");
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) throw new Error(result?.message ?? "بارگذاری انجام نشد.");
  return result.url;
}

let pendingCounter = 0;

/**
 * مدیریت تصویرهای محصول: افزودن چندتایی (انتخاب فایل یا کشیدن و رها کردن)، تصویر اصلی، جابه‌جایی و حذف.
 * onChange یک تابع می‌گیرد (لیست فعلی → لیست جدید) تا بارگذاری‌های هم‌زمان همدیگر را بازنویسی نکنند.
 */
export default function ProductImages({ images, onChange, error, productName, title = "تصاویر محصول", max = MAX_PRODUCT_IMAGES, hint }) {
  const inputRef = useRef(null);
  const [pending, setPending] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const uploadingCount = pending.filter((item) => !item.error).length;
  const room = max - images.length - uploadingCount;

  async function addFiles(fileList) {
    const all = [...fileList];
    const valid = all.filter((file) => ACCEPTED_TYPE.test(file.type));
    const accepted = valid.slice(0, Math.max(0, room));

    const notes = [];
    if (valid.length < all.length) notes.push("فقط JPG، PNG و WebP قبول است.");
    if (accepted.length < valid.length) notes.push(`حداکثر ${fa(max)} تصویر می‌شود گذاشت.`);
    if (notes.length) {
      setAnnouncement(notes.join(" "));
      toast.error(notes.join(" "), { id: "image-limit" });
    }
    if (!accepted.length) return;

    const entries = accepted.map((file) => ({ key: ++pendingCounter, name: file.name, file }));
    setPending((current) => [...current, ...entries.map(({ key, name }) => ({ key, name }))]);

    // یکی‌یکی؛ ترتیب انتخاب فایل‌ها حفظ می‌شود و مرورگر زیر فشار نمی‌رود.
    for (const { key, file } of entries) {
      try {
        const url = await uploadImage(file);
        onChange((list) => (list.includes(url) || list.length >= max ? list : [...list, url]));
        setPending((current) => current.filter((item) => item.key !== key));
        setAnnouncement(`تصویر ${file.name} اضافه شد.`);
      } catch (failure) {
        setPending((current) => current.map((item) => (item.key === key ? { ...item, error: failure.message } : item)));
        setAnnouncement(`بارگذاری ${file.name} انجام نشد.`);
        toast.error(`بارگذاری ${file.name} انجام نشد: ${failure.message}`);
      }
    }
  }

  const dismissPending = (key) => setPending((current) => current.filter((item) => item.key !== key));

  function move(index, delta) {
    const target = index + delta;
    onChange((list) => {
      if (target < 0 || target >= list.length) return list;
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setAnnouncement(`تصویر به جایگاه ${fa(target + 1)} رفت.`);
  }

  function makeMain(index) {
    onChange((list) => [list[index], ...list.filter((_, position) => position !== index)]);
    setAnnouncement("تصویر اصلی عوض شد.");
  }

  function remove(index) {
    onChange((list) => list.filter((_, position) => position !== index));
    setAnnouncement("تصویر حذف شد. برای اعمال روی سایت، محصول را ذخیره کن.");
  }

  const label = productName || "محصول";

  return (
    <fieldset className="pn-field pn-images-field" data-invalid={error ? "true" : undefined}>
      <legend className="pn-field-label">{title}</legend>

      <ul className="pn-images">
        {images.map((src, index) => (
          <li key={src} className="pn-image" data-main={index === 0 ? "true" : undefined}>
            <div className="pn-image-frame">
              <Image src={src} alt={`${label}، تصویر ${fa(index + 1)}`} fill sizes="(max-width: 700px) 45vw, 180px" className="pn-photo" />
              {index === 0 && <span className="pn-image-badge">اصلی</span>}
            </div>
            <div className="pn-image-actions" role="group" aria-label={`تصویر ${fa(index + 1)}`}>
              <button type="button" onClick={() => makeMain(index)} disabled={index === 0} data-main={index === 0 ? "true" : undefined} aria-label={index === 0 ? "تصویر اصلی" : "اصلی کردن"} title={index === 0 ? "تصویر اصلی" : "اصلی کردن"}>
                <Star size={16} fill={index === 0 ? "currentColor" : "none"} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="جابه‌جایی به قبل" title="جابه‌جایی به قبل">
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === images.length - 1} aria-label="جابه‌جایی به بعد" title="جابه‌جایی به بعد">
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => remove(index)} aria-label="حذف تصویر" title="حذف تصویر" data-danger="true">
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}

        {pending.map((item) => (
          <li key={item.key} className="pn-image pn-image-pending" data-failed={item.error ? "true" : undefined}>
            <div className="pn-image-frame">
              {item.error ? (
                <p className="pn-image-failure" role="alert">
                  {item.error}
                </p>
              ) : (
                <>
                  <span className="pn-skel pn-image-skel" aria-hidden="true" />
                  <span className="pn-image-wait">در حال بارگذاری…</span>
                </>
              )}
            </div>
            <div className="pn-image-actions">
              {item.error && (
                <button type="button" onClick={() => dismissPending(item.key)} aria-label="بستن پیام" title="بستن پیام" data-wide="true">
                  بستن
                </button>
              )}
            </div>
          </li>
        ))}

        {room > 0 && (
          <li>
            <button
              type="button"
              className="pn-image-add"
              data-dragging={isDragging ? "true" : undefined}
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                addFiles(event.dataTransfer.files);
              }}
            >
              <ImagePlus size={24} aria-hidden="true" />
              <span>افزودن تصویر</span>
              <small>
                {fa(images.length)} از {fa(max)}
              </small>
            </button>
          </li>
        )}
      </ul>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {error ? (
        <small className="pn-field-error" role="alert">
          {error}
        </small>
      ) : (
        <small className="pn-field-hint">
          {hint ?? "تصویر اول روی کارت محصول و بالای صفحه‌ی محصول دیده می‌شود. JPG، PNG یا WebP؛ تصویر پیش از ارسال خودکار کوچک می‌شود. بعد از تغییر، «ذخیره‌ی تغییرها» را بزن."}
        </small>
      )}
      <p className="pn-visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </fieldset>
  );
}
