"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useProduct, useUpdateProduct } from "../hooks/useProducts";
import { ProductForm } from "../components/ProductForm";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import { pickLocalized } from "@/i18n/config";

export default function ProductEditPage() {
  const router = useRouter();
  const params = useParams();
  const locale = useLocale();
  const t = useTranslations("products");
  const tCommon = useTranslations("common");
  const productId = params?.id as string;

  const { data: product, isLoading: isProductLoading, isError } = useProduct(productId);
  const updateMutation = useUpdateProduct();

  if (isProductLoading) return <LoadingSpinner title={t("loadingSingle")} />;
  if (isError || !product) return <GlobalError message={t("notFound")} />;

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

  const displayName = pickLocalized(
    locale,
    product.nameEn || product.title,
    product.nameAr || product.titleAr,
    "Product"
  );

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("editTitle", { name: displayName })}
        description={t("editDescription")}
        actions={
          <Link href="/products">
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1">
              <ChevronLeft className="size-4 rtl:rotate-180" />
              {t("cancelAndBack")}
            </Button>
          </Link>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-4xl w-full">
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs">
          <ProductForm
            initialProduct={product}
            isSubmitting={updateMutation.isPending}
            submitLabel={tCommon("saveChanges")}
            submittingLabel={t("savingChanges")}
            onSubmitFormData={handleUpdate}
            onCancel={() => router.push("/products")}
          />
        </div>
      </main>
    </div>
  );
}
