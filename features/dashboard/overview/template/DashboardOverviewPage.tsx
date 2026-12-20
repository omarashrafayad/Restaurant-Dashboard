"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { OverviewStats } from "../components/OverviewStats";
import { OverviewActiveOrders } from "../components/OverviewActiveOrders";
import { OverviewQuickActions } from "../components/OverviewQuickActions";
import { useReportsSummary, useActiveOrders } from "../hooks/useOverview";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function DashboardOverviewPage() {
  const t = useTranslations("overview");

  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useReportsSummary();

  const {
    data: activeOrders,
    isLoading: isOrdersLoading,
  } = useActiveOrders();

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <div className="flex items-center gap-2.5">
            <Link href="/products/add">
              <Button className="bg-brand-orange hover:bg-brand-orange/90 text-white font-medium rounded-xl h-10 px-4 gap-2 text-xs shadow-2xs cursor-pointer transition-all">
                <Plus className="size-4 stroke-[2.5]" />
                <span>{t("addProduct")}</span>
              </Button>
            </Link>
          </div>
        }
      />

      <main className="p-6 md:p-8 flex flex-col gap-7 max-w-7xl w-full">
        {isSummaryLoading ? (
          <LoadingSpinner title={t("loadingMetrics")} />
        ) : isSummaryError ? (
          <GlobalError />
        ) : (
          <>
            <section aria-label="Key Performance Indicators">
              <OverviewStats summary={summary} />
            </section>

            <section aria-label="Quick Actions">
              <OverviewQuickActions />
            </section>

            <section aria-label="Live Active Kitchen Orders">
              <OverviewActiveOrders orders={activeOrders} isLoading={isOrdersLoading} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
