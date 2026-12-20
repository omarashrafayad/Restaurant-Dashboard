"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import UniTable, { UniTableColumn, ProductCell } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { ProductRowActions } from "./ProductRowActions";
import { ApiProduct } from "../types/product.types";
import { pickLocalized } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { UtensilsCrossed } from "lucide-react";

export interface ProductTableProps {
  data: ApiProduct[];
  serverPagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    pageSizeOptions?: number[];
    onPageSizeChange?: (pageSize: number) => void;
  };
  pageSize?: number;
}

export function ProductTable({ data, serverPagination, pageSize }: ProductTableProps) {
  const locale = useLocale();
  const t = useTranslations("products");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const columns = React.useMemo<UniTableColumn<ApiProduct>[]>(
    () => [
      {
        id: "product",
        header: t("table.dishProduct"),
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const title = pickLocalized(
            locale,
            p.nameEn || p.title,
            p.nameAr || p.titleAr,
            "Untitled"
          );
          const secondaryName =
            locale === "ar" ? p.nameEn || p.title : p.nameAr || p.titleAr;
          const desc = pickLocalized(
            locale,
            p.descriptionEn || p.description,
            p.descriptionAr
          );
          const subtitle =
            secondaryName && secondaryName !== title
              ? secondaryName
              : desc
              ? desc.slice(0, 45) + (desc.length > 45 ? "..." : "")
              : undefined;
          return <ProductCell image={p.imageCover} title={title} subtitle={subtitle} />;
        },
      },
      {
        id: "category",
        header: t("table.category"),
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const categoryName =
            typeof p.category === "object"
              ? pickLocalized(
                  locale,
                  p.category?.nameEn || p.category?.name,
                  p.category?.nameAr,
                  "—"
                )
              : "—";
          return (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700">
              {categoryName}
            </span>
          );
        },
      },
      {
        id: "price",
        header: t("table.price"),
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const effective =
            typeof p.finalPrice === "number"
              ? p.finalPrice
              : p.priceAfterDiscount && p.priceAfterDiscount < p.price
              ? p.priceAfterDiscount
              : p.price;
          const hasDiscount = effective < p.price;

          return (
            <div className="flex flex-col">
              <span className="text-sm font-bold text-zinc-900">
                {hasDiscount ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-brand-orange">
                      {effective} {currency}
                    </span>
                    <span className="text-xs line-through text-zinc-400 font-normal">
                      {p.price} {currency}
                    </span>
                  </div>
                ) : (
                  `${p.price} ${currency}`
                )}
              </span>
              {p.activePromotion && (
                <span className="text-[11px] text-emerald-600 font-medium">
                  {t("table.promoBadge", {
                    percent: p.activePromotion.discountPercentage ?? 0,
                  })}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "addons",
        header: t("table.addonsSold"),
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const addonsCount = p.addons?.length || 0;
          return (
            <div className="flex flex-col text-xs">
              <span className="text-zinc-700 font-medium">
                {addonsCount > 0
                  ? t("table.extrasCount", { count: addonsCount })
                  : t("table.noExtras")}
              </span>
              <span className="text-[11px] text-zinc-400">
                {t("table.soldCount", { count: p.sold ?? 0 })}
              </span>
            </div>
          );
        },
      },
      {
        id: "availability",
        header: t("table.status"),
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const isAvailable = p.isAvailable !== false;
          return (
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
                  isAvailable
                    ? "text-emerald-700 bg-emerald-50 border-emerald-200/60"
                    : "text-zinc-600 bg-zinc-100 border-zinc-200"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    isAvailable ? "bg-emerald-500" : "bg-zinc-400"
                  )}
                />
                {isAvailable ? tCommon("available") : tCommon("unavailable")}
              </span>
              {p.new && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                  {t("table.newBadge")}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        className: "w-28 text-end",
        cell: (_, p) => <ProductRowActions product={p} />,
      },
    ],
    [locale, t, tCommon, currency]
  );

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        serverPagination={serverPagination}
        pageSize={pageSize}
        itemLabel={t("itemLabel")}
        emptyMessage={
          <EmptyState
            icon={UtensilsCrossed}
            title={t("table.emptyTitle")}
            description={t("table.emptyDescription")}
            actionLabel={t("table.addDishAction")}
            actionHref="/products/add"
          />
        }
        className="rounded-2xl border-zinc-200/80 shadow-2xs"
      />
    </div>
  );
}
