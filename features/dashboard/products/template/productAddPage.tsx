"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useCreateProduct } from "../hooks/useProducts";
import { ProductForm } from "../components/ProductForm";

export default function ProductAddPage() {
  const router = useRouter();
  const t = useTranslations("products");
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
        title={t("addTitle")}
        description={t("addDescription")}
        actions={
          <Link href="/products">
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1">
              <ChevronLeft className="size-4 rtl:rotate-180" />
              {t("cancelAndBack")}
            </Button>
          </Link>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 w-full">
        <ProductForm
          isSubmitting={createMutation.isPending}
          submitLabel={t("saveProduct")}
          submittingLabel={t("savingDish")}
          onSubmitFormData={handleCreate}
          onCancel={() => router.push("/products")}
        />
      </main>
    </div>
  );
}
