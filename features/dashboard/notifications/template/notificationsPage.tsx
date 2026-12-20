"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, Send, CheckCheck, Megaphone, X } from "lucide-react";
import {
  useNotifications,
  useBroadcastNotification,
  useMarkNotificationRead,
  useMarkAllRead,
} from "../hooks/useNotifications";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useAuthStore } from "@/stores/useAuthStore";
import { pickLocalized } from "@/i18n/config";

export default function NotificationsPage() {
  const locale = useLocale();
  const t = useTranslations("notifications");
  const tCommon = useTranslations("common");

  const user = useAuthStore((s) => s.user);
  const canBroadcast = user?.role === "admin" || user?.role === "manager";
  const [showBroadcastModal, setShowBroadcastModal] = React.useState(false);
  const [titleEn, setTitleEn] = React.useState("");
  const [titleAr, setTitleAr] = React.useState("");
  const [bodyEn, setBodyEn] = React.useState("");
  const [bodyAr, setBodyAr] = React.useState("");

  const { data: response, isLoading } = useNotifications();
  const notifications = response?.items || [];
  const broadcastMutation = useBroadcastNotification();
  const markOneReadMutation = useMarkNotificationRead();
  const markReadMutation = useMarkAllRead();

  const handleBroadcast = () => {
    if (!titleEn.trim() || !bodyEn.trim()) return;
    broadcastMutation.mutate(
      {
        titleEn: titleEn.trim(),
        ...(titleAr.trim() ? { titleAr: titleAr.trim() } : {}),
        bodyEn: bodyEn.trim(),
        ...(bodyAr.trim() ? { bodyAr: bodyAr.trim() } : {}),
      },
      {
        onSuccess: () => {
          setTitleEn("");
          setTitleAr("");
          setBodyEn("");
          setBodyAr("");
          setShowBroadcastModal(false);
        },
      }
    );
  };

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={canBroadcast ? t("titleAdmin") : t("titleDelivery")}
        description={canBroadcast ? t("descAdmin") : t("descDelivery")}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => markReadMutation.mutate()}
              disabled={markReadMutation.isPending}
              className="rounded-xl h-10 px-3 text-xs gap-1.5 cursor-pointer"
            >
              <CheckCheck className="size-4" />
              {t("markAllRead")}
            </Button>
            {canBroadcast && (
              <Button
                onClick={() => setShowBroadcastModal(true)}
                className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
              >
                <Megaphone className="size-4" />
                {t("broadcastBtn")}
              </Button>
            )}
          </div>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-4xl w-full">
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
          <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
            <Bell className="size-4 text-brand-orange" />
            {t("recentTitle")}
          </h3>

          {isLoading ? (
            <LoadingSpinner title={t("loading")} />
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-400">
              {t("empty")}
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {notifications.map((n) => {
                const isRead = n.isRead ?? n.read ?? false;
                const displayTitle = pickLocalized(
                  locale,
                  n.titleEn || n.title,
                  n.titleAr,
                  t("titleDelivery")
                );
                const displayBody = pickLocalized(
                  locale,
                  n.bodyEn || n.body,
                  n.bodyAr
                );
                return (
                  <div
                    key={n._id}
                    onClick={() => {
                      if (!isRead) markOneReadMutation.mutate(n._id);
                    }}
                    className="py-3.5 flex items-start justify-between cursor-pointer hover:bg-zinc-50/70 -mx-2 px-2 rounded-xl transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-sm text-zinc-900 block">
                        {displayTitle}
                      </span>
                      <p className="text-xs text-zinc-500 mt-0.5">{displayBody}</p>
                      <span className="text-[11px] text-zinc-400 mt-1 block">
                        {n.createdAt
                          ? new Date(n.createdAt).toLocaleString(
                              locale === "ar" ? "ar-EG" : undefined
                            )
                          : tCommon("justNow")}
                      </span>
                    </div>
                    {isRead ? (
                      <span className="text-[11px] text-zinc-400">{t("read")}</span>
                    ) : (
                      <span className="size-2 rounded-full bg-brand-orange mt-1.5" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Broadcast Modal */}
        {showBroadcastModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                <h3 className="font-bold text-base text-zinc-900 flex items-center gap-2">
                  <Megaphone className="size-4 text-amber-500" />
                  {t("modal.title")}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg"
                >
                  <X className="size-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-500">{t("modal.description")}</p>
              <div className="space-y-3">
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
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("modal.bodyEn")}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t("modal.bodyEnPlaceholder")}
                    value={bodyEn}
                    onChange={(e) => setBodyEn(e.target.value)}
                    className="w-full p-3 rounded-xl border border-zinc-200 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    {t("modal.bodyAr")}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t("modal.bodyArPlaceholder")}
                    value={bodyAr}
                    onChange={(e) => setBodyAr(e.target.value)}
                    className="w-full p-3 rounded-xl border border-zinc-200 text-xs outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowBroadcastModal(false)}
                  className="rounded-xl"
                >
                  {tCommon("cancel")}
                </Button>
                <Button
                  size="sm"
                  onClick={handleBroadcast}
                  disabled={broadcastMutation.isPending || !titleEn.trim() || !bodyEn.trim()}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl gap-1.5"
                >
                  <Send className="size-3.5" />
                  {broadcastMutation.isPending
                    ? t("modal.sending")
                    : t("modal.sendBroadcast")}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
