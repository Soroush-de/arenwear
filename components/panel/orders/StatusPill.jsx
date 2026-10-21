import { getOrderStatus } from "@/lib/panel/order-status";

export default function StatusPill({ statusId }) {
  const status = getOrderStatus(statusId);

  return (
    <span className="pn-pill" data-tone={status.tone}>
      {status.label}
    </span>
  );
}
