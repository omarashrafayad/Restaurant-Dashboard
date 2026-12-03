"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useProduct, useUpdateProduct } from "../hooks/useProducts";
import { ProductForm } from "../components/ProductForm";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";

export default function ProductEditPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params?.id as string;

  const { data: product, isLoading: isProductLoading, isError } = useProduct(productId);
  const updateMutation = useUpdateProduct();

  if (isProductLoading) return <LoadingSpinner title="Loading product..." />;
  if (isError || !product) return <GlobalError message="Product not found" />;

  const handleUpdate = (formData: FormData) => {
    updateMutation.mutate(
      { id: productId, data: formData },
      {
        onSuccess: () => {
          router.push("/products");
        },
      }
    );
  };

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={`Edit ${product.nameEn || product.title || "Product"}`}
        description="Update pricing, stock availability, images, or descriptions."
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
            initialProduct={product}
            isSubmitting={updateMutation.isPending}
            submitLabel="Save Changes"
            submittingLabel="Saving Changes..."
            onSubmitFormData={handleUpdate}
            onCancel={() => router.push("/products")}
          />
        </div>
      </main>
    </div>
  );
}
