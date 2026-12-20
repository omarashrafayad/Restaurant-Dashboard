"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import { Plus, PlusCircle, Trash2, Pencil, Power, Search, RotateCcw, X } from "lucide-react";
import {
  useAddons,
  useCreateAddon,
  useUpdateAddon,
  useDeleteAddon,
} from "../hooks/useAddons";
import { ApiAddon } from "../api/addonApi";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuthStore } from "@/stores/useAuthStore";
import { pickLocalized } from "@/i18n/config";
import { cn } from "@/lib/utils";

export default function AddonListPage() {
  const locale = useLocale();
  const t = useTranslations("addons");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const [keyword, setKeyword] = React.useState("");
  const [availableFilter, setAvailableFilter] = React.useState<"all" | "true" | "false">("all");
  const [page, setPage] = React.useState(1);
  const debouncedKeyword = useDebounce(keyword, 350);

  const [showModal, setShowModal] = React.useState(false);
  const [editingAddon, setEditingAddon] = React.useState<ApiAddon | null>(null);
  const [nameEn, setNameEn] = React.useState("");
  const [nameAr, setNameAr] = React.useState("");
  const [price, setPrice] = React.useState(20);
  const [isAvailable, setIsAvailable] = React.useState(true);

  const { data: response, isLoading, isError } = useAddons({
    page,
    limit: 20,
    keyword: debouncedKeyword || undefined,
    available: availableFilter === "all" ? undefined : availableFilter === "true",
    sort: "price",
  });

  const addons = response?.items || [];
  const totalCount = response?.totalCount ?? 0;
  const totalPages = response?.totalPages ?? 1;

  const createMutation = useCreateAddon();
  const updateMutation = useUpdateAddon();
  const deleteMutation = useDeleteAddon();

  const handleOpenAdd = () => {
    setEditingAddon(null);
    setNameEn("");
    setNameAr("");
    setPrice(20);
    setIsAvailable(true);
    setShowModal(true);
  };

  const handleOpenEdit = (addon: ApiAddon) => {
    setEditingAddon(addon);
    setNameEn(addon.nameEn || "");
    setNameAr(addon.nameAr || "");
    setPrice(addon.price ?? 0);
    setIsAvailable(addon.isAvailable !== false);
    setShowModal(true);
  };

  const handleSave = () => {
    if (nameEn.trim().length < 2) return;
    const payload = {
      nameEn: nameEn.trim(),
      ...(nameAr.trim() ? { nameAr: nameAr.trim() } : {}),
      price: Number(price),
      isAvailable,
    };

    if (editingAddon) {
      updateMutation.mutate(
        { id: editingAddon._id, data: payload },
        { onSuccess: () => setShowModal(false) }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => setShowModal(false),
      });
    }
  };

  const columns: UniTableColumn<ApiAddon>[] = [
    {
      id: "name",
      header: t("table.name"),
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, a) => {
        const primary = pickLocalized(locale, a.nameEn, a.nameAr);
        const secondary = locale === "ar" ? a.nameEn : a.nameAr;
        return (
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-amber-50 text-amber-700 font-bold text-xs flex items-center justify-center shrink-0">
              <PlusCircle className="size-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-zinc-900 block">{primary}</span>
              {secondary && secondary !== primary && (
                <span className="text-xs text-zinc-400">{secondary}</span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: "price",
      header: t("table.price"),
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, a) => (
        <span className="text-sm font-bold text-zinc-900">
          +{a.price} {currency}
        </span>
      ),
    },
    {
      id: "status",
      header: t("table.availability"),
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, a) => {
        const available = a.isAvailable !== false;
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border",
              available
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-zinc-100 text-zinc-600 border-zinc-200"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                available ? "bg-emerald-500" : "bg-zinc-400"
              )}
            />
            {available ? tCommon("available") : tCommon("unavailable")}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-32 text-end",
      cell: (_, a) => {
        const available = a.isAvailable !== false;
        const displayName = pickLocalized(locale, a.nameEn, a.nameAr);
        return (
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                updateMutation.mutate({
                  id: a._id,
                  data: { isAvailable: !available },
                })
              }
              className={cn(
                "size-8 rounded-lg cursor-pointer",
                available
                  ? "text-emerald-600 hover:bg-emerald-50"
                  : "text-zinc-400 hover:bg-zinc-100"
              )}
              title={available ? t("table.markUnavailable") : t("table.markAvailable")}
            >
              <Power className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleOpenEdit(a)}
              className="size-8 rounded-lg text-zinc-500 hover:text-zinc-900 cursor-pointer"
              title={t("table.editAddon")}
            >
              <Pencil className="size-4" />
            </Button>
            {isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (confirm(t("table.deleteConfirm", { name: displayName }))) {
                    deleteMutation.mutate(a._id);
                  }
                }}
                disabled={deleteMutation.isPending}
                className="size-8 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                title={t("table.deleteAddon")}
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button
            onClick={handleOpenAdd}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            {t("newAddon")}
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 max-w-7xl w-full">
        {/* Filters */}
        <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
            <Input
              placeholder={t("searchPlaceholder")}
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              className="ps-9 h-10 rounded-xl border-zinc-200 bg-zinc-50/50 text-xs shadow-none"
            />
          </div>

          <select
            value={availableFilter}
            onChange={(e) => {
              setAvailableFilter(e.target.value as "all" | "true" | "false");
              setPage(1);
            }}
            className="h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none cursor-pointer min-w-[140px]"
          >
            <option value="all">{t("allStatus")}</option>
            <option value="true">{tCommon("available")}</option>
            <option value="false">{tCommon("unavailable")}</option>
          </select>

          {(keyword || availableFilter !== "all") && (
            <Button
              variant="ghost"
              onClick={() => {
                setKeyword("");
                setAvailableFilter("all");
                setPage(1);
              }}
              className="h-10 px-3 text-xs text-zinc-500 hover:text-zinc-900 rounded-xl cursor-pointer gap-1.5"
            >
              <RotateCcw className="size-3.5" />
              {tCommon("reset")}
            </Button>
          )}
        </div>

        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : isError ? (
          <GlobalError message={t("failed")} />
        ) : (
          <UniTable
            data={addons}
            columns={columns}
            enablePagination={false}
            pageSize={20}
            serverPagination={{
              currentPage: page,
              totalPages,
              totalItems: totalCount,
              onPageChange: (newPage) => setPage(newPage),
            }}
            itemLabel={t("itemLabel")}
            emptyMessage={
              <EmptyState
                icon={PlusCircle}
                title={t("table.emptyTitle")}
                description={t("table.emptyDescription")}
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
                  {editingAddon
                    ? t("modal.editTitle", {
                        name: pickLocalized(locale, editingAddon.nameEn, editingAddon.nameAr),
                      })
                    : t("modal.createTitle")}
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
                    {t("modal.nameEn")}
                  </label>
                  <Input
                    placeholder={t("modal.nameEnPlaceholder")}
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("modal.nameAr")}
                  </label>
                  <Input
                    placeholder={t("modal.nameArPlaceholder")}
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("modal.price")}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    max={100000}
                    step="0.5"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="h-10 rounded-xl"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="size-4 rounded text-brand-orange"
                  />
                  {t("modal.availableCheckbox")}
                </label>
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
                  disabled={isPending || nameEn.trim().length < 2 || price < 0}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isPending
                    ? tCommon("saving")
                    : editingAddon
                    ? tCommon("saveChanges")
                    : t("modal.createBtn")}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
