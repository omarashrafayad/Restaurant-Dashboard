"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Star, Trash2 } from "lucide-react";
import {
  useReviews,
  useOrderReviews,
  useDeleteReview,
} from "../hooks/useReviews";
import { ApiReview, ApiOrderReview } from "../api/reviewApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { AppSelect } from "@/components/shared/UniSelect";

export default function ReviewsPage() {
  const locale = useLocale();
  const t = useTranslations("reviews");
  const tCommon = useTranslations("common");

  const [tab, setTab] = React.useState<"orders" | "products">("orders");
  const [page, setPage] = React.useState(1);
  const [maxRating, setMaxRating] = React.useState<number | undefined>(
    undefined
  );

  const { data: orderRevRes, isLoading: isOrderLoading } = useOrderReviews(
    page,
    maxRating
  );
  const { data: productRevRes, isLoading: isProductLoading } = useReviews(page);
  const deleteMutation = useDeleteReview();

  const productColumns: UniTableColumn<ApiReview>[] = [
    {
      id: "customer",
      header: t("table.customer"),
      cell: (_, r) => (
        <span className="font-bold text-sm text-stone-900">
          {r.user?.name || tCommon("roles.user")}
        </span>
      ),
    },
    {
      id: "product",
      header: t("table.dish"),
      cell: (_, r) => (
        <span className="text-xs font-medium text-stone-600">
          {r.product?.nameEn || r.product?.title || "—"}
        </span>
      ),
    },
    {
      id: "rating",
      header: t("table.rating"),
      cell: (_, r) => (
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`size-3.5 ${
                i < (r.ratings || 5)
                  ? "fill-brand-gold text-brand-gold"
                  : "text-stone-200"
              }`}
            />
          ))}
          <span className="text-xs font-bold text-stone-700 ms-1.5">
            {r.ratings}/5
          </span>
        </div>
      ),
    },
    {
      id: "comment",
      header: t("table.comment"),
      cell: (_, r) => (
        <p className="text-xs text-stone-600 line-clamp-2 max-w-sm whitespace-normal">
          {r.title || "—"}
        </p>
      ),
    },
    {
      id: "actions",
      header: "",
      className: "w-16 text-end",
      cell: (_, r) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (confirm(t("table.deleteConfirm"))) {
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
      header: t("table.order"),
      cell: (_, r) => (
        <span className="font-extrabold text-sm text-primary">
          #{r.orderNumber || r._id.slice(-4)}
        </span>
      ),
    },
    {
      id: "customer",
      header: t("table.customer"),
      cell: (_, r) => (
        <div>
          <span className="font-bold text-sm text-stone-900 block">
            {r.customer?.name || tCommon("roles.user")}
          </span>
          <span className="text-xs text-stone-400" dir="ltr">
            {r.customer?.phone || "—"}
          </span>
        </div>
      ),
    },
    {
      id: "rating",
      header: t("table.rating"),
      cell: (_, r) => (
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`size-3.5 ${
                i < (r.review?.ratings || 5)
                  ? "fill-brand-gold text-brand-gold"
                  : "text-stone-200"
              }`}
            />
          ))}
          <span className="text-xs font-bold text-stone-700 ms-1.5">
            {r.review?.ratings}/5
          </span>
        </div>
      ),
    },
    {
      id: "comment",
      header: t("table.comment"),
      cell: (_, r) => (
        <p className="text-xs text-stone-600 line-clamp-2 max-w-sm whitespace-normal">
          {r.review?.comment || "—"}
        </p>
      ),
    },
    {
      id: "date",
      header: t("table.ratedAt"),
      cell: (_, r) => (
        <span className="text-xs text-stone-500">
          {r.review?.createdAt
            ? new Date(r.review.createdAt).toLocaleDateString(
                locale === "ar" ? "ar-EG" : undefined
              )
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
        title={t("title")}
        description={t("description")}
        actions={
          <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl w-full sm:w-auto">
            <Button
              variant={tab === "orders" ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                setTab("orders");
                setPage(1);
              }}
              className={`flex-1 sm:flex-initial rounded-lg text-xs cursor-pointer ${
                tab === "orders"
                  ? "bg-primary text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {t("orderReviewsTab")}
            </Button>
            <Button
              variant={tab === "products" ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                setTab("products");
                setPage(1);
              }}
              className={`flex-1 sm:flex-initial rounded-lg text-xs cursor-pointer ${
                tab === "products"
                  ? "bg-primary text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {t("dishReviewsTab")}
            </Button>
          </div>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full space-y-4">
        {tab === "orders" && (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold text-stone-600">
              {t("filterRating")}
            </span>
            <AppSelect
              value={maxRating ? String(maxRating) : "all"}
              onValueChange={(val) => {
                setMaxRating(val && val !== "all" ? Number(val) : undefined);
                setPage(1);
              }}
              size="sm"
              options={[
                { value: "all", label: t("allRatings") },
                { value: "2", label: t("twoStarsBelow") },
                { value: "3", label: t("threeStarsBelow") },
              ]}
              className="w-56"
            />
          </div>
        )}

        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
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
            itemLabel={t("orderItemLabel")}
            emptyMessage={
              <EmptyState
                icon={Star}
                title={t("table.emptyOrdersTitle")}
                description={t("table.emptyOrdersDesc")}
              />
            }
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
            itemLabel={t("dishItemLabel")}
            emptyMessage={
              <EmptyState
                icon={Star}
                title={t("table.emptyDishesTitle")}
                description={t("table.emptyDishesDesc")}
              />
            }
          />
        )}
      </main>
    </div>
  );
}
