"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Star, Trash2 } from "lucide-react";
import { useReviews, useOrderReviews, useDeleteReview } from "../hooks/useReviews";
import { ApiReview, ApiOrderReview } from "../api/reviewApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

export default function ReviewsPage() {
  const [tab, setTab] = React.useState<"orders" | "products">("orders");
  const [page, setPage] = React.useState(1);
  const [maxRating, setMaxRating] = React.useState<number | undefined>(undefined);

  const { data: orderRevRes, isLoading: isOrderLoading } = useOrderReviews(page, maxRating);
  const { data: productRevRes, isLoading: isProductLoading } = useReviews(page);
  const deleteMutation = useDeleteReview();

  const productColumns: UniTableColumn<ApiReview>[] = [
    {
      id: "customer",
      header: "CUSTOMER",
      cell: (_, r) => (
        <span className="font-semibold text-sm text-zinc-900">
          {r.user?.name || "Customer"}
        </span>
      ),
    },
    {
      id: "product",
      header: "DISH",
      cell: (_, r) => (
        <span className="text-xs text-zinc-600">
          {r.product?.nameEn || r.product?.title || "Take Five Dish"}
        </span>
      ),
    },
    {
      id: "rating",
      header: "RATING",
      cell: (_, r) => (
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`size-3.5 ${
                i < (r.ratings || 5)
                  ? "fill-amber-400 text-amber-400"
                  : "text-zinc-200"
              }`}
            />
          ))}
          <span className="text-xs font-bold text-zinc-700 ml-1.5">{r.ratings}/5</span>
        </div>
      ),
    },
    {
      id: "comment",
      header: "COMMENT",
      cell: (_, r) => (
        <p className="text-xs text-zinc-600 line-clamp-2 max-w-sm">
          {r.title || "—"}
        </p>
      ),
    },
    {
      id: "actions",
      header: "",
      className: "w-16 text-right",
      cell: (_, r) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (confirm("Delete this customer review?")) {
              deleteMutation.mutate(r._id);
            }
          }}
          className="size-8 text-red-500 hover:bg-red-50 cursor-pointer"
        >
          <Trash2 className="size-4" />
        </Button>
      ),
    },
  ];

  const orderColumns: UniTableColumn<ApiOrderReview>[] = [
    {
      id: "order",
      header: "ORDER #",
      cell: (_, r) => (
        <span className="font-bold text-sm text-zinc-900">
          #{r.orderNumber || r._id.slice(-4)}
        </span>
      ),
    },
    {
      id: "customer",
      header: "CUSTOMER",
      cell: (_, r) => (
        <div>
          <span className="font-semibold text-sm text-zinc-900 block">
            {r.customer?.name || "Customer"}
          </span>
          <span className="text-xs text-zinc-400">{r.customer?.phone || "—"}</span>
        </div>
      ),
    },
    {
      id: "rating",
      header: "RATING",
      cell: (_, r) => (
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`size-3.5 ${
                i < (r.review?.ratings || 5)
                  ? "fill-amber-400 text-amber-400"
                  : "text-zinc-200"
              }`}
            />
          ))}
          <span className="text-xs font-bold text-zinc-700 ml-1.5">
            {r.review?.ratings}/5
          </span>
        </div>
      ),
    },
    {
      id: "comment",
      header: "COMMENT",
      cell: (_, r) => (
        <p className="text-xs text-zinc-600 line-clamp-2 max-w-sm">
          {r.review?.comment || "—"}
        </p>
      ),
    },
    {
      id: "date",
      header: "RATED AT",
      cell: (_, r) => (
        <span className="text-xs text-zinc-500">
          {r.review?.createdAt
            ? new Date(r.review.createdAt).toLocaleDateString()
            : "—"}
        </span>
      ),
    },
  ];

  const isLoading = tab === "orders" ? isOrderLoading : isProductLoading;
  const activeRes = tab === "orders" ? orderRevRes : productRevRes;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Customer Reviews & Ratings"
        description="Monitor order feedback and dish ratings."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant={tab === "orders" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setTab("orders");
                setPage(1);
              }}
              className={`rounded-xl text-xs ${
                tab === "orders" ? "bg-brand-orange text-white" : ""
              }`}
            >
              Order Reviews
            </Button>
            <Button
              variant={tab === "products" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setTab("products");
                setPage(1);
              }}
              className={`rounded-xl text-xs ${
                tab === "products" ? "bg-brand-orange text-white" : ""
              }`}
            >
              Dish Reviews
            </Button>
          </div>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full space-y-4">
        {tab === "orders" && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-600">Filter rating:</span>
            <select
              value={maxRating ?? ""}
              onChange={(e) => {
                setMaxRating(e.target.value ? Number(e.target.value) : undefined);
                setPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-zinc-200 bg-white text-xs"
            >
              <option value="">All Ratings</option>
              <option value="2">2 stars & below (Follow-up)</option>
              <option value="3">3 stars & below</option>
            </select>
          </div>
        )}

        {isLoading ? (
          <LoadingSpinner title="Loading reviews..." />
        ) : tab === "orders" ? (
          <UniTable
            data={orderRevRes?.items || []}
            columns={orderColumns}
            enablePagination={false}
            serverPagination={{
              currentPage: page,
              totalPages: activeRes?.totalPages ?? 1,
              totalItems: activeRes?.totalCount ?? 0,
              onPageChange: (newPage) => setPage(newPage),
            }}
            itemLabel="order reviews"
            emptyMessage={
              <EmptyState
                icon={Star}
                title="No order reviews yet"
                description="Customer ratings will appear once they rate delivered orders."
              />
            }
            className="rounded-2xl border-zinc-200/80 shadow-2xs"
          />
        ) : (
          <UniTable
            data={productRevRes?.items || []}
            columns={productColumns}
            enablePagination={false}
            serverPagination={{
              currentPage: page,
              totalPages: activeRes?.totalPages ?? 1,
              totalItems: activeRes?.totalCount ?? 0,
              onPageChange: (newPage) => setPage(newPage),
            }}
            itemLabel="reviews"
            emptyMessage={
              <EmptyState
                icon={Star}
                title="No dish reviews yet"
                description="Customer dish reviews will appear here."
              />
            }
            className="rounded-2xl border-zinc-200/80 shadow-2xs"
          />
        )}
      </main>
    </div>
  );
}
