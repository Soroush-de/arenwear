import { Truck, Zap } from "lucide-react";
import { getShippingMethod } from "@/lib/panel/shipping-methods";

export default function ShippingBadge({ methodId }) {
  const method = getShippingMethod(methodId);
  const Icon = method.id === "express" ? Zap : Truck;

  return (
    <span className="pn-ship" data-express={method.id === "express" ? "true" : undefined}>
      <Icon size={14} aria-hidden="true" />
      {method.label}
    </span>
  );
}
