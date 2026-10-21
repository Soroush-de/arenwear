import SeasonSwitcher from "@/components/panel/theme/SeasonSwitcher";
import { readSeason } from "@/lib/site-season";

export const metadata = { title: "تم سایت" };

export default async function PanelThemePage() {
  return <SeasonSwitcher current={await readSeason()} />;
}
