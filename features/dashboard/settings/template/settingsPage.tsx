"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Store, Power, Save, Loader2, Clock, Plus, Trash2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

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

  // Quick daily hours preset helper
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

  if (isLoading) return <LoadingSpinner title="Loading store settings..." />;

  const isAccepting = settings?.acceptingOrders !== false;

  const handleToggleStore = () => {
    toggleMutation.mutate({
      acceptingOrders: !isAccepting,
      ...(pausedMessageEn.trim() ? { pausedMessageEn: pausedMessageEn.trim() } : {}),
      ...(pausedMessageAr.trim() ? { pausedMessageAr: pausedMessageAr.trim() } : {}),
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
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleSaveOpeningHours = () => {
    updateHoursMutation.mutate({
      openingHours: openingHours.map((s) => ({
        day: Number(s.day),
        ...(s.closed ? { closed: true } : { open: s.open, close: s.close, closed: false }),
      })),
      ...(closedMessageEn.trim() ? { closedMessageEn: closedMessageEn.trim() } : {}),
      ...(closedMessageAr.trim() ? { closedMessageAr: closedMessageAr.trim() } : {}),
    });
  };

  const handleApplyDailySchedule = () => {
    if (!dailyOpen || !dailyClose) return;
    updateHoursMutation.mutate({
      dailyOpen,
      dailyClose,
      closedDays,
      ...(closedMessageEn.trim() ? { closedMessageEn: closedMessageEn.trim() } : {}),
      ...(closedMessageAr.trim() ? { closedMessageAr: closedMessageAr.trim() } : {}),
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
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

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Restaurant Settings"
        description="Configure store status, contact details, opening hours, and kitchen defaults."
      />

      <main className="flex-1 p-6 md:p-8 max-w-4xl w-full space-y-6">
        {/* Instant Cashier / Admin Store Status Switch */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "size-12 rounded-xl flex items-center justify-center font-bold text-sm shrink-0",
                  hoursStatus?.isOpen ?? isAccepting
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-rose-50 text-rose-600"
                )}
              >
                <Power className="size-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">
                  {!isAccepting
                    ? "Take Five Store is PAUSED"
                    : hoursStatus && !hoursStatus.withinOpeningHours
                    ? "Outside Opening Hours (Closed)"
                    : "Take Five Store is OPEN"}
                </h3>
                <p className="text-xs text-zinc-500">
                  {hoursStatus
                    ? `Current time (${hoursStatus.timezone}): ${hoursStatus.currentTime} • ${
                        hoursStatus.isOpen
                          ? "Accepting customer orders right now."
                          : hoursStatus.messageEn ||
                            hoursStatus.message ||
                            "Orders are currently blocked."
                      }`
                    : isAccepting
                    ? "Customers can place food orders directly via the mobile app."
                    : "Orders are temporarily paused. Customers see the pause notification."}
                </p>
              </div>
            </div>

            <Button
              onClick={handleToggleStore}
              disabled={toggleMutation.isPending}
              className={cn(
                "rounded-xl text-xs font-semibold h-10 px-4 cursor-pointer",
                isAccepting
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
              )}
            >
              {isAccepting ? "Pause Store Orders" : "Resume Taking Orders"}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-zinc-100">
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1">
                Paused Message (English)
              </label>
              <Input
                value={pausedMessageEn}
                onChange={(e) => setPausedMessageEn(e.target.value)}
                placeholder="e.g. Fully booked right now, back in 30 minutes"
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1">
                Paused Message (Arabic)
              </label>
              <Input
                value={pausedMessageAr}
                onChange={(e) => setPausedMessageAr(e.target.value)}
                placeholder="مثال: المطعم مزدحم حالياً، سنعاود استقبال الطلبات قريباً"
                className="h-10 rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Opening Hours (Admin & Manager via PATCH /settings/opening-hours) */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Clock className="size-4 text-brand-orange" />
                Opening Hours (leave empty for 24/7)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Orders placed outside opening hours are automatically blocked.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOpeningSlot}
              className="rounded-xl text-xs gap-1 cursor-pointer"
            >
              <Plus className="size-3.5" />
              Add Custom Slot
            </Button>
          </div>

          {/* Quick Daily Hours Preset */}
          <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/60 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Zap className="size-3.5 text-brand-orange" />
                Quick Daily Schedule (Apply same hours to every day)
              </span>
              <Button
                type="button"
                size="sm"
                onClick={handleApplyDailySchedule}
                disabled={updateHoursMutation.isPending}
                className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl text-xs h-8 cursor-pointer"
              >
                Apply Daily Hours
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-600 font-medium">Open:</span>
                <Input
                  type="time"
                  value={dailyOpen}
                  onChange={(e) => setDailyOpen(e.target.value)}
                  className="h-9 w-32 rounded-lg text-xs bg-white"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-600 font-medium">Close:</span>
                <Input
                  type="time"
                  value={dailyClose}
                  onChange={(e) => setDailyClose(e.target.value)}
                  className="h-9 w-32 rounded-lg text-xs bg-white"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-zinc-600 font-medium mr-1">Closed days:</span>
                {DAY_NAMES.map((d, idx) => {
                  const isClosed = closedDays.includes(idx);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleClosedDay(idx)}
                      className={cn(
                        "px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer",
                        isClosed
                          ? "bg-rose-100 border-rose-300 text-rose-800"
                          : "bg-white border-zinc-200 text-zinc-600"
                      )}
                    >
                      {d.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {openingHours.length === 0 ? (
            <p className="text-xs text-zinc-400">
              No opening hours configured — store is treated as open 24/7 when accepting orders.
            </p>
          ) : (
            <div className="space-y-2.5">
              {openingHours.map((slot, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200/70"
                >
                  <select
                    value={slot.day}
                    onChange={(e) => updateSlot(idx, { day: Number(e.target.value) })}
                    className="h-9 px-2.5 rounded-lg border border-zinc-200 bg-white text-xs"
                  >
                    {DAY_NAMES.map((dayName, dIdx) => (
                      <option key={dayName} value={dIdx}>
                        {dayName}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="time"
                    value={slot.open}
                    disabled={!!slot.closed}
                    onChange={(e) => updateSlot(idx, { open: e.target.value })}
                    className="h-9 w-32 rounded-lg text-xs bg-white disabled:opacity-50"
                  />
                  <span className="text-xs text-zinc-400">to</span>
                  <Input
                    type="time"
                    value={slot.close}
                    disabled={!!slot.closed}
                    onChange={(e) => updateSlot(idx, { close: e.target.value })}
                    className="h-9 w-32 rounded-lg text-xs bg-white disabled:opacity-50"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-zinc-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!slot.closed}
                      onChange={(e) => updateSlot(idx, { closed: e.target.checked })}
                    />
                    Closed
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSlot(idx)}
                    className="size-8 text-red-500 hover:bg-red-50 ml-auto cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Closed Messages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-zinc-100">
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1">
                Closed Outside Hours Message (English)
              </label>
              <Input
                value={closedMessageEn}
                onChange={(e) => setClosedMessageEn(e.target.value)}
                placeholder="e.g. We are closed right now. Open daily 12 PM - 2 AM."
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1">
                Closed Outside Hours Message (Arabic)
              </label>
              <Input
                value={closedMessageAr}
                onChange={(e) => setClosedMessageAr(e.target.value)}
                placeholder="مثال: المطعم مغلق حالياً، مواعيد العمل من 12 ظهراً حتى 2 صباحاً"
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-zinc-100">
            <Button
              type="button"
              onClick={handleSaveOpeningHours}
              disabled={updateHoursMutation.isPending}
              className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
            >
              {updateHoursMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving Hours...
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save Opening Hours
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Restaurant Contact & Info (Admin Only via PATCH /settings) */}
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Store className="size-4 text-brand-orange" />
                Take Five Information & Hotline
              </h3>
              {!isAdmin && (
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600">
                  Admin Only
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Restaurant Name (EN)
                </label>
                <Input
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Restaurant Name (AR)
                </label>
                <Input
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Description (EN)
                </label>
                <Input
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  disabled={!isAdmin}
                  placeholder="Best burger joint in town"
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Description (AR)
                </label>
                <Input
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                  disabled={!isAdmin}
                  placeholder="أفضل مطعم برجر في المدينة"
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Primary Hotline
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Secondary Phone
                </label>
                <Input
                  value={secondaryPhone}
                  onChange={(e) => setSecondaryPhone(e.target.value)}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  WhatsApp Support
                </label>
                <Input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Address / Branch (EN)
                </label>
                <Input
                  value={addressEn}
                  onChange={(e) => setAddressEn(e.target.value)}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Address / Branch (AR)
                </label>
                <Input
                  value={addressAr}
                  onChange={(e) => setAddressAr(e.target.value)}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Default Estimated Delivery (5 - 300 mins)
                </label>
                <Input
                  type="number"
                  min={5}
                  max={300}
                  value={defaultDeliveryEta}
                  onChange={(e) => setDefaultDeliveryEta(Number(e.target.value))}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Tax Percentage (%)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={taxPercentage}
                  onChange={(e) => setTaxPercentage(Number(e.target.value))}
                  disabled={!isAdmin}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={allowCustomerCancel}
                onChange={(e) => setAllowCustomerCancel(e.target.checked)}
                disabled={!isAdmin}
                className="size-4 rounded"
              />
              Allow customers to cancel orders while status is still Pending
            </label>

            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1">
                Preset Rejection Reasons (one per line)
              </label>
              <textarea
                rows={4}
                value={rejectionReasonsText}
                onChange={(e) => setRejectionReasonsText(e.target.value)}
                disabled={!isAdmin}
                className="w-full p-3 rounded-xl border border-zinc-200 text-xs outline-none disabled:bg-zinc-50"
              />
            </div>

            {isAdmin && (
              <div className="flex justify-end pt-3 border-t border-zinc-100">
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving Profile...
                    </>
                  ) : (
                    <>
                      <Save className="size-4" />
                      Save Restaurant Profile
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
