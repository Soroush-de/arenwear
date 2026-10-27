import { requireStaffSession } from "@/lib/staff-auth/session";

export const metadata = { title: "چاپ فاکتور", robots: { index: false, follow: false } };

// صفحه‌های چاپی بدون قاب پنل (نوار بالا و منو) ولی فقط برای کارکنان واردشده.
export default async function PrintLayout({ children }) {
  await requireStaffSession();
  return children;
}
