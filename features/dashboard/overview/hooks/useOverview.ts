"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getReportsSummary,
  getDailyReport,
  getActiveOrders,
} from "../api/overviewApi";

export const useReportsSummary = () => {
  return useQuery({
    queryKey: ["reports-summary"],
    queryFn: getReportsSummary,
    refetchInterval: 30000, // auto refresh every 30s
  });
};

export const useDailyReport = (date?: string) => {
  return useQuery({
    queryKey: ["daily-report", date],
    queryFn: () => getDailyReport(date),
  });
};

export const useActiveOrders = () => {
  return useQuery({
    queryKey: ["active-orders"],
    queryFn: getActiveOrders,
    refetchInterval: 15000, // refresh active orders every 15s
  });
};
