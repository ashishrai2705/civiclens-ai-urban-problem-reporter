/// <reference types="vite/client" />
import {
  apiClient,
  BACKEND_ORIGIN,
  reportsAPI,
  analyticsAPI,
  Report,
  AnalyticsResponse,
} from './client';

export const axiosInstance = apiClient;
export { BACKEND_ORIGIN };

export type ReportOut = Report;
export type DashboardAnalytics = AnalyticsResponse;

export const api = {
  createReport: async (data: FormData) => {
    return reportsAPI.create(data);
  },
  getReports: async (params?: { city?: string; status?: string; issue_type?: string; limit?: number }) => {
    const res = await reportsAPI.list(params);
    return { reports: Array.isArray(res.data) ? res.data : [] };
  },
  getDashboardAnalytics: async (params?: { city?: string; days?: number }) => {
    const res = await analyticsAPI.dashboard(params);
    return res.data;
  },
  getLiveReports: async (limit: number = 5) => {
    const res = await reportsAPI.live(limit);
    return Array.isArray(res.data) ? res.data : [];
  },
};
