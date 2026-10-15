import LogoShape from "./LogoShape";

export default function Logo({ className = "" }) {
  return (
    <span className={`logo ${className}`} aria-label="Aren Wear">
      <LogoShape />
    </span>
  );
}
