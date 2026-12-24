"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AppSelect } from "@/components/shared/UniSelect";
import {
  useSettings,
  useOpeningHours,
  useUpdateSettings,
  useUpdateOpeningHours,
  useToggleAcceptingOrders,
} from "../hooks/useSettings";
import { OpeningHourSlot } from "../api/settingsApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  Store,
  Power,
  Save,
  Loader2,
  Clock,
  Plus,
  Trash2,
  Zap,
  Phone,
  MapPin,
  SlidersHorizontal,
  ShieldAlert,
  MessageSquareWarning,
} from "lucide-react";
import { pickLocalized } from "@/i18n/config";
import { cn } from "@/lib/utils";

type SettingsTab = "profile" | "hours" | "operations";

export default function SettingsPage() {
  const locale = useLocale();
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");

  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const [activeTab, setActiveTab] = React.useState<SettingsTab>("profile");

  const { data: settings, isLoading } = useSettings();
  const { data: hoursStatus } = useOpeningHours();
  const updateMutation = useUpdateSettings();
  const updateHoursMutation = useUpdateOpeningHours();
  const toggleMutation = useToggleAcceptingOrders();

  const [nameEn, setNameEn] = React.useState("");
  const [nameAr, setNameAr] = React.useState("");
  const [descriptionEn, setDescriptionEn] = React.useState("");
  const [descriptionAr, setDescriptionAr] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [secondaryPhone, setSecondaryPhone] = React.useState("");
  const [whatsapp, setWhatsapp] = React.useState("");
  const [addressEn, setAddressEn] = React.useState("");
  const [addressAr, setAddressAr] = React.useState("");
  const [defaultDeliveryEta, setDefaultDeliveryEta] = React.useState(45);
  const [taxPercentage, setTaxPercentage] = React.useState(0);
  const [allowCustomerCancel, setAllowCustomerCancel] = React.useState(true);
  const [pausedMessageEn, setPausedMessageEn] = React.useState("");
  const [pausedMessageAr, setPausedMessageAr] = React.useState("");
  const [closedMessageEn, setClosedMessageEn] = React.useState("");
  const [closedMessageAr, setClosedMessageAr] = React.useState("");
  const [openingHours, setOpeningHours] = React.useState<OpeningHourSlot[]>([]);
  const [rejectionReasonsText, setRejectionReasonsText] = React.useState("");

  const [dailyOpen, setDailyOpen] = React.useState("12:00");
  const [dailyClose, setDailyClose] = React.useState("02:00");
  const [closedDays, setClosedDays] = React.useState<number[]>([]);

  React.useEffect(() => {
    if (settings) {
      setNameEn(settings.nameEn || settings.name || "Take Five");
      setNameAr(settings.nameAr || "تيك فايف");
      setDescriptionEn(settings.descriptionEn || settings.description || "");
      setDescriptionAr(settings.descriptionAr || "");
      setPhone(settings.phone || "");
      setSecondaryPhone(settings.secondaryPhone || "");
      setWhatsapp(settings.whatsapp || "");
      setAddressEn(settings.addressEn || settings.address || "");
      setAddressAr(settings.addressAr || "");
      setDefaultDeliveryEta(settings.defaultEstimatedDeliveryMinutes ?? 45);
      setTaxPercentage(settings.taxPercentage ?? 0);
      setAllowCustomerCancel(settings.allowCustomerCancelWhilePending !== false);
      setPausedMessageEn(
        settings.pausedMessageEn ||
          settings.pausedMessage ||
          "We are currently busy, back in 30 minutes!"
      );
      setPausedMessageAr(
        settings.pausedMessageAr ||
          "المطعم مزدحم حالياً، سنعاود استقبال الطلبات خلال 30 دقيقة"
      );
      setClosedMessageEn(settings.closedMessageEn || "");
      setClosedMessageAr(settings.closedMessageAr || "");
      setOpeningHours(
        (settings.openingHours || []).map((slot) => ({
          day: slot.day,
          open: slot.open || "12:00",
          close: slot.close || "02:00",
          closed: !!slot.closed,
        }))
      );
      setRejectionReasonsText((settings.rejectionReasons || []).join("\n"));
    }
  }, [settings]);

  if (isLoading) return <LoadingSpinner title={t("loading")} />;

  const isAccepting = settings?.acceptingOrders !== false;
  const isStoreLiveOpen = hoursStatus?.isOpen ?? isAccepting;

  const dayOptions = [0, 1, 2, 3, 4, 5, 6].map((dIdx) => ({
    value: String(dIdx),
    label: tCommon(`days.${dIdx}` as any),
  }));

  const handleToggleStore = () => {
    toggleMutation.mutate({
      acceptingOrders: !isAccepting,
      ...(pausedMessageEn.trim()
        ? { pausedMessageEn: pausedMessageEn.trim() }
        : {}),
      ...(pausedMessageAr.trim()
        ? { pausedMessageAr: pausedMessageAr.trim() }
        : {}),
    });
  };

  const addOpeningSlot = () => {
    setOpeningHours((prev) => [
      ...prev,
      { day: prev.length % 7, open: "12:00", close: "02:00", closed: false },
    ]);
  };

  const updateSlot = (idx: number, patch: Partial<OpeningHourSlot>) => {
    setOpeningHours((prev) =>
      prev.map((slot, i) => (i === idx ? { ...slot, ...patch } : slot))
    );
  };

  const removeSlot = (idx: number) => {
    setOpeningHours((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleClosedDay = (dayIdx: number) => {
    setClosedDays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx]
    );
  };

  const handleSaveOpeningHours = () => {
    updateHoursMutation.mutate({
      openingHours: openingHours.map((s) => ({
        day: Number(s.day),
        ...(s.closed
          ? { closed: true }
          : { open: s.open, close: s.close, closed: false }),
      })),
      ...(closedMessageEn.trim()
        ? { closedMessageEn: closedMessageEn.trim() }
        : {}),
      ...(closedMessageAr.trim()
        ? { closedMessageAr: closedMessageAr.trim() }
        : {}),
    });
  };

  const handleApplyDailySchedule = () => {
    if (!dailyOpen || !dailyClose) return;
    updateHoursMutation.mutate({
      dailyOpen,
      dailyClose,
      closedDays,
      ...(closedMessageEn.trim()
        ? { closedMessageEn: closedMessageEn.trim() }
        : {}),
      ...(closedMessageAr.trim()
        ? { closedMessageAr: closedMessageAr.trim() }
        : {}),
    });
  };

  const handleSaveProfile = (e?: React.FormEvent) => {
    e?.preventDefault();
    const rejectionReasons = rejectionReasonsText
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean)
      .slice(0, 20);

    updateMutation.mutate({
      nameEn: nameEn.trim(),
      nameAr: nameAr.trim(),
      descriptionEn: descriptionEn.trim(),
      descriptionAr: descriptionAr.trim(),
      phone: phone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      whatsapp: whatsapp.trim(),
      addressEn: addressEn.trim(),
      addressAr: addressAr.trim(),
      pausedMessageEn: pausedMessageEn.trim(),
      pausedMessageAr: pausedMessageAr.trim(),
      closedMessageEn: closedMessageEn.trim(),
      closedMessageAr: closedMessageAr.trim(),
      defaultEstimatedDeliveryMinutes: Number(defaultDeliveryEta),
      taxPercentage: Number(taxPercentage),
      allowCustomerCancelWhilePending: allowCustomerCancel,
      rejectionReasons,
    });
  };

  const statusReason = hoursStatus
    ? hoursStatus.isOpen
      ? t("acceptingNow")
      : pickLocalized(
          locale,
          hoursStatus.messageEn,
          hoursStatus.messageAr,
          hoursStatus.message || t("blockedNow")
        )
    : "";

  const tabs: {
    id: SettingsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "profile", label: t("tabs.profile"), icon: Store },
    { id: "hours", label: t("tabs.hours"), icon: Clock },
    { id: "operations", label: t("tabs.operations"), icon: SlidersHorizontal },
  ];

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader title={t("title")} description={t("description")} />

      <main className="flex-1 p-4 sm:p-6 md:p-8 w-full space-y-6">
        {/* Top Live Store Control Banner */}
        <div
          className={cn(
            "relative overflow-hidden rounded-3xl border p-5 sm:p-6 shadow-sm transition-all",
            isStoreLiveOpen
              ? "bg-gradient-to-br from-white via-white to-emerald-50/60 border-emerald-200/80"
              : "bg-gradient-to-br from-white via-white to-rose-50/70 border-rose-200/80"
          )}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <div className="size-14 sm:size-16 rounded-2xl bg-white border border-stone-200/90 p-1.5 shadow-xs shrink-0 flex items-center justify-center">
                <img
                  src="/take-five-logo.jpg"
                  alt={nameEn || "Take Five"}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-stone-900 tracking-tight">
                    {!isAccepting
                      ? t("storePaused")
                      : hoursStatus && !hoursStatus.withinOpeningHours
                      ? t("storeClosedHours")
                      : t("storeOpen")}
                  </h2>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border",
                      isStoreLiveOpen
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        isStoreLiveOpen
                          ? "bg-emerald-500 animate-pulse"
                          : "bg-rose-500"
                      )}
                    />
                    {isAccepting ? tCommon("active") : t("closed")}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
                  {hoursStatus
                    ? t("currentTimeInfo", {
                        timezone: hoursStatus.timezone,
                        time: hoursStatus.currentTime,
                        status: statusReason,
                      })
                    : isAccepting
                    ? t("customersCanOrder")
                    : t("ordersPausedInfo")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-stretch lg:self-auto">
              <Button
                onClick={handleToggleStore}
                disabled={toggleMutation.isPending}
                className={cn(
                  "flex-1 lg:flex-initial h-11 px-5 rounded-xl text-xs font-bold gap-2 shadow-sm cursor-pointer",
                  isAccepting
                    ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20"
                )}
              >
                <Power className="size-4" />
                {isAccepting ? t("pauseOrders") : t("resumeOrders")}
              </Button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs + Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Tab Rail (Horizontal on mobile/tablet, vertical card on xl+) */}
          <div className="xl:col-span-3 xl:sticky xl:top-24">
            <div className="bg-white rounded-2xl border border-stone-200/80 p-2 shadow-2xs flex xl:flex-col gap-1.5 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap text-start",
                      active
                        ? "bg-primary text-white shadow-sm shadow-primary/20"
                        : "text-stone-600 hover:bg-stone-100/80 hover:text-stone-900"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-white" : "text-stone-400"
                      )}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {!isAdmin && (
              <div className="mt-3 p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-center gap-2.5 text-xs text-amber-900">
                <ShieldAlert className="size-4 shrink-0 text-amber-700" />
                <span className="font-semibold">{t("adminOnly")}</span>
              </div>
            )}
          </div>

          {/* Right Tab Content Workspace */}
          <div className="xl:col-span-9 space-y-6">
            {/* TAB 1: STORE PROFILE & CONTACT */}
            {activeTab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
                    <div className="flex items-center gap-2.5">
                      <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Store className="size-4.5" />
                      </div>
                      <h3 className="text-base font-bold text-stone-900">
                        {t("profileTitle")}
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("nameEn")}
                      </label>
                      <Input
                        value={nameEn}
                        onChange={(e) => setNameEn(e.target.value)}
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("nameAr")}
                      </label>
                      <Input
                        value={nameAr}
                        onChange={(e) => setNameAr(e.target.value)}
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("descEn")}
                      </label>
                      <textarea
                        rows={3}
                        value={descriptionEn}
                        onChange={(e) => setDescriptionEn(e.target.value)}
                        disabled={!isAdmin}
                        className="w-full p-3.5 rounded-xl border border-stone-200/90 text-sm outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:bg-stone-50 resize-none transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("descAr")}
                      </label>
                      <textarea
                        rows={3}
                        value={descriptionAr}
                        onChange={(e) => setDescriptionAr(e.target.value)}
                        disabled={!isAdmin}
                        className="w-full p-3.5 rounded-xl border border-stone-200/90 text-sm outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:bg-stone-50 resize-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact & Address Card */}
                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                    <div className="size-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                      <Phone className="size-4.5" />
                    </div>
                    <h3 className="text-base font-bold text-stone-900">
                      {t("primaryHotline")} &bull; {t("whatsappSupport")}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("primaryHotline")}
                      </label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("secondaryPhone")}
                      </label>
                      <Input
                        value={secondaryPhone}
                        onChange={(e) => setSecondaryPhone(e.target.value)}
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("whatsappSupport")}
                      </label>
                      <Input
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-primary" />
                        {t("addressEn")}
                      </label>
                      <Input
                        value={addressEn}
                        onChange={(e) => setAddressEn(e.target.value)}
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-primary" />
                        {t("addressAr")}
                      </label>
                      <Input
                        value={addressAr}
                        onChange={(e) => setAddressAr(e.target.value)}
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex justify-end pt-4 border-t border-stone-100">
                      <Button
                        type="submit"
                        disabled={updateMutation.isPending}
                        className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl h-10.5 px-6 text-xs font-semibold gap-2 shadow-sm shadow-primary/20 cursor-pointer"
                      >
                        {updateMutation.isPending ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            {t("savingProfile")}
                          </>
                        ) : (
                          <>
                            <Save className="size-4" />
                            {t("saveProfile")}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* TAB 2: OPENING HOURS */}
            {activeTab === "hours" && (
              <div className="space-y-6">
                {/* Quick Daily Schedule Preset */}
                <div className="bg-white rounded-2xl border border-primary/20 p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                    <div className="flex items-center gap-2.5">
                      <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Zap className="size-4.5" />
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-stone-900">
                        {t("quickDailyTitle")}
                      </h3>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleApplyDailySchedule}
                      disabled={updateHoursMutation.isPending}
                      className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl text-xs h-9 px-4 cursor-pointer"
                    >
                      {t("applyDailyBtn")}
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-stone-600 block">
                        {t("openLabel")}
                      </label>
                      <Input
                        type="time"
                        value={dailyOpen}
                        onChange={(e) => setDailyOpen(e.target.value)}
                        className="h-10 rounded-xl text-xs bg-white"
                      />
                    </div>
                    <div className="md:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-stone-600 block">
                        {t("closeLabel")}
                      </label>
                      <Input
                        type="time"
                        value={dailyClose}
                        onChange={(e) => setDailyClose(e.target.value)}
                        className="h-10 rounded-xl text-xs bg-white"
                      />
                    </div>
                    <div className="md:col-span-6 space-y-1.5">
                      <label className="text-xs font-semibold text-stone-600 block">
                        {t("closedDaysLabel")}
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
                          const isClosed = closedDays.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleClosedDay(idx)}
                              className={cn(
                                "px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all",
                                isClosed
                                  ? "bg-primary text-white border-primary shadow-xs"
                                  : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
                              )}
                            >
                              {tCommon(`daysShort.${idx}` as any)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Custom Weekly Schedule */}
                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                    <div>
                      <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                        <Clock className="size-4 text-primary" />
                        {t("openingHoursTitle")}
                      </h3>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {t("openingHoursSubtitle")}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addOpeningSlot}
                      className="rounded-xl text-xs gap-1.5 cursor-pointer border-primary/30 text-primary hover:bg-primary/[0.06]"
                    >
                      <Plus className="size-3.5" />
                      {t("addCustomSlot")}
                    </Button>
                  </div>

                  {openingHours.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-stone-50/70 border border-dashed border-stone-200 text-center text-xs text-stone-500">
                      {t("open247")}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {openingHours.map((slot, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 items-center gap-3 p-3.5 rounded-2xl bg-stone-50/80 border border-stone-200/70"
                        >
                          <div className="sm:col-span-3">
                            <AppSelect
                              size="sm"
                              value={String(slot.day)}
                              onValueChange={(val) =>
                                updateSlot(idx, { day: Number(val) })
                              }
                              options={dayOptions}
                            />
                          </div>
                          <div className="sm:col-span-5 flex items-center gap-2">
                            <Input
                              type="time"
                              value={slot.open}
                              disabled={!!slot.closed}
                              onChange={(e) =>
                                updateSlot(idx, { open: e.target.value })
                              }
                              className="h-9 flex-1 rounded-xl text-xs bg-white disabled:opacity-45"
                            />
                            <span className="text-xs font-semibold text-stone-400 shrink-0">
                              {t("to")}
                            </span>
                            <Input
                              type="time"
                              value={slot.close}
                              disabled={!!slot.closed}
                              onChange={(e) =>
                                updateSlot(idx, { close: e.target.value })
                              }
                              className="h-9 flex-1 rounded-xl text-xs bg-white disabled:opacity-45"
                            />
                          </div>
                          <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-3">
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={!!slot.closed}
                                onCheckedChange={(checked) =>
                                  updateSlot(idx, { closed: checked })
                                }
                              />
                              <span className="text-xs font-semibold text-stone-600">
                                {t("closed")}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeSlot(idx)}
                              className="size-8 text-red-500 hover:bg-red-50 cursor-pointer shrink-0"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Closed Messages */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-stone-100">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("closedMsgEn")}
                      </label>
                      <Input
                        value={closedMessageEn}
                        onChange={(e) => setClosedMessageEn(e.target.value)}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("closedMsgAr")}
                      </label>
                      <Input
                        value={closedMessageAr}
                        onChange={(e) => setClosedMessageAr(e.target.value)}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-stone-100">
                    <Button
                      type="button"
                      onClick={handleSaveOpeningHours}
                      disabled={updateHoursMutation.isPending}
                      className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl h-10.5 px-6 text-xs font-semibold gap-2 shadow-sm shadow-primary/20 cursor-pointer"
                    >
                      {updateHoursMutation.isPending ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          {t("savingHours")}
                        </>
                      ) : (
                        <>
                          <Save className="size-4" />
                          {t("saveOpeningHours")}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: ORDERS & OPERATIONS */}
            {activeTab === "operations" && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                    <div className="size-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                      <SlidersHorizontal className="size-4.5" />
                    </div>
                    <h3 className="text-base font-bold text-stone-900">
                      {t("tabs.operations")}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("defaultEta")}
                      </label>
                      <Input
                        type="number"
                        min={5}
                        max={300}
                        value={defaultDeliveryEta}
                        onChange={(e) =>
                          setDefaultDeliveryEta(Number(e.target.value))
                        }
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("taxPercentage")}
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={taxPercentage}
                        onChange={(e) =>
                          setTaxPercentage(Number(e.target.value))
                        }
                        disabled={!isAdmin}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-stone-50/90 border border-stone-200/70">
                    <span className="text-xs sm:text-sm font-semibold text-stone-800">
                      {t("allowCustomerCancel")}
                    </span>
                    <Switch
                      checked={allowCustomerCancel}
                      onCheckedChange={setAllowCustomerCancel}
                      disabled={!isAdmin}
                    />
                  </div>

                  {/* Paused Messages */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("pausedMsgEn")}
                      </label>
                      <Input
                        value={pausedMessageEn}
                        onChange={(e) => setPausedMessageEn(e.target.value)}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("pausedMsgAr")}
                      </label>
                      <Input
                        value={pausedMessageAr}
                        onChange={(e) => setPausedMessageAr(e.target.value)}
                        className="h-10.5 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                {/* Preset Rejection Reasons Card */}
                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                    <div className="size-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                      <MessageSquareWarning className="size-4.5" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-stone-900">
                      {t("rejectionReasons")}
                    </h3>
                  </div>

                  <textarea
                    rows={5}
                    value={rejectionReasonsText}
                    onChange={(e) => setRejectionReasonsText(e.target.value)}
                    disabled={!isAdmin}
                    className="w-full p-4 rounded-xl border border-stone-200/90 text-sm leading-relaxed outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:bg-stone-50 transition-all"
                  />

                  {isAdmin && (
                    <div className="flex justify-end pt-3 border-t border-stone-100">
                      <Button
                        type="submit"
                        disabled={updateMutation.isPending}
                        className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl h-10.5 px-6 text-xs font-semibold gap-2 shadow-sm shadow-primary/20 cursor-pointer"
                      >
                        {updateMutation.isPending ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            {t("savingProfile")}
                          </>
                        ) : (
                          <>
                            <Save className="size-4" />
                            {t("saveProfile")}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
