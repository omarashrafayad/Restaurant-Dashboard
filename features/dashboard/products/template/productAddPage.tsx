"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useCreateProduct } from "../hooks/useProducts";
import { ProductForm } from "../components/ProductForm";

export default function ProductAddPage() {
  const router = useRouter();
  const createMutation = useCreateProduct();

  const handleCreate = (formData: FormData) => {
    createMutation.mutate(formData, {
      onSuccess: () => {
        router.push("/products");
      },
    });
  };

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Add New Product"
        description="Create a new dish or item in the Take Five restaurant menu."
        actions={
          <Link href="/products">
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1">
              <ChevronLeft className="size-4" />
              Cancel & Back
            </Button>
          </Link>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-4xl w-full">
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs">
          <ProductForm
            isSubmitting={createMutation.isPending}
            submitLabel="Save Product"
            submittingLabel="Saving Dish..."
            onSubmitFormData={handleCreate}
            onCancel={() => router.push("/products")}
          />
        </div>
      </main>
    </div>
  );
}
