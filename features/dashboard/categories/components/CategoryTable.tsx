"use client";

import * as React from "react";
import UniTable, { UniTableColumn, ProductCell } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { ApiCategory } from "../types/category.types";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Tags } from "lucide-react";
import { useDeleteCategory } from "../hooks/useCategories";

interface CategoryTableProps {
  data: ApiCategory[];
  onEdit: (category: ApiCategory) => void;
}

export function CategoryTable({ data, onEdit }: CategoryTableProps) {
  const deleteMutation = useDeleteCategory();

  const handleDelete = (c: ApiCategory) => {
    const label = c.nameEn || c.name || "this category";
    if (confirm(`Are you sure you want to delete category "${label}"?`)) {
      deleteMutation.mutate(c._id);
    }
  };

  const columns = React.useMemo<UniTableColumn<ApiCategory>[]>(
    () => [
      {
        id: "name",
        header: "CATEGORY NAME",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, c) => (
          <ProductCell
            image={c.image}
            title={c.nameEn || c.name || "Category"}
            subtitle={c.nameAr || `ID: ${c._id.slice(-6)}`}
          />
        ),
      },
      {
        id: "created",
        header: "CREATED AT",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, c) => (
          <span className="text-xs text-zinc-500">
            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "Active"}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        className: "w-24 text-right",
        cell: (_, c) => (
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(c)}
              className="size-8 rounded-lg text-zinc-500 hover:text-zinc-900 cursor-pointer"
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(c)}
              disabled={deleteMutation.isPending}
              className="size-8 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ),
      },
    ],
    [deleteMutation.isPending, onEdit]
  );

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        itemLabel="categories"
        emptyMessage={
          <EmptyState
            icon={Tags}
            title="No categories found"
            description="Create categories like Burgers, Sides, Beverages to organize dishes."
          />
        }
        className="rounded-2xl border-zinc-200/80 shadow-2xs"
      />
    </div>
  );
}
