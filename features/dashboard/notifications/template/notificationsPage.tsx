"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import {
  Bell,
  BellRing,
  Send,
  CheckCheck,
  Check,
  Megaphone,
  Search,
  MailOpen,
} from "lucide-react";
import {
  useNotifications,
  useBroadcastNotification,
  useMarkNotificationRead,
  useMarkAllRead,
} from "../hooks/useNotifications";
import { ApiNotification } from "../api/notificationApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useAuthStore } from "@/stores/useAuthStore";
import { pickLocalized } from "@/i18n/config";
import { cn } from "@/lib/utils";

type FilterTab = "all" | "unread" | "read";

export default function NotificationsPage() {
  const locale = useLocale();
  const t = useTranslations("notifications");
  const tCommon = useTranslations("common");

  const user = useAuthStore((s) => s.user);
  const canBroadcast = user?.role === "admin" || user?.role === "manager";
  const [page, setPage] = React.useState(1);
  const [filterTab, setFilterTab] = React.useState<FilterTab>("all");
  const [search, setSearch] = React.useState("");

  const [showBroadcastModal, setShowBroadcastModal] = React.useState(false);
  const [titleEn, setTitleEn] = React.useState("");
  const [titleAr, setTitleAr] = React.useState("");
  const [bodyEn, setBodyEn] = React.useState("");
  const [bodyAr, setBodyAr] = React.useState("");

  const { data: response, isLoading } = useNotifications(page);
  const notifications = React.useMemo(
    () => response?.items || [],
    [response?.items]
  );
  const broadcastMutation = useBroadcastNotification();
  const markOneReadMutation = useMarkNotificationRead();
  const markReadMutation = useMarkAllRead();

  const unreadCount = React.useMemo(
    () => notifications.filter((n) => !(n.isRead ?? n.read ?? false)).length,
    [notifications]
  );
  const readCount = notifications.length - unreadCount;

  const filteredNotifications = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      const isRead = n.isRead ?? n.read ?? false;
      if (filterTab === "unread" && isRead) return false;
      if (filterTab === "read" && !isRead) return false;
      if (!q) return true;
      const haystack = [
        n.title,
        n.titleEn,
        n.titleAr,
        n.body,
        n.bodyEn,
        n.bodyAr,
        n.type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [notifications, filterTab, search]);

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

  const columns: UniTableColumn<ApiNotification>[] = [
    {
      id: "status",
      header: t("table.status"),
      className: "w-32",
      cell: (_, n) => {
        const isRead = n.isRead ?? n.read ?? false;
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
              isRead
                ? "bg-stone-100 text-stone-500 border-stone-200"
                : "bg-primary/10 text-primary border-primary/20"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isRead ? "bg-stone-400" : "bg-primary animate-pulse"
              )}
            />
            {isRead ? t("read") : t("unread")}
          </span>
        );
      },
    },
    {
      id: "notification",
      header: t("table.notification"),
      cell: (_, n) => {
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
          <div className="flex items-start gap-3 max-w-xl whitespace-normal">
            <div
              className={cn(
                "size-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                isRead
                  ? "bg-stone-100 text-stone-400"
                  : "bg-primary/10 text-primary"
              )}
            >
              {isRead ? (
                <MailOpen className="size-4" />
              ) : (
                <BellRing className="size-4" />
              )}
            </div>
            <div className="min-w-0">
              <span
                className={cn(
                  "text-sm block leading-snug",
                  isRead
                    ? "font-semibold text-stone-700"
                    : "font-bold text-stone-900"
                )}
              >
                {displayTitle}
              </span>
              {displayBody && (
                <p className="text-xs text-stone-500 mt-0.5 line-clamp-2 leading-relaxed">
                  {displayBody}
                </p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: "type",
      header: t("table.type"),
      cell: (_, n) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold uppercase tracking-wide bg-stone-100 text-stone-600 border border-stone-200/70">
          {n.type || "general"}
        </span>
      ),
    },
    {
      id: "date",
      header: t("table.date"),
      cell: (_, n) => (
        <span className="text-xs text-stone-500 font-medium">
          {n.createdAt
            ? new Date(n.createdAt).toLocaleString(
                locale === "ar" ? "ar-EG" : undefined
              )
            : tCommon("justNow")}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      className: "w-32 text-end",
      cell: (_, n) => {
        const isRead = n.isRead ?? n.read ?? false;
        return (
          <div className="flex items-center justify-end">
            {!isRead ? (
              <Button
                variant="outline"
                size="xs"
                onClick={() => markOneReadMutation.mutate(n._id)}
                disabled={markOneReadMutation.isPending}
                className="rounded-lg text-xs border-primary/30 text-primary hover:bg-primary/[0.06] gap-1 cursor-pointer"
              >
                <Check className="size-3.5" />
                {t("markRead")}
              </Button>
            ) : (
              <span className="text-[11px] text-stone-400 font-medium inline-flex items-center gap-1">
                <CheckCheck className="size-3.5 text-emerald-500" />
                {t("read")}
              </span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={canBroadcast ? t("titleAdmin") : t("titleDelivery")}
        description={canBroadcast ? t("descAdmin") : t("descDelivery")}
        actions={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => markReadMutation.mutate()}
              disabled={markReadMutation.isPending || unreadCount === 0}
              className="flex-1 sm:flex-initial rounded-xl h-10 px-3 text-xs gap-1.5 cursor-pointer"
            >
              <CheckCheck className="size-4" />
              {t("markAllRead")}
            </Button>
            {canBroadcast && (
              <Button
                onClick={() => setShowBroadcastModal(true)}
                className="flex-1 sm:flex-initial bg-primary hover:bg-primary/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-sm shadow-primary/20"
              >
                <Megaphone className="size-4" />
                {t("broadcastBtn")}
              </Button>
            )}
          </div>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 w-full space-y-5 sm:space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-stone-900 block">
                {response?.totalCount ?? notifications.length}
              </span>
              <span className="text-xs text-stone-500 mt-0.5 block">
                {t("stats.total")}
              </span>
            </div>
            <div className="size-11 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center">
              <Bell className="size-5" />
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-primary block">
                {unreadCount}
              </span>
              <span className="text-xs text-stone-500 mt-0.5 block">
                {t("stats.unread")}
              </span>
            </div>
            <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <BellRing className="size-5" />
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-emerald-700 block">
                {readCount}
              </span>
              <span className="text-xs text-stone-500 mt-0.5 block">
                {t("stats.read")}
              </span>
            </div>
            <div className="size-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCheck className="size-5" />
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "unread", "read"] as const).map((key) => {
              const active = filterTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilterTab(key)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                    active
                      ? "bg-primary text-white border-primary shadow-xs shadow-primary/20"
                      : "bg-stone-50 border-stone-200/80 text-stone-600 hover:bg-stone-100"
                  )}
                >
                  {t(`tabs.${key}`)}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400 pointer-events-none" />
            <Input
              placeholder={t("searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-9 h-9.5 rounded-xl border-stone-200/90 bg-stone-50/50 text-xs shadow-none"
            />
          </div>
        </div>

        {/* Notifications Table */}
        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : (
          <UniTable
            data={filteredNotifications}
            columns={columns}
            enablePagination={false}
            pageSize={20}
            serverPagination={{
              currentPage: page,
              totalPages: response?.totalPages ?? 1,
              totalItems: response?.totalCount ?? filteredNotifications.length,
              onPageChange: (newPage) => setPage(newPage),
            }}
            itemLabel={t("itemLabel")}
            emptyMessage={
              <EmptyState
                icon={Bell}
                title={t("table.emptyTitle")}
                description={t("table.emptyDesc")}
              />
            }
          />
        )}

        {/* Broadcast Modal */}
        <Dialog
          open={showBroadcastModal}
          onOpenChange={setShowBroadcastModal}
          size="md"
        >
          <DialogContent onClose={() => setShowBroadcastModal(false)}>
            <DialogHeader icon={<Megaphone className="size-5" />}>
              <DialogTitle>{t("modal.title")}</DialogTitle>
              <DialogDescription>{t("modal.description")}</DialogDescription>
            </DialogHeader>

            <DialogBody>
              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">
                    {t("modal.titleEn")}
                  </label>
                  <Input
                    placeholder={t("modal.titleEnPlaceholder")}
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">
                    {t("modal.titleAr")}
                  </label>
                  <Input
                    placeholder={t("modal.titleArPlaceholder")}
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">
                    {t("modal.bodyEn")}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t("modal.bodyEnPlaceholder")}
                    value={bodyEn}
                    onChange={(e) => setBodyEn(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-stone-200/90 text-xs outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all resize-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">
                    {t("modal.bodyAr")}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t("modal.bodyArPlaceholder")}
                    value={bodyAr}
                    onChange={(e) => setBodyAr(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-stone-200/90 text-xs outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all resize-none"
                  />
                </div>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowBroadcastModal(false)}
                className="w-full sm:w-auto"
              >
                {tCommon("cancel")}
              </Button>
              <Button
                size="sm"
                onClick={handleBroadcast}
                disabled={
                  broadcastMutation.isPending ||
                  !titleEn.trim() ||
                  !bodyEn.trim()
                }
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white gap-1.5"
              >
                <Send className="size-3.5" />
                {broadcastMutation.isPending
                  ? t("modal.sending")
                  : t("modal.sendBroadcast")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
