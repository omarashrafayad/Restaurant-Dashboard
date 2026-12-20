"use client";

import * as React from "react";
import UniTable, { UniTableColumn, ProductCell } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { ProductRowActions } from "./ProductRowActions";
import { ApiProduct } from "../types/product.types";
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
  const columns = React.useMemo<UniTableColumn<ApiProduct>[]>(
    () => [
      {
        id: "product",
        header: "DISH / PRODUCT",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const title = p.nameEn || p.title || "Untitled";
          const desc = p.descriptionEn || p.description;
          const subtitle =
            p.nameAr ||
            p.titleAr ||
            (desc ? desc.slice(0, 45) + (desc.length > 45 ? "..." : "") : undefined);
          return <ProductCell image={p.imageCover} title={title} subtitle={subtitle} />;
        },
      },
      {
        id: "category",
        header: "CATEGORY",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const categoryName =
            typeof p.category === "object"
              ? p.category?.nameEn || p.category?.name || "Category"
              : "Category";
          return (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700">
              {categoryName}
            </span>
          );
        },
      },
      {
        id: "price",
        header: "PRICE",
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
                    <span className="text-brand-orange">{effective} EGP</span>
                    <span className="text-xs line-through text-zinc-400 font-normal">
                      {p.price} EGP
                    </span>
                  </div>
                ) : (
                  `${p.price} EGP`
                )}
              </span>
              {p.activePromotion && (
                <span className="text-[11px] text-emerald-600 font-medium">
                  -{p.activePromotion.discountPercentage}% promo
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "addons",
        header: "ADDONS / SOLD",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, p) => {
          const addonsCount = p.addons?.length || 0;
          return (
            <div className="flex flex-col text-xs">
              <span className="text-zinc-700 font-medium">
                {addonsCount > 0 ? `${addonsCount} extra${addonsCount > 1 ? "s" : ""}` : "No extras"}
              </span>
              <span className="text-[11px] text-zinc-400">{p.sold ?? 0} sold</span>
            </div>
          );
        },
      },
      {
        id: "availability",
        header: "STATUS",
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
                {isAvailable ? "Available" : "Unavailable"}
              </span>
              {p.new && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                  NEW
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        className: "w-28 text-right",
        cell: (_, p) => <ProductRowActions product={p} />,
      },
    ],
    []
  );

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        serverPagination={serverPagination}
        pageSize={pageSize}
        itemLabel="products"
        emptyMessage={
          <EmptyState
            icon={UtensilsCrossed}
            title="No products found"
            description="No menu items found matching the current search filters."
            actionLabel="Add Dish"
            actionHref="/products/add"
          />
        }
        className="rounded-2xl border-zinc-200/80 shadow-2xs"
      />
    </div>
  );
}
