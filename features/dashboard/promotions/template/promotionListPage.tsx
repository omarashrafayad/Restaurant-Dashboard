"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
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
import { pickLocalized } from "@/i18n/config";
import { resolveImageUrl } from "@/lib/utils";

export default function PromotionListPage() {
  const locale = useLocale();
  const t = useTranslations("promotions");
  const tCommon = useTranslations("common");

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

  const targetLabel = (tgt?: string) => {
    if (tgt === "category") return t("targets.category");
    if (tgt === "products") return t("targets.products");
    return t("targets.all");
  };

  const columns: UniTableColumn<ApiPromotion>[] = [
    {
      id: "title",
      header: t("table.offer"),
      cell: (_, p) => {
        const bannerUrl = resolveImageUrl(p.banner);
        const primary = pickLocalized(locale, p.titleEn || p.title, p.titleAr, "Offer");
        const secondary = locale === "ar" ? p.titleEn || p.title : p.titleAr;
        return (
          <div className="flex items-center gap-2.5">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt={primary}
                className="size-10 rounded-lg object-cover border border-zinc-200 shrink-0"
              />
            ) : (
              <div className="size-10 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                %
              </div>
            )}
            <div>
              <span className="font-bold text-sm text-zinc-900 block">{primary}</span>
              <span className="text-xs text-zinc-400">
                {secondary && secondary !== primary ? `${secondary} • ` : ""}
                {t("table.targetPrefix", { target: targetLabel(p.target) })}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      id: "discount",
      header: t("table.discount"),
      cell: (_, p) => (
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          {t("table.percentOff", { percent: p.discountPercentage })}
        </span>
      ),
    },
    {
      id: "schedule",
      header: t("table.schedule"),
      cell: (_, p) => (
        <div className="text-xs text-zinc-500">
          {p.daysOfWeek?.length
            ? p.daysOfWeek.map((d) => tCommon(`daysShort.${d}` as any)).join(", ")
            : t("table.everyDay")}
          {p.startTime && p.endTime && (
            <span className="block text-[11px] text-zinc-400" dir="ltr">
              {p.startTime} - {p.endTime}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "status",
      header: t("table.status"),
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
            {p.isActive === false
              ? t("table.paused")
              : p.isRunning
              ? t("table.runningNow")
              : t("table.scheduled")}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-24 text-end",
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
              const name = pickLocalized(locale, p.titleEn || p.title, p.titleAr);
              if (confirm(t("table.deleteConfirm", { name }))) {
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
        title={t("title")}
        description={t("description")}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowQuickModal(true)}
              className="rounded-xl h-10 px-3 text-xs font-semibold gap-1.5 cursor-pointer border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              <Zap className="size-4" />
              {t("quickDiscount")}
            </Button>
            <Button
              onClick={handleOpenAdd}
              className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
            >
              <Plus className="size-4 stroke-[2.5]" />
              {t("newOffer")}
            </Button>
          </div>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full">
        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : (
          <UniTable
            data={promotions}
            columns={columns}
            enablePagination={false}
            itemLabel={t("itemLabel")}
            emptyMessage={
              <EmptyState
                icon={Percent}
                title={t("table.emptyTitle")}
                description={t("table.emptyDescription")}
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
                  {editingPromo ? t("modal.editTitle") : t("modal.createTitle")}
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
                      {t("modal.titleEn")}
                    </label>
                    <Input
                      placeholder={t("modal.titleEnPlaceholder")}
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.titleAr")}
                    </label>
                    <Input
                      placeholder={t("modal.titleArPlaceholder")}
                      value={titleAr}
                      onChange={(e) => setTitleAr(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.descEn")}
                    </label>
                    <Input
                      placeholder={t("modal.descEnPlaceholder")}
                      value={descriptionEn}
                      onChange={(e) => setDescriptionEn(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.descAr")}
                    </label>
                    <Input
                      placeholder={t("modal.descArPlaceholder")}
                      value={descriptionAr}
                      onChange={(e) => setDescriptionAr(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.discountPercent")}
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
                      {t("modal.targetScope")}
                    </label>
                    <select
                      value={target}
                      onChange={(e) =>
                        setTarget(e.target.value as "all" | "category" | "products")
                      }
                      className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                    >
                      <option value="all">{t("targets.all")}</option>
                      <option value="category">{t("targets.category")}</option>
                      <option value="products">{t("targets.products")}</option>
                    </select>
                  </div>
                </div>

                {target === "category" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                      {t("modal.selectCategories")}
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
                            {pickLocalized(locale, c.nameEn || c.name, c.nameAr)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {target === "products" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                      {t("modal.selectProducts")}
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
                            {pickLocalized(locale, pr.nameEn || pr.title, pr.nameAr || pr.titleAr)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                    {t("modal.daysOfWeek")}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => {
                      const active = daysOfWeek.includes(dayIdx);
                      return (
                        <button
                          key={dayIdx}
                          type="button"
                          onClick={() => toggleItem(daysOfWeek, dayIdx, setDaysOfWeek)}
                          className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                            active
                              ? "bg-amber-50 border-brand-orange text-amber-900 font-semibold"
                              : "bg-zinc-50 border-zinc-200 text-zinc-600"
                          }`}
                        >
                          {tCommon(`daysShort.${dayIdx}` as any)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.startTime")}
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
                      {t("modal.endTime")}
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
                      {t("modal.startDate")}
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
                      {t("modal.endDate")}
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
                    {t("modal.bannerImage")}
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
                      <span>{bannerFile ? bannerFile.name : t("modal.uploadBanner")}</span>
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
                    {t("modal.activeCheckbox")}
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyCustomers}
                      onChange={(e) => setNotifyCustomers(e.target.checked)}
                      className="size-4 rounded"
                    />
                    {t("modal.notifyCheckbox")}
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
                  {tCommon("cancel")}
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isSaving || !titleEn.trim()}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isSaving
                    ? tCommon("saving")
                    : editingPromo
                    ? tCommon("saveChanges")
                    : t("modal.launchDeal")}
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
                {t("quickModal.title")}
              </h3>
              <p className="text-xs text-zinc-500">{t("quickModal.description")}</p>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("quickModal.target")}
                  </label>
                  <select
                    value={quickTarget}
                    onChange={(e) =>
                      setQuickTarget(e.target.value as "all" | "category")
                    }
                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                  >
                    <option value="all">{t("targets.all")}</option>
                    <option value="category">{t("targets.categorySingle")}</option>
                  </select>
                </div>

                {quickTarget === "category" && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("quickModal.category")}
                    </label>
                    <select
                      value={quickCategoryId}
                      onChange={(e) => setQuickCategoryId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
                    >
                      <option value="">{t("quickModal.selectCategory")}</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {pickLocalized(locale, c.nameEn || c.name, c.nameAr)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("quickModal.offerLabel")}
                  </label>
                  <Input
                    placeholder={t("quickModal.offerLabelPlaceholder")}
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("quickModal.discountPercent")}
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
                  {t("quickModal.removeDiscounts")}
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowQuickModal(false)}
                    className="rounded-xl"
                  >
                    {tCommon("cancel")}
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
                    {t("quickModal.applyDiscount")}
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
