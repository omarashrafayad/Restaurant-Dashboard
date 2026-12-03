"use client";

import Link from "next/link";
import { Pencil, Trash2, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeleteProduct, useUpdateProduct } from "../hooks/useProducts";
import { ApiProduct } from "../types/product.types";

export function ProductRowActions({ product }: { product: ApiProduct }) {
  const deleteMutation = useDeleteProduct();
  const updateMutation = useUpdateProduct();

  const handleToggleAvailable = () => {
    updateMutation.mutate({
      id: product._id,
      data: { isAvailable: !(product.isAvailable !== false) },
    });
  };

  const handleDelete = () => {
    const label = product.nameEn || product.title || "this product";
    if (confirm(`Remove "${label}" from the menu?`)) {
      deleteMutation.mutate(product._id);
    }
  };

  const isAvailable = product.isAvailable !== false;

  return (
    <div className="flex items-center gap-1 justify-end">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleToggleAvailable}
        className={`size-8 rounded-lg ${
          isAvailable
            ? "text-emerald-600 hover:bg-emerald-50"
            : "text-zinc-400 hover:bg-zinc-100"
        } cursor-pointer`}
        title={isAvailable ? "Pause Dish (Out of stock)" : "Activate Dish"}
      >
        <Power className="size-4" />
      </Button>

      <Link href={`/products/${product._id}/edit`}>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
          title="Edit Product"
        >
          <Pencil className="size-4" />
        </Button>
      </Link>

      <Button
        variant="ghost"
        size="icon"
        onClick={handleDelete}
        disabled={deleteMutation.isPending}
        className="size-8 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
        title="Delete"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}
