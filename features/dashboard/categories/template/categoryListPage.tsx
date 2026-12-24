"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { CategoryTable } from "../components/CategoryTable";
import { CategoryDialog } from "../components/CategoryDialog";
import { useCategories } from "../hooks/useCategories";
import { ApiCategory } from "../types/category.types";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";

export default function CategoryListPage() {
  const t = useTranslations("categories");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] =
    React.useState<ApiCategory | null>(null);

  const { data: response, isLoading, isError } = useCategories();
  const categories = response?.items || [];

  const handleOpenAdd = () => {
    setSelectedCategory(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (category: ApiCategory) => {
    setSelectedCategory(category);
    setDialogOpen(true);
  };

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button
            onClick={handleOpenAdd}
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-sm shadow-primary/20"
          >
            <Plus className="size-4 stroke-[2.5]" />
            {t("newCategory")}
          </Button>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full">
        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : isError ? (
          <GlobalError message={t("failed")} />
        ) : (
          <CategoryTable data={categories} onEdit={handleOpenEdit} />
        )}

        <CategoryDialog
          isOpen={dialogOpen}
          category={selectedCategory}
          onClose={() => setDialogOpen(false)}
        />
      </main>
    </div>
  );
}
