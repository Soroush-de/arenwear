import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import AuthModal from "@/components/AuthModal";
import { CustomerProvider } from "@/components/CustomerProvider";
import RunProgress from "@/components/RunProgress";

const vazir = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-fa",
  fallback: ["Tahoma", "sans-serif"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const DESC =
  "Aren Wear؛ فروشگاه لباس ورزشی آرن با چهار شعبه در اصفهان. لباس، کفش و اکسسوری برای دویدن، باشگاه، یوگا و هر روز.";

export const metadata = {
  metadataBase: new URL(siteUrl || "http://localhost:3000"),
  title: {
    default: "Aren Wear | فروشگاه لباس ورزشی آرن",
    template: "%s | Aren Wear",
  },
  description: DESC,
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "Aren Wear",
    title: "Aren Wear | MOVE & OUTRUN",
    description: DESC,
  },
};
export const viewport = {
  themeColor: "#0b0b0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={vazir.variable}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        {/* تم ذخیره‌شده را قبل از اولین رنگ‌آمیزی اعمال می‌کند تا چشمک نزند. پیش‌فرض: تیره */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("aren-theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="light"?"#f7f5f0":"#0b0b0c"}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <CartProvider>
          <CustomerProvider>
            <a className="skip-link" href="#content">
              پرش به محتوا
            </a>
            <RunProgress />
            <Header />
            <main id="content">{children}</main>
            <Footer />
            <CartDrawer />
            <AuthModal />
          </CustomerProvider>
        </CartProvider>
      </body>
    </html>
  );
}
