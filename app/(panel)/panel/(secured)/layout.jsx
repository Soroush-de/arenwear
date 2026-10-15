import PanelShell from "@/components/panel/PanelShell";
import { requireStaffSession } from "@/lib/staff-auth/session";

export default async function SecuredPanelLayout({ children }) {
  const session = await requireStaffSession();
  return <PanelShell session={session}>{children}</PanelShell>;
}
