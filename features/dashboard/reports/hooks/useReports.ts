"use client";

import { useQuery } from "@tanstack/react-query";
import { getReportsSummary, getDailyReport, getRangeReport } from "../api/reportApi";

export const useReportsSummary = () => {
  return useQuery({
    queryKey: ["reports-summary-page"],
    queryFn: getReportsSummary,
  });
};

export const useDailyReport = (date?: string) => {
  return useQuery({
    queryKey: ["reports-daily", date],
    queryFn: () => getDailyReport(date),
  });
};

export const useRangeReport = (from?: string, to?: string) => {
  return useQuery({
    queryKey: ["reports-range", from, to],
    queryFn: () => getRangeReport(from, to),
  });
};
