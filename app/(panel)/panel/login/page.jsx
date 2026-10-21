import { redirect } from "next/navigation";
import LoginForm from "@/components/panel/LoginForm";
import { getStaffSession } from "@/lib/staff-auth/session";
import { isDevelopmentAccountActive, DEVELOPMENT_ACCOUNT_CREDENTIALS } from "@/lib/staff-auth/staff-accounts";

export const metadata = { title: "ورود کارکنان" };

export default async function PanelLoginPage() {
  if (await getStaffSession()) redirect("/panel");

  const developmentHint = isDevelopmentAccountActive() ? DEVELOPMENT_ACCOUNT_CREDENTIALS : null;
  return <LoginForm developmentHint={developmentHint} />;
}
