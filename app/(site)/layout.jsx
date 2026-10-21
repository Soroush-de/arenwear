import "../globals.css";
import "../season.css";
import SiteShell from "@/components/SiteShell";
import SeasonDecor from "@/components/SeasonDecor";
import { getSeason } from "@/lib/site-season";

export default async function SiteLayout({ children }) {
  const season = await getSeason();
  return (
    <>
      <SeasonDecor season={season} />
      <SiteShell>{children}</SiteShell>
    </>
  );
}
