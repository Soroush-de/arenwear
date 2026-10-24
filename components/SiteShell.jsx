import { CartProvider } from "@/components/CartProvider";
import { CustomerProvider } from "@/components/CustomerProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import AuthModal from "@/components/AuthModal";
import RunProgress from "@/components/RunProgress";
import { BundleIndexProvider } from "@/components/BundleIndex";

/** چارچوب مشترک صفحه‌های فروشگاه: هدر، فوتر، سبد و ورود مشتری. پنل کارکنان از این استفاده نمی‌کند. */
export default function SiteShell({ children, bundleIndex = {} }) {
  return (
    <BundleIndexProvider index={bundleIndex}>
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
    </BundleIndexProvider>
  );
}
