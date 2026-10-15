"use client";

import { Database, SearchX } from "lucide-react";
import { Button } from "@heroui/react";
import OrdersStats from "./OrdersStats";
import StatusTabs from "./StatusTabs";
import OrderFilters from "./OrderFilters";
import OrdersTable from "./OrdersTable";
import OrderCardList from "./OrderCardList";
import OrdersPagination from "./OrdersPagination";
import OrderDrawer from "./OrderDrawer";
import { useOrderFilters } from "./use-order-filters";
import { countActiveFilters } from "@/lib/panel/order-filters";

const TABLE_ANCHOR_ID = "pn-orders-anchor";

function EmptyState({ hasActiveFilters, onReset }) {
  return (
    <div className="pn-empty">
      <span className="pn-empty-icon">
        <SearchX size={28} aria-hidden="true" />
      </span>
      <h2>{hasActiveFilters ? "سفارشی با این فیلترها پیدا نشد" : "هنوز سفارشی ثبت نشده"}</h2>
      <p>
        {hasActiveFilters
          ? "فیلترها را کم‌تر کن یا بازه‌ی تاریخ را بازتر بگیر."
          : "وقتی مشتری‌ها خرید کنند، سفارش‌ها همین‌جا ظاهر می‌شوند."}
      </p>
      {hasActiveFilters && (
        <Button variant="secondary" onPress={onReset}>
          پاک‌کردن فیلترها
        </Button>
      )}
    </div>
  );
}

export default function OrdersWorkspace({
  pageOrders,
  linkedOrder,
  pagination,
  summary,
  statusCounts,
  statusTotalCount,
  cities,
  storageKind,
}) {
  const { filters, isPending, updateFilters, resetFilters, openOrder, closeOrder } = useOrderFilters();
  const activeFilterCount = countActiveFilters(filters);

  const selectedOrder =
    pageOrders.find((order) => order.id === filters.orderId) ??
    (linkedOrder?.id === filters.orderId ? linkedOrder : null);

  function changePage(page) {
    updateFilters({ page }, { keepPage: true });
    document.getElementById(TABLE_ANCHOR_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <h1>سفارش‌ها</h1>
        <p>سفارش‌های فروشگاه آرن را اینجا ببین، فیلتر کن و وضعیتشان را پیگیری کن.</p>
      </header>

      {storageKind === "memory" && (
        <p className="pn-banner" role="status">
          <Database size={16} aria-hidden="true" />
          Redis وصل نیست؛ سفارش‌ها فعلاً در حافظه‌ی موقت می‌مانند و با ری‌استارت پاک می‌شوند.
        </p>
      )}

      <OrdersStats summary={summary} />

      <OrderFilters
        filters={filters}
        cities={cities}
        activeFilterCount={activeFilterCount}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      <StatusTabs
        selectedStatus={filters.status}
        statusCounts={statusCounts}
        totalCount={statusTotalCount}
        onSelect={(status) => updateFilters({ status })}
      />

      <section id={TABLE_ANCHOR_ID} className="pn-card pn-results" data-pending={isPending ? "true" : undefined}>
        {pagination.total === 0 ? (
          <EmptyState hasActiveFilters={activeFilterCount > 0} onReset={resetFilters} />
        ) : (
          <>
            <div className="pn-results-desktop">
              <OrdersTable orders={pageOrders} selectedOrderId={filters.orderId} onOpenOrder={openOrder} />
            </div>
            <div className="pn-results-mobile">
              <OrderCardList orders={pageOrders} selectedOrderId={filters.orderId} onOpenOrder={openOrder} />
            </div>
            <OrdersPagination
              pagination={pagination}
              onPageChange={changePage}
              onPageSizeChange={(pageSize) => updateFilters({ pageSize })}
            />
          </>
        )}
      </section>

      <OrderDrawer order={selectedOrder} onClose={closeOrder} />
    </div>
  );
}
