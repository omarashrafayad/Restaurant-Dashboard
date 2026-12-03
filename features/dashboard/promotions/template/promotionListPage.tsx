"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Plus, Percent, Trash2, Zap, Pencil, Upload, X } from "lucide-react";
import {
  usePromotions,
  useCreatePromotion,
  useUpdatePromotion,
  useQuickApplyDiscount,
  useQuickRemoveDiscount,
  useDeletePromotion,
} from "../hooks/usePromotions";
import { ApiPromotion, CreatePromotionPayload } from "../api/promotionApi";
import { useCategories } from "@/features/dashboard/categories/hooks/useCategories";
import { useProducts } from "@/features/dashboard/products/hooks/useProducts";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { resolveImageUrl } from "@/lib/utils";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function PromotionListPage() {
  const [showModal, setShowModal] = React.useState(false);
  const [editingPromo, setEditingPromo] = React.useState<ApiPromotion | null>(null);
  const [showQuickModal, setShowQuickModal] = React.useState(false);

  const [titleEn, setTitleEn] = React.useState("");
  const [titleAr, setTitleAr] = React.useState("");
  const [descriptionEn, setDescriptionEn] = React.useState("");
  const [descriptionAr, setDescriptionAr] = React.useState("");
  const [discountPercentage, setDiscountPercentage] = React.useState(20);
  const [target, setTarget] = React.useState<"all" | "category" | "products">("all");
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = React.useState<string[]>([]);
  const [daysOfWeek, setDaysOfWeek] = React.useState<number[]>([]);
  const [startTime, setStartTime] = React.useState("");
  const [endTime, setEndTime] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [notifyCustomers, setNotifyCustomers] = React.useState(true);
  const [bannerFile, setBannerFile] = React.useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = React.useState<string | undefined>(undefined);

  // Quick discount modal state
  const [quickPercentage, setQuickPercentage] = React.useState(15);
  const [quickTarget, setQuickTarget] = React.useState<"all" | "category" | "products">("all");
  const [quickCategoryId, setQuickCategoryId] = React.useState("");
  const [quickTitle, setQuickTitle] = React.useState("");

  const { data: response, isLoading } = usePromotions();
  const { data: categoriesRes } = useCategories();
  const { data: productsRes } = useProducts({ limit: 100 });
  const promotions = response?.items || [];
  const categories = categoriesRes?.items || [];
  const products = productsRes?.items || [];

  const createMutation = useCreatePromotion();
  const updateMutation = useUpdatePromotion();
  const quickApplyMutation = useQuickApplyDiscount();
  const quickRemoveMutation = useQuickRemoveDiscount();
  const deleteMutation = useDeletePromotion();

  React.useEffect(() => {
    return () => {
      if (bannerPreview?.startsWith("blob:")) URL.revokeObjectURL(bannerPreview);
    };
  }, [bannerPreview]);

  const toDateInput = (iso?: string) => (iso ? iso.slice(0, 10) : "");

  const handleOpenAdd = () => {
    setEditingPromo(null);
    setTitleEn("");
    setTitleAr("");
    setDescriptionEn("");
    setDescriptionAr("");
    setDiscountPercentage(20);
    setTarget("all");
    setSelectedCategories([]);
    setSelectedProducts([]);
    setDaysOfWeek([]);
    setStartTime("");
    setEndTime("");
    setStartDate("");
    setEndDate("");
    setIsActive(true);
    setNotifyCustomers(true);
    setBannerFile(null);
    setBannerPreview(undefined);
    setShowModal(true);
  };

  const handleOpenEdit = (p: ApiPromotion) => {
    setEditingPromo(p);
    setTitleEn(p.titleEn || p.title || "");
    setTitleAr(p.titleAr || "");
    setDescriptionEn(p.descriptionEn || p.description || "");
    setDescriptionAr(p.descriptionAr || "");
    setDiscountPercentage(p.discountPercentage || 20);
    setTarget(p.target || "all");
    setSelectedCategories(
      (p.categories || []).map((c) => (typeof c === "string" ? c : c._id))
    );
    setSelectedProducts(
      (p.products || []).map((pr) => (typeof pr === "string" ? pr : pr._id))
    );
    setDaysOfWeek(p.daysOfWeek || []);
    setStartTime(p.startTime || "");
    setEndTime(p.endTime || "");
    setStartDate(toDateInput(p.startDate));
    setEndDate(toDateInput(p.endDate));
    setIsActive(p.isActive !== false);
    setNotifyCustomers(p.notifyCustomers !== false);
    setBannerFile(null);
    setBannerPreview(resolveImageUrl(p.banner));
    setShowModal(true);
  };

  const toggleItem = <T,>(list: T[], item: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSave = () => {
    if (!titleEn.trim()) return;

    const payload: CreatePromotionPayload = {
      titleEn: titleEn.trim(),
      ...(titleAr.trim() ? { titleAr: titleAr.trim() } : {}),
      ...(descriptionEn.trim() ? { descriptionEn: descriptionEn.trim() } : {}),
      ...(descriptionAr.trim() ? { descriptionAr: descriptionAr.trim() } : {}),
      discountPercentage: Number(discountPercentage),
      target,
      ...(target === "category" ? { categories: selectedCategories } : {}),
      ...(target === "products" ? { products: selectedProducts } : {}),
      ...(daysOfWeek.length > 0 ? { daysOfWeek } : {}),
      ...(startTime ? { startTime } : {}),
      ...(endTime ? { endTime } : {}),
      ...(startDate ? { startDate: new Date(`${startDate}T00:00:00.000Z`).toISOString() } : {}),
      ...(endDate ? { endDate: new Date(`${endDate}T23:59:59.000Z`).toISOString() } : {}),
      isActive,
      notifyCustomers,
    };

    if (editingPromo) {
      updateMutation.mutate(
        { id: editingPromo._id, data: payload, bannerFile },
        { onSuccess: () => setShowModal(false) }
      );
    } else {
      createMutation.mutate(
        { data: payload, bannerFile },
        { onSuccess: () => setShowModal(false) }
      );
    }
  };

  const handleQuickApply = () => {
    quickApplyMutation.mutate(
      {
        discountPercentage: Number(quickPercentage),
        target: quickTarget,
        ...(quickTarget === "category" && quickCategoryId
          ? { categoryId: quickCategoryId }
          : {}),
        ...(quickTitle.trim() ? { title: quickTitle.trim() } : {}),
      },
      { onSuccess: () => setShowQuickModal(false) }
    );
  };

  const handleQuickRemove = () => {
    quickRemoveMutation.mutate(
      {
        target: quickTarget,
        ...(quickTarget === "category" && quickCategoryId
          ? { categoryId: quickCategoryId }
          : {}),
      },
      { onSuccess: () => setShowQuickModal(false) }
    );
  };

  const columns: UniTableColumn<ApiPromotion>[] = [
    {
      id: "title",
      header: "PROMOTION OFFER",
      cell: (_, p) => {
        const bannerUrl = resolveImageUrl(p.banner);
        return (
          <div className="flex items-center gap-2.5">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt={p.titleEn || p.title || "Banner"}
                className="size-10 rounded-lg object-cover border border-zinc-200 shrink-0"
              />
            ) : (
              <div className="size-10 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                %
              </div>
            )}
            <div>
              <span className="font-bold text-sm text-zinc-900 block">
                {p.titleEn || p.title}
              </span>
              <span className="text-xs text-zinc-400">
                {p.titleAr ? `${p.titleAr} • ` : ""}Target: {p.target || "all"}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      id: "discount",
      header: "DISCOUNT",
      cell: (_, p) => (
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          {p.discountPercentage}% OFF
        </span>
      ),
    },
    {
      id: "schedule",
      header: "SCHEDULE",
      cell: (_, p) => (
        <div className="text-xs text-zinc-500">
          {p.daysOfWeek?.length
            ? p.daysOfWeek.map((d) => DAY_LABELS[d]).join(", ")
            : "Every day"}
          {p.startTime && p.endTime && (
            <span className="block text-[11px] text-zinc-400">
              {p.startTime} - {p.endTime}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "status",
      header: "STATUS",
      cell: (_, p) => {
        const running = p.isRunning ?? p.isActive !== false;
        return (
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
              running
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-zinc-100 text-zinc-600 border-zinc-200"
            }`}
          >
            {p.isActive === false ? "Paused" : p.isRunning ? "Running Now" : "Scheduled"}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-24 text-right",
      cell: (_, p) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenEdit(p)}
            className="size-8 text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (confirm(`Remove promotion "${p.titleEn || p.title}"?`)) {
                deleteMutation.mutate(p._id);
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

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Promotions & Scheduled Deals"
        description="Run automated discounts across the Take Five menu, categories, or specific dishes."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowQuickModal(true)}
              className="rounded-xl h-10 px-3 text-xs font-semibold gap-1.5 cursor-pointer border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              <Zap className="size-4" />
              Quick Menu Discount
            </Button>
            <Button
              onClick={handleOpenAdd}
              className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
            >
              <Plus className="size-4 stroke-[2.5]" />
              New Offer
            </Button>
          </div>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full">
        {isLoading ? (
          <LoadingSpinner title="Loading promotions..." />
        ) : (
          <UniTable
            data={promotions}
            columns={columns}
            enablePagination={false}
            itemLabel="promotions"
            emptyMessage={
              <EmptyState
                icon={Percent}
                title="No active promotions"
                description="Launch happy hours, weekend deals, or menu-wide discounts."
              />
            }
            className="rounded-2xl border-zinc-200/80 shadow-2xs"
          />
        )}

        {/* Create / Edit Promotion Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                <h3 className="font-bold text-base text-zinc-900">
                  {editingPromo ? "Edit Promotion Offer" : "Create Promotion Offer"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Title (English) *
                    </label>
                    <Input
                      placeholder="e.g., Friday Happy Hour 20% Off"
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Title (Arabic)
                    </label>
                    <Input
                      placeholder="مثال: عرض الجمعة خصم 20%"
                      value={titleAr}
                      onChange={(e) => setTitleAr(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Description (English)
                    </label>
                    <Input
                      placeholder="Offer details in English"
                      value={descriptionEn}
                      onChange={(e) => setDescriptionEn(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Description (Arabic)
                    </label>
                    <Input
                      placeholder="تفاصيل العرض بالعربي"
                      value={descriptionAr}
                      onChange={(e) => setDescriptionAr(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Discount Percentage (1-90%) *
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={90}
                      value={discountPercentage}
                      onChange={(e) => setDiscountPercentage(Number(e.target.value))}
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Target Scope
                    </label>
                    <select
                      value={target}
                      onChange={(e) =>
                        setTarget(e.target.value as "all" | "category" | "products")
                      }
                      className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                    >
                      <option value="all">Whole Menu</option>
                      <option value="category">Specific Categories</option>
                      <option value="products">Specific Products</option>
                    </select>
                  </div>
                </div>

                {target === "category" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                      Select Categories *
                    </label>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border border-zinc-200 rounded-xl">
                      {categories.map((c) => {
                        const checked = selectedCategories.includes(c._id);
                        return (
                          <button
                            key={c._id}
                            type="button"
                            onClick={() =>
                              toggleItem(selectedCategories, c._id, setSelectedCategories)
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                              checked
                                ? "bg-amber-50 border-brand-orange text-amber-900 font-semibold"
                                : "bg-zinc-50 border-zinc-200 text-zinc-600"
                            }`}
                          >
                            {c.nameEn || c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {target === "products" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                      Select Products *
                    </label>
                    <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-2 border border-zinc-200 rounded-xl">
                      {products.map((pr) => {
                        const checked = selectedProducts.includes(pr._id);
                        return (
                          <button
                            key={pr._id}
                            type="button"
                            onClick={() =>
                              toggleItem(selectedProducts, pr._id, setSelectedProducts)
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                              checked
                                ? "bg-amber-50 border-brand-orange text-amber-900 font-semibold"
                                : "bg-zinc-50 border-zinc-200 text-zinc-600"
                            }`}
                          >
                            {pr.nameEn || pr.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                    Days of Week (empty = every day)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DAY_LABELS.map((label, dayIdx) => {
                      const active = daysOfWeek.includes(dayIdx);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleItem(daysOfWeek, dayIdx, setDaysOfWeek)}
                          className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                            active
                              ? "bg-amber-50 border-brand-orange text-amber-900 font-semibold"
                              : "bg-zinc-50 border-zinc-200 text-zinc-600"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Start Time
                    </label>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="h-10 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      End Time
                    </label>
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="h-10 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Start Date
                    </label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="h-10 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      End Date
                    </label>
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="h-10 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                    Banner Image (Optional)
                  </label>
                  <div className="flex items-center gap-3">
                    {bannerPreview && (
                      <img
                        src={bannerPreview}
                        alt="Banner preview"
                        className="h-12 w-24 rounded-xl object-cover border border-zinc-200 shrink-0"
                      />
                    )}
                    <label className="flex-1 flex items-center justify-center gap-2 h-11 px-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 hover:bg-zinc-100/70 text-xs font-medium text-zinc-600 cursor-pointer">
                      <Upload className="size-4 text-zinc-400" />
                      <span>{bannerFile ? bannerFile.name : "Upload banner image"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setBannerFile(file);
                          setBannerPreview(URL.createObjectURL(file));
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-1">
                  <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="size-4 rounded"
                    />
                    Active
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyCustomers}
                      onChange={(e) => setNotifyCustomers(e.target.checked)}
                      className="size-4 rounded"
                    />
                    Notify customers when deal starts
                  </label>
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
                  disabled={isSaving || !titleEn.trim()}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isSaving
                    ? "Saving..."
                    : editingPromo
                    ? "Save Changes"
                    : "Launch Deal"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Menu Discount Modal */}
        {showQuickModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
              <h3 className="font-bold text-base text-zinc-900 flex items-center gap-2">
                <Zap className="size-4 text-amber-500" />
                Quick Instant Menu Discount
              </h3>
              <p className="text-xs text-zinc-500">
                Instantly apply or remove a percentage discount on the whole menu or a category.
              </p>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Target
                  </label>
                  <select
                    value={quickTarget}
                    onChange={(e) =>
                      setQuickTarget(e.target.value as "all" | "category")
                    }
                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                  >
                    <option value="all">Whole Menu</option>
                    <option value="category">Specific Category</option>
                  </select>
                </div>

                {quickTarget === "category" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Category *
                    </label>
                    <select
                      value={quickCategoryId}
                      onChange={(e) => setQuickCategoryId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.nameEn || c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Offer Label (optional)
                  </label>
                  <Input
                    placeholder="e.g., Today's Flash Deal"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Discount Percentage (1-90%)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={90}
                    value={quickPercentage}
                    onChange={(e) => setQuickPercentage(Number(e.target.value))}
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-zinc-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleQuickRemove}
                  disabled={
                    quickRemoveMutation.isPending ||
                    (quickTarget === "category" && !quickCategoryId)
                  }
                  className="rounded-xl text-red-600 hover:bg-red-50"
                >
                  Remove Discounts
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowQuickModal(false)}
                    className="rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleQuickApply}
                    disabled={
                      quickApplyMutation.isPending ||
                      (quickTarget === "category" && !quickCategoryId)
                    }
                    className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                  >
                    Apply Discount
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
