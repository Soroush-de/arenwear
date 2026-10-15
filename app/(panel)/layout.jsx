import "./panel.css";

export const metadata = {
  title: { default: "پنل کارکنان آرن", template: "%s | پنل آرن" },
  robots: { index: false, follow: false },
};

export default function PanelRootLayout({ children }) {
  return <div className="pn-root">{children}</div>;
}
