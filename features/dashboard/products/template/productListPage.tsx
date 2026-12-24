"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductStats } from "../components/ProductStats";
import { ProductFilters, ProductFilterState } from "../components/ProductFilters";
import { ProductTable } from "../components/ProductTable";
import { useProducts } from "../hooks/useProducts";
import { useCategories } from "@/features/dashboard/categories/hooks/useCategories";
import { useDebounce } from "@/hooks/useDebounce";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";

const initialFilters: ProductFilterState = {
  keyword: "",
  category: "all",
  available: "all",
};

export default function ProductListPage() {
  const router = useRouter();
  const t = useTranslations("products");
  const [filters, setFilters] = React.useState<ProductFilterState>(initialFilters);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const debouncedKeyword = useDebounce(filters.keyword, 400);

  const handleFilterChange = (updated: Partial<ProductFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updated }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  const { data: categoriesResponse } = useCategories();
  const categories = categoriesResponse?.items || [];

  const { data: productsResponse, isLoading, isError } = useProducts({
    page,
    limit: pageSize,
    keyword: debouncedKeyword,
    category: filters.category,
    available:
      filters.available === "all" ? undefined : filters.available === "true",
    sort: "-createdAt",
  });

  const products = productsResponse?.items || [];
  const totalCount = productsResponse?.totalCount ?? 0;
  const totalPages = productsResponse?.totalPages ?? 1;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader title={t("title")} description={t("description")} />

      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6 max-w-7xl w-full">
        <ProductStats
          totalCount={totalCount}
          onAddProduct={() => router.push("/products/add")}
        />

        <ProductFilters
          filters={filters}
          categories={categories}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
        />

        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : isError ? (
          <GlobalError />
        ) : (
          <ProductTable
            data={products}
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
