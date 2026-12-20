"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Plus, Ticket, Trash2, Pencil, X } from "lucide-react";
import {
  useCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
} from "../hooks/useCoupons";
import { ApiCoupon, CouponDiscountType } from "../api/couponApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { pickLocalized } from "@/i18n/config";

export default function CouponListPage() {
  const locale = useLocale();
  const t = useTranslations("coupons");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const [showModal, setShowModal] = React.useState(false);
  const [editingCoupon, setEditingCoupon] = React.useState<ApiCoupon | null>(null);
  const [name, setName] = React.useState("");
  const [descriptionEn, setDescriptionEn] = React.useState("");
  const [descriptionAr, setDescriptionAr] = React.useState("");
  const [discountType, setDiscountType] = React.useState<CouponDiscountType>("percentage");
  const [discount, setDiscount] = React.useState(15);
  const [expire, setExpire] = React.useState("2026-12-31T23:59:59.000Z");

  const { data: response, isLoading } = useCoupons();
  const coupons = response?.items || [];
  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const deleteMutation = useDeleteCoupon();

  const handleOpenAdd = () => {
    setEditingCoupon(null);
    setName("");
    setDescriptionEn("");
    setDescriptionAr("");
    setDiscountType("percentage");
    setDiscount(15);
    setExpire("2026-12-31T23:59:59.000Z");
    setShowModal(true);
  };

  const handleOpenEdit = (c: ApiCoupon) => {
    setEditingCoupon(c);
    setName(c.name || "");
    setDescriptionEn(c.descriptionEn || "");
    setDescriptionAr(c.descriptionAr || "");
    setDiscountType(c.discountType || "percentage");
    setDiscount(c.discount || 15);
    setExpire(c.expire || "2026-12-31T23:59:59.000Z");
    setShowModal(true);
  };

  const isInvalidDiscount =
    discount < 1 || (discountType === "percentage" && discount > 100);

  const handleSave = () => {
    if (!name.trim() || !expire || isInvalidDiscount) return;
    const payload = {
      name: name.toUpperCase().trim(),
      ...(descriptionEn.trim() ? { descriptionEn: descriptionEn.trim() } : {}),
      ...(descriptionAr.trim() ? { descriptionAr: descriptionAr.trim() } : {}),
      discountType,
      discount: Number(discount),
      expire,
    };

    if (editingCoupon) {
      updateMutation.mutate(
        { id: editingCoupon._id, data: payload },
        { onSuccess: () => setShowModal(false) }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          setName("");
          setDescriptionEn("");
          setDescriptionAr("");
          setShowModal(false);
        },
      });
    }
  };

  const columns: UniTableColumn<ApiCoupon>[] = [
    {
      id: "code",
      header: t("table.code"),
      cell: (_, c) => {
        const isFixed = c.discountType === "fixed";
        const desc = pickLocalized(locale, c.descriptionEn, c.descriptionAr);
        return (
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-amber-50 text-amber-700 font-extrabold text-xs flex items-center justify-center shrink-0">
              {isFixed ? currency : "%"}
            </div>
            <div>
              <span className="font-bold text-sm text-zinc-900 tracking-wide block">
                {c.name}
              </span>
              {desc && <span className="text-xs text-zinc-400">{desc}</span>}
            </div>
          </div>
        );
      },
    },
    {
      id: "discount",
      header: t("table.discount"),
      cell: (_, c) => {
        const isFixed = c.discountType === "fixed";
        return (
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {isFixed
              ? t("table.fixedOff", { value: c.discount })
              : t("table.percentOff", { value: c.discount })}
          </span>
        );
      },
    },
    {
      id: "usage",
      header: t("table.usage"),
      cell: (_, c) => (
        <span className="text-xs font-semibold text-zinc-600">
          {t("table.usesCount", { count: c.usageCount ?? 0 })}
        </span>
      ),
    },
    {
      id: "expire",
      header: t("table.expiresAt"),
      cell: (_, c) => {
        const isExpired = c.expire ? new Date(c.expire).getTime() < Date.now() : false;
        return (
          <span className={`text-xs ${isExpired ? "text-rose-600 font-semibold" : "text-zinc-500"}`}>
            {c.expire
              ? new Date(c.expire).toLocaleDateString(locale === "ar" ? "ar-EG" : undefined)
              : t("table.noExpiry")}
            {isExpired ? ` ${t("table.expired")}` : ""}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-24 text-end",
      cell: (_, c) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenEdit(c)}
            className="size-8 text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (confirm(t("table.deleteConfirm", { name: c.name }))) {
                deleteMutation.mutate(c._id);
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
        title={t("title")}
        description={t("description")}
        actions={
          <Button
            onClick={handleOpenAdd}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            {t("newCoupon")}
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full">
        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : (
          <UniTable
            data={coupons}
            columns={columns}
            enablePagination={false}
            itemLabel={t("itemLabel")}
            emptyMessage={
              <EmptyState
                icon={Ticket}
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
                  {editingCoupon
                    ? t("modal.editTitle", { name: editingCoupon.name })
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
                    {t("modal.code")}
                  </label>
                  <Input
                    placeholder={t("modal.codePlaceholder")}
                    value={name}
                    onChange={(e) => setName(e.target.value.toUpperCase())}
                    className="h-10 rounded-xl uppercase font-bold"
                  />
                </div>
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.discountType")}
                    </label>
                    <select
                      value={discountType}
                      onChange={(e) =>
                        setDiscountType(e.target.value as CouponDiscountType)
                      }
                      className="w-full h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none"
                    >
                      <option value="percentage">{t("modal.typePercentage")}</option>
                      <option value="fixed">{t("modal.typeFixed")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {discountType === "percentage"
                        ? t("modal.discountPercentLabel")
                        : t("modal.discountFixedLabel")}
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={discountType === "percentage" ? 100 : undefined}
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>
                {isInvalidDiscount && (
                  <p className="text-xs text-rose-600">
                    {discountType === "percentage"
                      ? t("modal.invalidPercent")
                      : t("modal.invalidFixed")}
                  </p>
                )}

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("modal.expirationDate")}
                  </label>
                  <Input
                    type="date"
                    value={expire ? expire.split("T")[0] : ""}
                    onChange={(e) => {
                      if (e.target.value) {
                        setExpire(new Date(`${e.target.value}T23:59:59.000Z`).toISOString());
                      }
                    }}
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
                  {tCommon("cancel")}
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isPending || !name.trim() || isInvalidDiscount}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isPending
                    ? tCommon("saving")
                    : editingCoupon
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
