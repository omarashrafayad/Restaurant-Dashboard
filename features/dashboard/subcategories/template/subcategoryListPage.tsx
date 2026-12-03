"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Plus, FolderTree, Trash2, Pencil, X } from "lucide-react";
import {
  useSubcategories,
  useCreateSubcategory,
  useUpdateSubcategory,
  useDeleteSubcategory,
} from "../hooks/useSubcategories";
import { useCategories } from "@/features/dashboard/categories/hooks/useCategories";
import { ApiSubcategory } from "../api/subcategoryApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";

export default function SubcategoryListPage() {
  const [showModal, setShowModal] = React.useState(false);
  const [editingSubcategory, setEditingSubcategory] = React.useState<ApiSubcategory | null>(null);
  const [nameEn, setNameEn] = React.useState("");
  const [nameAr, setNameAr] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");

  const { data: response, isLoading } = useSubcategories();
  const { data: catResponse } = useCategories();
  const categories = catResponse?.items || [];
  const subcategories = response?.items || [];

  const createMutation = useCreateSubcategory();
  const updateMutation = useUpdateSubcategory();
  const deleteMutation = useDeleteSubcategory();

  const categoryMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c._id, c.nameEn || c.name || "Category");
    }
    return map;
  }, [categories]);

  const handleOpenAdd = () => {
    setEditingSubcategory(null);
    setNameEn("");
    setNameAr("");
    setCategoryId("");
    setShowModal(true);
  };

  const handleOpenEdit = (sub: ApiSubcategory) => {
    setEditingSubcategory(sub);
    setNameEn(sub.nameEn || sub.name || "");
    setNameAr(sub.nameAr || "");
    const catId = typeof sub.category === "object" ? sub.category?._id || "" : sub.category || "";
    setCategoryId(catId);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!nameEn.trim() || !categoryId) return;
    const payload = {
      nameEn: nameEn.trim(),
      ...(nameAr.trim() ? { nameAr: nameAr.trim() } : {}),
      category: categoryId,
    };

    if (editingSubcategory) {
      updateMutation.mutate(
        { id: editingSubcategory._id, data: payload },
        { onSuccess: () => setShowModal(false) }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          setNameEn("");
          setNameAr("");
          setCategoryId("");
          setShowModal(false);
        },
      });
    }
  };

  const columns: UniTableColumn<ApiSubcategory>[] = [
    {
      id: "name",
      header: "SUBCATEGORY NAME",
      cell: (_, s) => (
        <div className="flex flex-col">
          <span className="font-semibold text-sm text-zinc-900">
            {s.nameEn || s.name}
          </span>
          {s.nameAr && <span className="text-xs text-zinc-400">{s.nameAr}</span>}
        </div>
      ),
    },
    {
      id: "category",
      header: "PARENT CATEGORY",
      cell: (_, s) => {
        const catName =
          typeof s.category === "object"
            ? s.category?.nameEn || s.category?.name || "Category"
            : categoryMap.get(s.category || "") || "Category";
        return (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            {catName}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-24 text-right",
      cell: (_, s) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenEdit(s)}
            className="size-8 text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (confirm(`Delete subcategory "${s.nameEn || s.name}"?`)) {
                deleteMutation.mutate(s._id);
              }
            }}
            className="size-8 text-red-500 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Subcategories"
        description="Sub-divide menu categories into sections (e.g. Beef Burgers, Chicken Sandwiches, Shakes)."
        actions={
          <Button
            onClick={handleOpenAdd}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            New Subcategory
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full">
        {isLoading ? (
          <LoadingSpinner title="Loading subcategories..." />
        ) : (
          <UniTable
            data={subcategories}
            columns={columns}
            enablePagination={false}
            itemLabel="subcategories"
            emptyMessage={
              <EmptyState
                icon={FolderTree}
                title="No subcategories found"
                description="Subcategories let you group dishes under main categories."
              />
            }
            className="rounded-2xl border-zinc-200/80 shadow-2xs"
          />
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                <h3 className="font-bold text-base text-zinc-900">
                  {editingSubcategory ? "Edit Subcategory" : "Add Subcategory"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Parent Category *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                  >
                    <option value="">Select a category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.nameEn || c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Subcategory Name (English) *
                  </label>
                  <Input
                    placeholder="e.g., Smoked Beef, Fresh Juices"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Subcategory Name (Arabic)
                  </label>
                  <Input
                    placeholder="e.g., لحم مدخن، عصائر طازجة"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isPending || !nameEn.trim() || !categoryId}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isPending
                    ? "Saving..."
                    : editingSubcategory
                    ? "Save Changes"
                    : "Create"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
