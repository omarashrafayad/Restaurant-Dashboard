"use client";

import * as React from "react";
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
import { cn } from "@/lib/utils";

export default function AddonListPage() {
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
      header: "ADDON / EXTRA",
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, a) => (
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-amber-50 text-amber-700 font-bold text-xs flex items-center justify-center shrink-0">
            <PlusCircle className="size-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-zinc-900 block">{a.nameEn}</span>
            {a.nameAr && <span className="text-xs text-zinc-400">{a.nameAr}</span>}
          </div>
        </div>
      ),
    },
    {
      id: "price",
      header: "EXTRA PRICE",
      headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
      cell: (_, a) => (
        <span className="text-sm font-bold text-zinc-900">+{a.price} EGP</span>
      ),
    },
    {
      id: "status",
      header: "AVAILABILITY",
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
            {available ? "Available" : "Unavailable"}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-32 text-right",
      cell: (_, a) => {
        const available = a.isAvailable !== false;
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
              title={available ? "Mark Unavailable" : "Mark Available"}
            >
              <Power className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleOpenEdit(a)}
              className="size-8 rounded-lg text-zinc-500 hover:text-zinc-900 cursor-pointer"
              title="Edit Addon"
            >
              <Pencil className="size-4" />
            </Button>
            {isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (confirm(`Delete addon "${a.nameEn}"?`)) {
                    deleteMutation.mutate(a._id);
                  }
                }}
                disabled={deleteMutation.isPending}
                className="size-8 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                title="Delete Addon"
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
        title="Addons & Extras"
        description="Manage optional extras (fries, sauces, cheese, drinks, combo upgrades) that can be linked to menu items."
        actions={
          <Button
            onClick={handleOpenAdd}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            New Addon
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 max-w-7xl w-full">
        {/* Filters */}
        <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
            <Input
              placeholder="Search addons by English or Arabic name..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-10 rounded-xl border-zinc-200 bg-zinc-50/50 text-xs shadow-none"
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
            <option value="all">All Status</option>
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>

          {(keyword || availableFilter !== "all") && (
            <Button
              variant="ghost"
              onClick={() => {
                setKeyword("");
                setAvailableFilter("all");
                setPage(1);
              }}
              className="h-10 px-3 text-xs text-zinc-500 hover:text-zinc-900 rounded-xl cursor-pointer"
            >
              <RotateCcw className="size-3.5 mr-1.5" />
              Reset
            </Button>
          )}
        </div>

        {isLoading ? (
          <LoadingSpinner title="Loading addons..." />
        ) : isError ? (
          <GlobalError message="Failed to load addons" />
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
            itemLabel="addons"
            emptyMessage={
              <EmptyState
                icon={PlusCircle}
                title="No addons yet"
                description="Add extras like French Fries, Extra Cheese, or Coleslaw to attach to products."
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
                  {editingAddon ? `Edit Addon: ${editingAddon.nameEn}` : "Create New Addon"}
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
                    Addon Name (English) *
                  </label>
                  <Input
                    placeholder="e.g., French Fries, Extra Cheddar"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Addon Name (Arabic)
                  </label>
                  <Input
                    placeholder="مثال: بطاطس محمرة، جبنة شيدر إضافية"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Price (EGP) *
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
                  Available for customers
                </label>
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
                  disabled={isPending || nameEn.trim().length < 2 || price < 0}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isPending
                    ? "Saving..."
                    : editingAddon
                    ? "Save Changes"
                    : "Create Addon"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
