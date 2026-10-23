import localFont from "next/font/local";
import { getSeason } from "@/lib/site-season";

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
  twitter: { card: "summary_large_image" },
};
export const viewport = {
  themeColor: "#0b0b0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }) {
  const season = await getSeason();
  return (
    <html
      lang="fa"
      dir="rtl"
      className={vazir.variable}
      data-theme={season === "daughter" ? "light" : "dark"}
      data-season={season}
      suppressHydrationWarning
    >
      <head>
        {/* تم ذخیره‌شده را قبل از اولین رنگ‌آمیزی اعمال می‌کند تا چشمک نزند. پیش‌فرض: تیره */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(${season === "halloween" || season === "daughter"}){var k="aren-intro-${season}";sessionStorage.getItem(k)?document.documentElement.dataset.hwSeen="1":sessionStorage.setItem(k,"1")}}catch(e){}try{var t=localStorage.getItem("aren-theme");if(${season !== "daughter"}&&(t==="light"||t==="dark")){document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="light"?"#f7f5f0":"#0b0b0c"}}catch(e){}`
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
