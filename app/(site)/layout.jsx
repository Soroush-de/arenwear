import "../globals.css";
import "../bundles.css";
import "../photos.css";
import "../season.css";
import SiteShell from "@/components/SiteShell";
import SeasonDecor from "@/components/SeasonDecor";
import { getSeason } from "@/lib/site-season";
import { getBundleIndex } from "@/lib/bundle-store";

export default async function SiteLayout({ children }) {
  const [season, bundleIndex] = await Promise.all([getSeason(), getBundleIndex()]);
  return (
    <>
      <SeasonDecor season={season} />
      <SiteShell bundleIndex={bundleIndex}>{children}</SiteShell>
    </>
  );
}
