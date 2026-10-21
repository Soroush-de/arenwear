import { notFound } from "next/navigation";
import LegalPage from "@/components/LegalPage";
import { LEGAL_PAGES, LEGAL_SLUGS, isPageReady } from "@/lib/legal-pages";

// صفحه‌های اعتماد و حقوقی (درباره‌ی ما، تماس، سؤالات متداول، ارسال و پرداخت، تعویض و بازگشت، قوانین، حریم خصوصی).
// هر آدرس دیگری 404 می‌شود.
export const dynamicParams = false;

export const generateStaticParams = () => LEGAL_SLUGS.map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug];
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/${slug}` },
    // تا جای خالی دارد ایندکس نشود.
    robots: isPageReady(page) ? undefined : { index: false, follow: true },
  };
}

export default async function InfoPage({ params }) {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug];
  if (!page) notFound();
  return <LegalPage page={page} />;
}
