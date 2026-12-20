"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Plus, MapPin, Trash2, Pencil, X, Compass, CheckCircle2, XCircle } from "lucide-react";
import {
  useDeliveryZones,
  useCreateDeliveryZone,
  useUpdateDeliveryZone,
  useDeleteDeliveryZone,
} from "../hooks/useDeliveryZones";
import {
  ApiDeliveryZone,
  checkDeliveryLocation,
  LocationCheckResult,
} from "../api/deliveryZoneApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { pickLocalized } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export default function DeliveryZoneListPage() {
  const locale = useLocale();
  const t = useTranslations("deliveryZones");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const [showModal, setShowModal] = React.useState(false);
  const [editingZone, setEditingZone] = React.useState<ApiDeliveryZone | null>(null);

  const [nameEn, setNameEn] = React.useState("");
  const [nameAr, setNameAr] = React.useState("");
  const [deliveryFee, setDeliveryFee] = React.useState(35);
  const [estimatedDeliveryMinutes, setEstimatedDeliveryMinutes] = React.useState(40);
  const [minOrderAmount, setMinOrderAmount] = React.useState(0);
  const [isActive, setIsActive] = React.useState(true);

  const [testLat, setTestLat] = React.useState("30.095");
  const [testLng, setTestLng] = React.useState("31.635");
  const [checkingLoc, setCheckingLoc] = React.useState(false);
  const [locResult, setLocResult] = React.useState<LocationCheckResult | null>(null);

  const handleCheckLocation = async () => {
    const lat = Number(testLat);
    const lng = Number(testLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      toast.error(t("gps.invalidCoords"));
      return;
    }
    try {
      setCheckingLoc(true);
      const res = await checkDeliveryLocation(lat, lng);
      setLocResult(res);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCheckingLoc(false);
    }
  };

  const { data: response, isLoading } = useDeliveryZones();
  const zones = response?.items || [];
  const createMutation = useCreateDeliveryZone();
  const updateMutation = useUpdateDeliveryZone();
  const deleteMutation = useDeleteDeliveryZone();

  const handleOpenAdd = () => {
    setEditingZone(null);
    setNameEn("");
    setNameAr("");
    setDeliveryFee(35);
    setEstimatedDeliveryMinutes(40);
    setMinOrderAmount(0);
    setIsActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (z: ApiDeliveryZone) => {
    setEditingZone(z);
    setNameEn(z.nameEn || z.name || "");
    setNameAr(z.nameAr || "");
    setDeliveryFee(z.deliveryFee ?? 0);
    setEstimatedDeliveryMinutes(z.estimatedDeliveryMinutes ?? 40);
    setMinOrderAmount(z.minOrderAmount ?? 0);
    setIsActive(z.isActive !== false);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!nameEn.trim()) return;
    const payload = {
      nameEn: nameEn.trim(),
      ...(nameAr.trim() ? { nameAr: nameAr.trim() } : {}),
      deliveryFee: Number(deliveryFee),
      estimatedDeliveryMinutes: Number(estimatedDeliveryMinutes),
      minOrderAmount: Number(minOrderAmount),
      isActive,
    };

    if (editingZone) {
      updateMutation.mutate(
        { id: editingZone._id, data: payload },
        { onSuccess: () => setShowModal(false) }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => setShowModal(false) });
    }
  };

  const columns: UniTableColumn<ApiDeliveryZone>[] = [
    {
      id: "name",
      header: t("table.zoneArea"),
      cell: (_, z) => {
        const primary = pickLocalized(locale, z.nameEn || z.name, z.nameAr);
        const secondary = locale === "ar" ? z.nameEn || z.name : z.nameAr;
        return (
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-sky-50 text-sky-700 font-bold text-xs flex items-center justify-center">
              <MapPin className="size-4" />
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
      id: "fee",
      header: t("table.deliveryFee"),
      cell: (_, z) => (
        <span className="text-sm font-bold text-zinc-900">
          {z.deliveryFee} {currency}
        </span>
      ),
    },
    {
      id: "eta",
      header: t("table.eta"),
      cell: (_, z) => (
        <span className="text-xs font-medium text-zinc-600">
          ~{z.estimatedDeliveryMinutes ?? 40} {tCommon("mins")}
        </span>
      ),
    },
    {
      id: "minOrder",
      header: t("table.minOrder"),
      cell: (_, z) => (
        <span className="text-xs text-zinc-500 font-medium">
          {z.minOrderAmount ? `${z.minOrderAmount} ${currency}` : t("table.noMinimum")}
        </span>
      ),
    },
    {
      id: "status",
      header: t("table.active"),
      cell: (_, z) => {
        const active = z.isActive !== false;
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border",
              active
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-zinc-100 text-zinc-600 border-zinc-200"
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", active ? "bg-emerald-500" : "bg-zinc-400")}
            />
            {active ? t("table.delivering") : t("table.paused")}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-28 text-end",
      cell: (_, z) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenEdit(z)}
            className="size-8 text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              const name = pickLocalized(locale, z.nameEn || z.name, z.nameAr);
              if (confirm(t("table.deleteConfirm", { name }))) {
                deleteMutation.mutate(z._id);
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
            {t("newZone")}
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full space-y-6">
        {/* GPS Location Coverage Checker */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                <Compass className="size-4 text-brand-orange" />
                {t("gps.title")}
              </h3>
              <p className="text-xs text-zinc-500">{t("gps.description")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                value={testLat}
                onChange={(e) => setTestLat(e.target.value)}
                placeholder={t("gps.latPlaceholder")}
                className="h-9 w-36 rounded-xl text-xs"
              />
              <Input
                value={testLng}
                onChange={(e) => setTestLng(e.target.value)}
                placeholder={t("gps.lngPlaceholder")}
                className="h-9 w-36 rounded-xl text-xs"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleCheckLocation}
                disabled={checkingLoc}
                className="h-9 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {checkingLoc ? t("gps.checking") : t("gps.checkBtn")}
              </Button>
            </div>
          </div>

          {locResult && (
            <div
              className={cn(
                "p-3 rounded-xl border text-xs flex items-center gap-2",
                locResult.inDeliveryZone
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              )}
            >
              {locResult.inDeliveryZone ? (
                <>
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>
                    {t("gps.insideZone", {
                      area: pickLocalized(
                        locale,
                        locResult.area?.nameEn,
                        locResult.area?.nameAr
                      ),
                    })}{" "}
                    {locResult.zone
                      ? t("gps.feeEta", {
                          fee: locResult.zone.deliveryFee,
                          eta: locResult.zone.estimatedDeliveryMinutes ?? 40,
                        })
                      : ""}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="size-4 shrink-0" />
                  <span>{locResult.message || t("gps.outsideZone")}</span>
                </>
              )}
            </div>
          )}
        </div>

        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : (
          <UniTable
            data={zones}
            columns={columns}
            enablePagination={false}
            itemLabel={t("itemLabel")}
            emptyMessage={
              <EmptyState
                icon={MapPin}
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
                  {editingZone
                    ? t("modal.editTitle", {
                        name: pickLocalized(
                          locale,
                          editingZone.nameEn || editingZone.name,
                          editingZone.nameAr
                        ),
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
                <div className="grid grid-cols-2 gap-3">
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
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.deliveryFee")}
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={deliveryFee}
                      onChange={(e) => setDeliveryFee(Number(e.target.value))}
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      {t("modal.estimatedEta")}
                    </label>
                    <Input
                      type="number"
                      min={5}
                      value={estimatedDeliveryMinutes}
                      onChange={(e) => setEstimatedDeliveryMinutes(Number(e.target.value))}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("modal.minOrderAmount")}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                    className="h-10 rounded-xl"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="size-4 rounded text-brand-orange"
                  />
                  {t("modal.activeCheckbox")}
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
                  disabled={isPending || !nameEn.trim()}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isPending ? tCommon("saving") : t("modal.saveZone")}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
