"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useReportsSummary, useDailyReport, useRangeReport } from "../hooks/useReports";
import { DollarSign, ShoppingBag, TrendingUp, Award, Clock, MapPin } from "lucide-react";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = React.useState(
    new Date().toISOString().split("T")[0]
  );

  const { data: summary, isLoading: isSummaryLoading } = useReportsSummary();
  const { data: dailyReport, isLoading: isDailyLoading } = useDailyReport(selectedDate);
  const { data: rangeReport } = useRangeReport();

  const today = summary?.today;
  const lifetime = summary?.lifetime;

  const grossSales = dailyReport?.grossSales ?? today?.grossSales ?? 0;
  const ordersCount = dailyReport?.ordersCount ?? today?.ordersCount ?? 0;
  const avgOrderValue = dailyReport?.averageOrderValue ?? today?.averageOrderValue ?? 0;
  const lifetimeSales = lifetime?.grossSales ?? 0;

  const statusBreakdown = dailyReport
    ? [
        { label: "Pending", count: dailyReport.pendingOrders },
        { label: "Active (In Progress)", count: dailyReport.activeOrders },
        { label: "Delivered", count: dailyReport.deliveredOrders },
        { label: "Valid Sales Orders", count: dailyReport.salesOrders },
        { label: "Rejected", count: dailyReport.rejectedOrders },
        { label: "Cancelled", count: dailyReport.cancelledOrders },
      ]
    : [];

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Sales & Operations Analytics"
        description="Comprehensive daily sales breakdown, top-selling dishes, delivery zones, and revenue metrics."
        actions={
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-500">Report Date:</span>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 w-44 rounded-xl text-xs bg-white"
            />
          </div>
        }
      />

      <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 max-w-7xl w-full">
        {isSummaryLoading && isDailyLoading ? (
          <LoadingSpinner title="Loading analytics..." />
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-zinc-900">
                    {grossSales.toLocaleString()} EGP
                  </span>
                  <span className="text-xs text-zinc-500 block">
                    Gross Sales on {selectedDate}
                  </span>
                </div>
                <div className="size-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <DollarSign className="size-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-zinc-900">{ordersCount}</span>
                  <span className="text-xs text-zinc-500 block">
                    Total Orders ({dailyReport?.collectedCash?.toLocaleString() ?? 0} EGP paid)
                  </span>
                </div>
                <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ShoppingBag className="size-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-zinc-900">
                    {avgOrderValue.toFixed(0)} EGP
                  </span>
                  <span className="text-xs text-zinc-500 block">Average Order Value</span>
                </div>
                <div className="size-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <TrendingUp className="size-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-zinc-900">
                    {lifetimeSales.toLocaleString()} EGP
                  </span>
                  <span className="text-xs text-zinc-500 block">
                    Lifetime Revenue ({lifetime?.ordersCount ?? 0} orders)
                  </span>
                </div>
                <div className="size-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Award className="size-5" />
                </div>
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Selling Items */}
              <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-zinc-900 flex items-center gap-2">
                  <Award className="size-4 text-amber-500" />
                  Top Selling Dishes
                </h3>

                {dailyReport?.topItems && dailyReport.topItems.length > 0 ? (
                  <div className="divide-y divide-zinc-100">
                    {dailyReport.topItems.map((item, idx) => (
                      <div key={idx} className="py-3 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-zinc-400 w-4">#{idx + 1}</span>
                          <div>
                            <span className="font-semibold text-zinc-800 block">
                              {item.title}
                            </span>
                            {item.titleAr && (
                              <span className="text-[11px] text-zinc-400">{item.titleAr}</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-zinc-900">
                            {item.revenue.toLocaleString()} EGP
                          </span>
                          <span className="text-zinc-400 block">{item.quantity} sold</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    No item sales recorded for {selectedDate}.
                  </div>
                )}
              </div>

              {/* Orders by Status */}
              <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-zinc-900 flex items-center gap-2">
                  <Clock className="size-4 text-purple-500" />
                  Order Status Distribution
                </h3>

                {statusBreakdown.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {statusBreakdown.map((item) => (
                      <div
                        key={item.label}
                        className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-between"
                      >
                        <span className="text-xs font-semibold text-zinc-600">
                          {item.label}
                        </span>
                        <span className="text-sm font-bold text-zinc-900">{item.count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    No orders recorded for this date.
                  </div>
                )}
              </div>
            </div>

            {/* By Delivery Zone + Last 7 Days Series */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-zinc-900 flex items-center gap-2">
                  <MapPin className="size-4 text-sky-500" />
                  Sales by Delivery Zone ({selectedDate})
                </h3>
                {dailyReport?.byZone && dailyReport.byZone.length > 0 ? (
                  <div className="divide-y divide-zinc-100">
                    {dailyReport.byZone.map((z, idx) => (
                      <div key={idx} className="py-3 flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-800">{z.zone}</span>
                        <div className="text-right">
                          <span className="font-bold text-zinc-900">
                            {z.revenue.toLocaleString()} EGP
                          </span>
                          <span className="text-zinc-400 block">
                            {z.orders} orders • {z.deliveryFees.toLocaleString()} EGP fees
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    No zone breakdown for {selectedDate}.
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
                <h3 className="font-bold text-base text-zinc-900 flex items-center gap-2">
                  <TrendingUp className="size-4 text-emerald-500" />
                  Last 7 Days Summary
                </h3>
                {rangeReport?.days && rangeReport.days.length > 0 ? (
                  <div className="divide-y divide-zinc-100">
                    {rangeReport.days.map((day) => (
                      <div key={day.date} className="py-2.5 flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-700">{day.date}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-zinc-500">{day.orders} orders</span>
                          <span className="font-bold text-zinc-900 w-24 text-right">
                            {day.revenue.toLocaleString()} EGP
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    No range data available.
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
