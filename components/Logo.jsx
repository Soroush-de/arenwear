export default function Logo({ className = "" }) {
  return (
    <span className={`logo ${className}`} aria-label="Aren Wear">
      <span aria-hidden="true">AREN</span>
    </span>
  );
}
