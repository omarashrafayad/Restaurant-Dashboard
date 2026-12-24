"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrderStats } from "../components/OrderStats";
import { OrderFilters, OrderFilterState } from "../components/OrderFilters";
import { OrderTable } from "../components/OrderTable";
import { useOrders } from "../hooks/useOrders";
import { useDebounce } from "@/hooks/useDebounce";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";

const initialFilters: OrderFilterState = {
  keyword: "",
  status: "all",
  scope: "all",
  date: "",
};

export default function OrderListPage() {
  const t = useTranslations("orders");
  const [filters, setFilters] = React.useState<OrderFilterState>(initialFilters);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const debouncedKeyword = useDebounce(filters.keyword, 400);

  const handleFilterChange = (updated: Partial<OrderFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updated }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  const { data: ordersResponse, isLoading, isError } = useOrders({
    page,
    limit: pageSize,
    keyword: debouncedKeyword,
    status: filters.status,
    scope: filters.scope === "all" ? undefined : filters.scope,
    date: filters.date || undefined,
    sort: "-createdAt",
  });

  const orders = ordersResponse?.items || [];
  const totalCount = ordersResponse?.totalCount ?? 0;
  const totalPages = ordersResponse?.totalPages ?? 1;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader title={t("title")} description={t("description")} />

      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6 max-w-7xl w-full">
        <OrderStats totalCount={totalCount} />

        <OrderFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
        />

        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : isError ? (
          <GlobalError />
        ) : (
          <OrderTable
            data={orders}
            pageSize={pageSize}
            serverPagination={{
              currentPage: page,
              totalPages,
              totalItems: totalCount,
              onPageChange: (newPage) => setPage(newPage),
              pageSizeOptions: [10, 20, 50],
              onPageSizeChange: (newSize) => {
                setPageSize(newSize);
                setPage(1);
              },
            }}
          />
        )}
      </main>
    </div>
  );
}
