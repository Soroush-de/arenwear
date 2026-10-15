"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@heroui/react";
import { ArrowLeft, Check, TriangleAlert } from "lucide-react";
import FilterSelect from "./FilterSelect";
import { ORDER_STATUSES, getNextStatus, getOrderStatus } from "@/lib/panel/order-status";
import { changeOrderStatusAction } from "@/app/(panel)/panel/(secured)/actions";

const STATUS_OPTIONS = ORDER_STATUSES.map(({ id, label }) => ({ id, label }));

export default function OrderStatusEditor({ orderId, currentStatus }) {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [feedback, setFeedback] = useState(null);
  const [isSaving, startSaving] = useTransition();

  // وقتی سرور وضعیت تازه را برگرداند یا سفارش عوض شود، انتخاب با آن هماهنگ می‌شود.
  useEffect(() => setSelectedStatus(currentStatus), [orderId, currentStatus]);
  useEffect(() => setFeedback(null), [orderId]);

  const nextStatus = getNextStatus(currentStatus);

  function saveStatus(statusId) {
    startSaving(async () => {
      const result = await changeOrderStatusAction(orderId, statusId);
      setFeedback(result.ok ? { isError: false, text: "وضعیت سفارش به‌روز شد." } : { isError: true, text: result.message });
    });
  }

  return (
    <div className="pn-status-editor">
      {nextStatus && (
        <Button variant="primary" fullWidth isDisabled={isSaving} onPress={() => saveStatus(nextStatus)}>
          <ArrowLeft size={18} aria-hidden="true" />
          انتقال به «{getOrderStatus(nextStatus).label}»
        </Button>
      )}

      <div className="pn-status-editor-row">
        <FilterSelect
          label="تغییر وضعیت"
          value={selectedStatus}
          options={STATUS_OPTIONS}
          onChange={setSelectedStatus}
        />
        <Button
          variant="secondary"
          isDisabled={isSaving || selectedStatus === currentStatus}
          onPress={() => saveStatus(selectedStatus)}
        >
          {isSaving ? "در حال ثبت…" : "ثبت"}
        </Button>
      </div>

      {feedback && (
        <p className="pn-feedback" data-error={feedback.isError ? "true" : undefined} role="status">
          {feedback.isError ? <TriangleAlert size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
          {feedback.text}
        </p>
      )}
    </div>
  );
}
