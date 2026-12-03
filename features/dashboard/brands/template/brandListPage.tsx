"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn, ProductCell } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Plus, Award, Trash2, Pencil, Upload, X } from "lucide-react";
import {
  useBrands,
  useCreateBrand,
  useUpdateBrand,
  useDeleteBrand,
} from "../hooks/useBrands";
import { ApiBrand } from "../api/brandApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { resolveImageUrl } from "@/lib/utils";

export default function BrandListPage() {
  const [showModal, setShowModal] = React.useState(false);
  const [editingBrand, setEditingBrand] = React.useState<ApiBrand | null>(null);
  const [nameEn, setNameEn] = React.useState("");
  const [nameAr, setNameAr] = React.useState("");
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | undefined>(undefined);

  const { data: response, isLoading } = useBrands();
  const brands = response?.items || [];
  const createMutation = useCreateBrand();
  const updateMutation = useUpdateBrand();
  const deleteMutation = useDeleteBrand();

  React.useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleOpenAdd = () => {
    setEditingBrand(null);
    setNameEn("");
    setNameAr("");
    setImageFile(null);
    setPreviewUrl(undefined);
    setShowModal(true);
  };

  const handleOpenEdit = (brand: ApiBrand) => {
    setEditingBrand(brand);
    setNameEn(brand.nameEn || brand.name || "");
    setNameAr(brand.nameAr || "");
    setImageFile(null);
    setPreviewUrl(resolveImageUrl(brand.image));
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = () => {
    if (!nameEn.trim()) return;
    const formData = new FormData();
    formData.append("nameEn", nameEn.trim());
    if (nameAr.trim()) {
      formData.append("nameAr", nameAr.trim());
    }
    if (imageFile) {
      formData.append("image", imageFile);
    }

    if (editingBrand) {
      updateMutation.mutate(
        { id: editingBrand._id, data: formData },
        { onSuccess: () => setShowModal(false) }
      );
    } else {
      createMutation.mutate(formData, {
        onSuccess: () => {
          setNameEn("");
          setNameAr("");
          setImageFile(null);
          setPreviewUrl(undefined);
          setShowModal(false);
        },
      });
    }
  };

  const columns: UniTableColumn<ApiBrand>[] = [
    {
      id: "name",
      header: "BRAND",
      cell: (_, b) => (
        <ProductCell
          image={b.image}
          title={b.nameEn || b.name || "Brand"}
          subtitle={b.nameAr || `ID: ${b._id.slice(-6)}`}
        />
      ),
    },
    {
      id: "created",
      header: "ADDED ON",
      cell: (_, b) => (
        <span className="text-xs text-zinc-500">
          {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "Active"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      className: "w-24 text-right",
      cell: (_, b) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenEdit(b)}
            className="size-8 text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (confirm(`Delete brand "${b.nameEn || b.name}"?`)) {
                deleteMutation.mutate(b._id);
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
        title="Brands"
        description="Manage restaurant partners and supplier brands."
        actions={
          <Button
            onClick={handleOpenAdd}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            New Brand
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full">
        {isLoading ? (
          <LoadingSpinner title="Loading brands..." />
        ) : (
          <UniTable
            data={brands}
            columns={columns}
            enablePagination={false}
            itemLabel="brands"
            emptyMessage={
              <EmptyState
                icon={Award}
                title="No brands found"
                description="Add supplier or partnered brands."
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
                  {editingBrand ? "Edit Brand" : "Add Brand"}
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
                    Brand Name (English) *
                  </label>
                  <Input
                    placeholder="e.g., Take Five Signature, Heinz"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Brand Name (Arabic)
                  </label>
                  <Input
                    placeholder="e.g., تيك فايف سيجنتشر، هاينز"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Brand Logo / Image
                  </label>
                  <div className="flex items-center gap-3">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="Brand preview"
                        className="size-12 rounded-xl object-cover border border-zinc-200 shrink-0"
                      />
                    )}
                    <label className="flex-1 flex items-center justify-center gap-2 h-10 px-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 hover:bg-zinc-100/70 text-xs font-medium text-zinc-600 cursor-pointer">
                      <Upload className="size-4 text-zinc-400" />
                      <span>{imageFile ? imageFile.name : "Upload image file"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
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
                  disabled={isPending || !nameEn.trim()}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isPending
                    ? "Saving..."
                    : editingBrand
                    ? "Save Changes"
                    : "Add Brand"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
