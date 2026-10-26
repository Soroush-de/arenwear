import "./panel.css";
import PanelToaster from "@/components/panel/PanelToaster";
import PanelLocale from "@/components/panel/PanelLocale";

export const metadata = {
  title: { default: "پنل کارکنان آرن", template: "%s | پنل آرن" },
  robots: { index: false, follow: false },
};

export default function PanelRootLayout({ children }) {
  return (
    <div className="pn-root" dir="rtl">
      <PanelLocale>{children}</PanelLocale>
      <PanelToaster />
    </div>
  );
}
