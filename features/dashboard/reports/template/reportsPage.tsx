"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  useReportsSummary,
  useDailyReport,
  useRangeReport,
} from "../hooks/useReports";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Award,
  Clock,
  MapPin,
} from "lucide-react";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { pickLocalized } from "@/i18n/config";

export default function ReportsPage() {
  const locale = useLocale();
  const t = useTranslations("reports");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const [selectedDate, setSelectedDate] = React.useState(
    new Date().toISOString().split("T")[0]
  );

  const { data: summary, isLoading: isSummaryLoading } = useReportsSummary();
  const { data: dailyReport, isLoading: isDailyLoading } =
    useDailyReport(selectedDate);
  const { data: rangeReport } = useRangeReport();

  const today = summary?.today;
  const lifetime = summary?.lifetime;

  const grossSales = dailyReport?.grossSales ?? today?.grossSales ?? 0;
  const ordersCount = dailyReport?.ordersCount ?? today?.ordersCount ?? 0;
  const avgOrderValue =
    dailyReport?.averageOrderValue ?? today?.averageOrderValue ?? 0;
  const lifetimeSales = lifetime?.grossSales ?? 0;

  const statusBreakdown = dailyReport
    ? [
        { label: t("statusLabels.pending"), count: dailyReport.pendingOrders },
        { label: t("statusLabels.active"), count: dailyReport.activeOrders },
        {
          label: t("statusLabels.delivered"),
          count: dailyReport.deliveredOrders,
        },
        { label: t("statusLabels.sales"), count: dailyReport.salesOrders },
        {
          label: t("statusLabels.rejected"),
          count: dailyReport.rejectedOrders,
        },
        {
          label: t("statusLabels.cancelled"),
          count: dailyReport.cancelledOrders,
        },
      ]
    : [];

  const maxRangeRevenue = React.useMemo(() => {
    const days = rangeReport?.days || [];
    return Math.max(1, ...days.map((d) => d.revenue || 0));
  }, [rangeReport]);

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-semibold text-stone-500 shrink-0">
              {t("reportDate")}
            </span>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 flex-1 sm:w-44 rounded-xl text-xs bg-white"
            />
          </div>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6 max-w-7xl w-full">
        {isSummaryLoading && isDailyLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-3">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-rose-700" />
                <div className="min-w-0">
                  <span className="text-2xl font-extrabold text-stone-900 block truncate">
                    {grossSales.toLocaleString()} {currency}
                  </span>
                  <span className="text-xs text-stone-500 block mt-0.5 truncate">
                    {t("grossSalesOn", { date: selectedDate })}
                  </span>
                </div>
                <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <DollarSign className="size-5" />
                </div>
              </div>

              <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-3">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-600" />
                <div className="min-w-0">
                  <span className="text-2xl font-extrabold text-stone-900 block truncate">
                    {ordersCount}
                  </span>
                  <span className="text-xs text-stone-500 block mt-0.5 truncate">
                    {t("totalOrdersPaid", {
                      paid: dailyReport?.collectedCash?.toLocaleString() ?? 0,
                    })}
                  </span>
                </div>
                <div className="size-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShoppingBag className="size-5" />
                </div>
              </div>

              <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-3">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-gold to-amber-500" />
                <div className="min-w-0">
                  <span className="text-2xl font-extrabold text-stone-900 block truncate">
                    {avgOrderValue.toFixed(0)} {currency}
                  </span>
                  <span className="text-xs text-stone-500 block mt-0.5 truncate">
                    {t("avgOrderValue")}
                  </span>
                </div>
                <div className="size-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <TrendingUp className="size-5" />
                </div>
              </div>

              <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-3">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 to-blue-600" />
                <div className="min-w-0">
                  <span className="text-2xl font-extrabold text-stone-900 block truncate">
                    {lifetimeSales.toLocaleString()} {currency}
                  </span>
                  <span className="text-xs text-stone-500 block mt-0.5 truncate">
                    {t("lifetimeRevenue", { count: lifetime?.ordersCount ?? 0 })}
                  </span>
                </div>
                <div className="size-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <Award className="size-5" />
                </div>
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              {/* Top Selling Items */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-stone-900 flex items-center gap-2 pb-3 border-b border-stone-100">
                  <Award className="size-4 text-primary" />
                  {t("topSellingDishes")}
                </h3>

                {dailyReport?.topItems && dailyReport.topItems.length > 0 ? (
                  <div className="divide-y divide-stone-100">
                    {dailyReport.topItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="size-6 rounded-lg bg-primary/10 text-primary font-extrabold text-[11px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="font-bold text-stone-800 block truncate">
                              {pickLocalized(locale, item.title, item.titleAr)}
                            </span>
                            {locale === "en" && item.titleAr && (
                              <span className="text-[11px] text-stone-400 truncate block">
                                {item.titleAr}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-end shrink-0">
                          <span className="font-extrabold text-stone-900">
                            {item.revenue.toLocaleString()} {currency}
                          </span>
                          <span className="text-stone-400 block">
                            {t("soldCount", { count: item.quantity })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-stone-400">
                    {t("noItemSales", { date: selectedDate })}
                  </div>
                )}
              </div>

              {/* Orders by Status */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-stone-900 flex items-center gap-2 pb-3 border-b border-stone-100">
                  <Clock className="size-4 text-primary" />
                  {t("statusDistribution")}
                </h3>

                {statusBreakdown.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 pt-1">
                    {statusBreakdown.map((item) => (
                      <div
                        key={item.label}
                        className="p-3.5 rounded-xl bg-stone-50/90 border border-stone-200/60 flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-stone-600 truncate">
                          {item.label}
                        </span>
                        <span className="text-sm font-extrabold text-stone-900 shrink-0">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-stone-400">
                    {t("noOrdersForDate")}
                  </div>
                )}
              </div>
            </div>

            {/* By Delivery Zone + Last 7 Days Series */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-stone-900 flex items-center gap-2 pb-3 border-b border-stone-100">
                  <MapPin className="size-4 text-sky-600" />
                  {t("salesByZone", { date: selectedDate })}
                </h3>
                {dailyReport?.byZone && dailyReport.byZone.length > 0 ? (
                  <div className="divide-y divide-stone-100">
                    {dailyReport.byZone.map((z, idx) => (
                      <div
                        key={idx}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="font-bold text-stone-800 truncate">
                          {z.zone}
                        </span>
                        <div className="text-end shrink-0">
                          <span className="font-extrabold text-stone-900">
                            {z.revenue.toLocaleString()} {currency}
                          </span>
                          <span className="text-stone-400 block">
                            {t("zoneOrdersFees", {
                              orders: z.orders,
                              fees: z.deliveryFees.toLocaleString(),
                            })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-stone-400">
                    {t("noZoneBreakdown", { date: selectedDate })}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-stone-900 flex items-center gap-2 pb-3 border-b border-stone-100">
                  <TrendingUp className="size-4 text-emerald-600" />
                  {t("last7Days")}
                </h3>
                {rangeReport?.days && rangeReport.days.length > 0 ? (
                  <div className="space-y-3">
                    {rangeReport.days.map((day) => {
                      const pct = Math.min(
                        100,
                        Math.round(((day.revenue || 0) / maxRangeRevenue) * 100)
                      );
                      return (
                        <div key={day.date} className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-stone-700">
                              {day.date}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-stone-400">
                                {t("ordersCount", { count: day.orders })}
                              </span>
                              <span className="font-extrabold text-stone-900 min-w-[80px] text-end">
                                {day.revenue.toLocaleString()} {currency}
                              </span>
                            </div>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-stone-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-primary to-brand-gold transition-all duration-500"
                              style={{ width: `${Math.max(4, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-stone-400">
                    {t("noRangeData")}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
