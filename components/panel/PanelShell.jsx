import { ExternalLink, LogOut } from "lucide-react";
import LogoShape from "@/components/LogoShape";
import PanelNav from "./PanelNav";
import PanelThemeToggle from "./PanelThemeToggle";
import { signOutAction } from "@/app/(panel)/panel/(secured)/actions";

const getInitial = (displayName) => Array.from(displayName.trim())[0] ?? "؟";

export default function PanelShell({ session, children }) {
  return (
    <>
      <header className="pn-topbar">
        <div className="pn-topbar-inner">
          <a href="/panel" className="pn-brand" aria-label="پنل کارکنان آرن">
            <LogoShape className="pn-brand-logo" />
            <span className="pn-brand-tag">پنل کارکنان</span>
          </a>

          <div className="pn-topbar-actions">
            {/* لینک معمولی (نه Link) تا بین پنل و سایت بارگذاری کامل شود و استایل‌ها قاطی نشوند */}
            <a href="/" className="pn-topbar-link" aria-label="مشاهده‌ی سایت">
              <ExternalLink size={16} aria-hidden="true" />
              <span className="pn-topbar-link-text">مشاهده‌ی سایت</span>
            </a>

            <PanelThemeToggle />

            <div className="pn-user">
              <span className="pn-avatar" aria-hidden="true">
                {getInitial(session.displayName)}
              </span>
              <span className="pn-user-text">
                <strong>{session.displayName}</strong>
                {session.title && <small>{session.title}</small>}
              </span>
            </div>

            <form action={signOutAction}>
              <button type="submit" className="pn-icon-button" aria-label="خروج از پنل">
                <LogOut size={18} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <PanelNav />

      <main className="pn-main">{children}</main>
    </>
  );
}
