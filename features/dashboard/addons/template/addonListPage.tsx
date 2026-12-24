"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppSelect } from "@/components/shared/UniSelect";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import {
  Plus,
  PlusCircle,
  Trash2,
  Pencil,
  Power,
  Search,
  RotateCcw,
} from "lucide-react";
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
  const [availableFilter, setAvailableFilter] = React.useState<
    "all" | "true" | "false"
  >("all");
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
      cell: (_, a) => {
        const primary = pickLocalized(locale, a.nameEn, a.nameAr);
        const secondary = locale === "ar" ? a.nameEn : a.nameAr;
        return (
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
              <PlusCircle className="size-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-stone-900 block">
                {primary}
              </span>
              {secondary && secondary !== primary && (
                <span className="text-xs text-stone-400">{secondary}</span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: "price",
      header: t("table.price"),
      cell: (_, a) => (
        <span className="text-sm font-extrabold text-stone-900">
          +{a.price} {currency}
        </span>
      ),
    },
    {
      id: "status",
      header: t("table.availability"),
      cell: (_, a) => {
        const available = a.isAvailable !== false;
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border",
              available
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-stone-100 text-stone-600 border-stone-200"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                available ? "bg-emerald-500" : "bg-stone-400"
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
                  : "text-stone-400 hover:bg-stone-100"
              )}
              title={
                available
                  ? t("table.markUnavailable")
                  : t("table.markAvailable")
              }
            >
              <Power className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleOpenEdit(a)}
              className="size-8 rounded-lg text-stone-500 hover:text-primary hover:bg-primary/[0.07] cursor-pointer"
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
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-sm shadow-primary/20"
          >
            <Plus className="size-4 stroke-[2.5]" />
            {t("newAddon")}
          </Button>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6 max-w-7xl w-full">
        {/* Filters */}
        <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-stone-200/80 shadow-2xs grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
            <Input
              placeholder={t("searchPlaceholder")}
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              className="ps-9 h-10 rounded-xl border-stone-200/90 bg-stone-50/50 text-xs shadow-none"
            />
          </div>

          <AppSelect
            value={availableFilter}
            onValueChange={(val) => {
              setAvailableFilter((val || "all") as "all" | "true" | "false");
              setPage(1);
            }}
            options={[
              { value: "all", label: t("allStatus") },
              { value: "true", label: tCommon("available") },
              { value: "false", label: tCommon("unavailable") },
            ]}
            className="w-full sm:w-[175px]"
          />

          {(keyword || availableFilter !== "all") && (
            <Button
              variant="ghost"
              onClick={() => {
                setKeyword("");
                setAvailableFilter("all");
                setPage(1);
              }}
              className="h-10 px-3 text-xs text-stone-500 hover:text-primary rounded-xl cursor-pointer gap-1.5"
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
          />
        )}

        <Dialog open={showModal} onOpenChange={setShowModal} size="md">
          <DialogContent onClose={() => setShowModal(false)}>
            <DialogHeader icon={<PlusCircle className="size-5" />}>
              <DialogTitle>
                {editingAddon
                  ? t("modal.editTitle", {
                      name: pickLocalized(
                        locale,
                        editingAddon.nameEn,
                        editingAddon.nameAr
                      ),
                    })
                  : t("modal.createTitle")}
              </DialogTitle>
            </DialogHeader>

            <DialogBody>
              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">
                    {t("modal.nameEn")}
                  </label>
                  <Input
                    placeholder={t("modal.nameEnPlaceholder")}
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">
                    {t("modal.nameAr")}
                  </label>
                  <Input
                    placeholder={t("modal.nameArPlaceholder")}
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">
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

                <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="size-4 rounded accent-primary"
                  />
                  {t("modal.availableCheckbox")}
                </label>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowModal(false)}
                className="w-full sm:w-auto"
              >
                {tCommon("cancel")}
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={isPending || nameEn.trim().length < 2 || price < 0}
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white"
              >
                {isPending
                  ? tCommon("saving")
                  : editingAddon
                  ? tCommon("saveChanges")
                  : t("modal.createBtn")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
