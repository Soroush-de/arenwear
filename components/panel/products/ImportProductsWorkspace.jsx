"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowRight, FileSpreadsheet, Upload, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import { bulkImportProductsAction } from "@/app/(panel)/panel/(secured)/products/actions";
import { parseDelimitedText, groupImportRows } from "@/lib/panel/excel-import";
import { categoryLabel } from "@/lib/products";
import { fa, money } from "@/lib/format";

const GENDER_FA = { men: "مردانه", women: "زنانه", unisex: "یونیسکس" };

export default function ImportProductsWorkspace() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [isSaving, startSaving] = useTransition();
  const [result, setResult] = useState(null);

  const preview = useMemo(() => {
    if (!text.trim()) return null;
    const parsed = parseDelimitedText(text);
    if (parsed.error) return { error: parsed.error, products: [], rows: [] };
    const products = groupImportRows(parsed.rows);
    return { error: null, products, rows: parsed.rows };
  }, [text]);

  function onFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || "");
      // اگر باینری xlsx بود، کاربر را راهنمایی کن
      if (file.name.match(/\.xlsx?$/i) && raw.includes("PK") && !raw.includes(",")) {
        toast.error("فعلاً فایل را از اکسل با Save As → CSV ذخیره کن و همان CSV را آپلود کن.", { id: "import-xlsx", duration: 7000 });
        setText("");
        return;
      }
      setText(raw);
    };
    reader.onerror = () => toast.error("خواندن فایل شکست خورد.");
    reader.readAsText(file, "UTF-8");
  }

  function submit() {
    if (!preview || preview.error || preview.products.length === 0) return;
    startSaving(async () => {
      const res = await bulkImportProductsAction(text);
      if (!res.ok) {
        toast.error(res.message, { id: "bulk-import" });
        return;
      }
      setResult(res);
      const parts = [`${fa(res.created.length)} محصول ساخته شد (همه پنهان از سایت)`];
      if (res.skipped.length) parts.push(`${fa(res.skipped.length)} رد شد`);
      toast.success(parts.join("، ") + ".", { id: "bulk-import", duration: 7000 });
      router.refresh();
    });
  }

  return (
    <div className="pn-page">
      <Link href="/panel/products" className="pn-back">
        <ArrowRight size={16} aria-hidden="true" /> همه‌ی محصول‌ها
      </Link>

      <header className="pn-page-head">
        <h1>ایجاد گروهی با اکسل</h1>
        <p>
          فایل CSV را آپلود کن (از اکسل: Save As → CSV). ستون‌ها: <strong>نام</strong>، <strong>کد</strong>،{" "}
          <strong>قیمت (ریال)</strong>. تاریخ لازم نیست. محصول‌ها به‌صورت <strong>پنهان از سایت</strong> ساخته می‌شوند تا
          بروی روی هرکدام توضیح، تخفیف و عکس بگذاری و بعد منتشر کنی.
        </p>
      </header>

      <section className="pn-card" aria-label="آپلود فایل">
        <div className="pn-import-upload">
          <label className="pn-button" data-variant="ghost" style={{ cursor: "pointer" }}>
            <Upload size={18} aria-hidden="true" />
            انتخاب فایل CSV
            <input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={onFile} hidden />
          </label>
          {fileName && (
            <span className="pn-muted" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <FileSpreadsheet size={16} aria-hidden="true" />
              {fileName}
            </span>
          )}
        </div>

        {/* <label className="pn-field" style={{ marginTop: 16, display: "block" }}>
          <span className="pn-field-label">یا محتوا را اینجا بچسبان (کپی از اکسل)</span>
          <textarea
            className="pn-textarea"
            rows={8}
            dir="ltr"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setResult(null);
            }}
            placeholder={"بادی بگ سه زیپ,Ufree13131,11900000\nبادی فانریپ بندی,BF131-0,8900000"}
            style={{ width: "100%", fontFamily: "ui-monospace, monospace", fontSize: 13 }}
          />
        </label>

        <ul className="pn-import-hints" style={{ marginTop: 12, fontSize: 13, opacity: 0.85, lineHeight: 1.7 }}>
          <li>قیمت در اکسل به <strong>ریال</strong> است؛ سیستم خودکار ÷۱۰ می‌کند و به تومان ذخیره می‌کند (مثلاً ۱۱۹۰۰۰۰۰ → ۱٬۱۹۰٬۰۰۰ تومان).</li>
          <li>ردیف‌های هم‌نام در یک محصول جمع می‌شوند (رنگ/سایز از روی کد حدس زده می‌شود).</li>
          <li>کدهایی مثل <code dir="ltr">Ufree…</code> → سایز یک‌سایز؛ <code dir="ltr">F/M</code> → جنسیت.</li>
          <li>تا وقتی روی «اعمال روی سایت» نزنی چیزی ذخیره نمی‌شود.</li>
        </ul> */}
      </section>

      {preview?.error && (
        <p className="pn-banner" role="alert" style={{ marginTop: 16 }}>
          <AlertCircle size={16} aria-hidden="true" />
          {preview.error}
        </p>
      )}

      {preview && !preview.error && preview.products.length > 0 && (
        <section className="pn-card" style={{ marginTop: 16 }} aria-label="پیش‌نمایش">
          <header className="pn-head-row" style={{ marginBottom: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18 }}>
                پیش‌نمایش: {fa(preview.products.length)} محصول از {fa(preview.rows.length)} ردیف
              </h2>
              <p className="pn-muted" style={{ margin: "4px 0 0" }}>
                همه با وضعیت «پنهان از سایت» ذخیره می‌شوند.
              </p>
            </div>
            <button type="button" className="pn-button" disabled={isSaving} onClick={submit}>
              {isSaving ? "در حال ذخیره…" : "اعمال روی سایت"}
            </button>
          </header>

          <div className="pn-table-scroll">
            <table className="pn-table">
              <thead>
                <tr>
                  <th>نام</th>
                  <th>دسته</th>
                  <th>جنسیت</th>
                  <th>سایزها</th>
                  <th>رنگ‌ها</th>
                  <th>قیمت</th>
                  <th>تعداد SKU</th>
                  <th>slug پیشنهادی</th>
                </tr>
              </thead>
              <tbody>
                {preview.products.map((p) => (
                  <tr key={p.slug + p.name}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{categoryLabel(p.category)}</td>
                    <td>{GENDER_FA[p.gender] || p.gender}</td>
                    <td dir="ltr">{p.sizes.join(", ")}</td>
                    <td dir="ltr">{p.colors.join(", ")}</td>
                    <td>
                      <strong>{money(p.price)}</strong>
                      <small> تومان</small>
                      {p._importMeta?.priceMin !== p._importMeta?.priceMax && (
                        <div className="pn-muted" style={{ fontSize: 11 }}>
                          بازه {money(p._importMeta.priceMin)}–{money(p._importMeta.priceMax)}
                        </div>
                      )}
                    </td>
                    <td>{fa(p._importMeta?.skuCount ?? 1)}</td>
                    <td dir="ltr" style={{ fontSize: 12 }}>
                      {p.slug}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {result?.ok && (
        <section className="pn-card" style={{ marginTop: 16 }} aria-label="نتیجه">
          <h2 style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18 }}>
            <CheckCircle2 size={20} aria-hidden="true" />
            {fa(result.created.length)} محصول ساخته شد
          </h2>
          <p className="pn-muted">الان در لیست محصول‌ها با فیلتر «پنهان» می‌بینی. روی هرکدام برو توضیح و عکس بگذار، بعد «نمایش در سایت» را روشن کن.</p>
          <ul style={{ listStyle: "none", padding: 0, margin: "12px 0 0", display: "grid", gap: 8 }}>
            {result.created.map((p) => (
              <li key={p.slug} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                <span>
                  <strong>{p.name}</strong>
                  <span className="pn-muted" style={{ marginInlineStart: 8 }}>
                    {money(p.price)} تومان
                  </span>
                </span>
                <Link href={`/panel/products/${p.slug}`} className="pn-button" data-variant="ghost" style={{ fontSize: 13 }}>
                  ویرایش
                  <ExternalLink size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          {result.skipped?.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <strong>رد شده‌ها:</strong>
              <ul>
                {result.skipped.map((s, i) => (
                  <li key={i}>
                    {s.name}: {s.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div style={{ marginTop: 16 }}>
            <Link href="/panel/products" className="pn-button">
              رفتن به لیست محصول‌ها
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
