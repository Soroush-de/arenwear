import { Printer } from "lucide-react";

/** لینک چاپ فاکتور؛ موبایل فقط آیکون، دسکتاپ آیکون و متن. در تب جدید باز می‌شود و پنجره‌ی چاپ را خودش می‌آورد. */
export default function PrintInvoiceLink({ code }) {
  return (
    <a className="pn-print-btn" href={`/panel/invoice/${encodeURIComponent(code)}?print=1`} target="_blank" rel="noopener" aria-label={`چاپ فاکتور ${code}`} title="چاپ فاکتور">
      <Printer size={18} aria-hidden="true" />
      <span>چاپ فاکتور</span>
    </a>
  );
}
