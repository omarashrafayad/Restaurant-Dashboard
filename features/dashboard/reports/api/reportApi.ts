import clientAxios from "@/lib/axios/clientAxios";
import {
  DailyReportResponse,
  RangeReportResponse,
  ReportsSummaryResponse,
} from "@/features/dashboard/overview/types/overview.types";

export const getReportsSummary = async (): Promise<ReportsSummaryResponse> => {
  const res = await clientAxios.get("/reports/summary");
  return res.data?.data || res.data;
};

export const getDailyReport = async (date?: string): Promise<DailyReportResponse> => {
  const res = await clientAxios.get("/reports/daily", {
    params: date ? { date } : undefined,
  });
  return res.data?.data || res.data;
};

export const getRangeReport = async (
  from?: string,
  to?: string
): Promise<RangeReportResponse> => {
  const params: Record<string, string> = {};
  if (from) params.from = from;
  if (to) params.to = to;
  const res = await clientAxios.get("/reports/range", {
    params: Object.keys(params).length > 0 ? params : undefined,
  });
  return res.data?.data || res.data;
};
