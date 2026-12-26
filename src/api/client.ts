import axios, { AxiosInstance } from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token refresh cleanly
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const url: string = originalRequest?.url || '';
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh');

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthRoute
    ) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post<TokenResponse>(
            `${API_BASE_URL}/auth/refresh`,
            { refresh_token: refreshToken }
          );
          const { access_token, refresh_token: nextRefresh } = response.data;
          localStorage.setItem('access_token', access_token);
          if (nextRefresh) {
            localStorage.setItem('refresh_token', nextRefresh);
          }
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return apiClient(originalRequest);
        } catch {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          if (window.location.pathname !== '/auth/login') {
            window.location.href = '/auth/login';
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;

// ── Types ─────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  bio?: string;
  role: 'citizen' | 'authority' | 'admin';
  reputation_points: number;
  city?: string;
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  issue_type: string;
  description?: string;
  city: string;
  locality?: string;
  latitude: number;
  longitude: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'under_review' | 'in_progress' | 'resolved';
  image_url?: string;
  upvote_count: number;
  comment_count: number;
  ai_classification?: string;
  ai_confidence?: number;
  ai_suggested_severity?: string;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  report_id: string;
  author_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'status_update' | 'new_comment' | 'upvote' | 'nearby_issue' | 'admin_alert';
  title: string;
  message: string;
  report_id?: string;
  is_read: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
}

export interface AnalyticsResponse {
  total_reports: number;
  resolved_count: number;
  in_progress_count: number;
  under_review_count: number;
  active_issues: number;
  resolved_issues: number;
  most_common_issue_type?: string;
  reports_per_day: { date: string; count: number }[];
  by_city: Record<string, number>;
  by_issue_type: Record<string, number>;
  by_severity: Record<string, number>;
  by_status: Record<string, number>;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  full_name?: string;
  city?: string;
  reputation_points: number;
  avatar_url?: string;
}

// ── Auth API ──────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data: { email: string; username: string; full_name: string; password: string }) =>
    apiClient.post<TokenResponse>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<TokenResponse>('/auth/login', data),

  refresh: (refreshToken?: string) =>
    axios.post<TokenResponse>(`${API_BASE_URL}/auth/refresh`, {
      refresh_token: refreshToken ?? localStorage.getItem('refresh_token'),
    }),

  me: () => apiClient.get<User>('/auth/me'),

  profile: (username: string) => apiClient.get<User>(`/auth/users/${username}`),

  updateProfile: (data: Partial<{ full_name: string; bio: string; avatar_url: string; city: string }>) =>
    apiClient.patch<User>('/auth/me', data),

  changePassword: (data: { old_password: string; new_password: string }) =>
    apiClient.post('/auth/change-password', data),
};

// ── Reports API ───────────────────────────────────────────────────────────

export const reportsAPI = {
  create: (data: FormData) =>
    apiClient.post<Report>('/reports', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  list: (params?: {
    city?: string;
    status?: string;
    issue_type?: string;
    severity?: string;
    skip?: number;
    limit?: number;
  }) => apiClient.get<Report[]>('/reports', { params }),

  live: (limit: number = 6) =>
    apiClient.get<Report[]>('/reports/live', { params: { limit } }),

  get: (id: string) => apiClient.get<Report>(`/reports/${id}`),

  update: (id: string, data: Partial<{ status: string; severity: string; description: string }>) =>
    apiClient.patch<Report>(`/reports/${id}`, data),

  upvote: (id: string) => apiClient.post<Report>(`/reports/${id}/upvote`),

  removeUpvote: (id: string) => apiClient.delete<Report>(`/reports/${id}/upvote`),

  getNearby: (params: { latitude: number; longitude: number; radius_km?: number; limit?: number }) =>
    apiClient.get<Report[]>('/reports/nearby', { params }),

  stats: () =>
    apiClient.get<{
      active_users: number;
      total_reports: number;
      resolved_reports: number;
      total_upvotes: number;
    }>('/reports/analytics/stats'),

  // Comments
  addComment: (reportId: string, data: { content: string }) =>
    apiClient.post<Comment>(`/reports/${reportId}/comments`, data),

  getComments: (reportId: string, params?: { skip?: number; limit?: number }) =>
    apiClient.get<Comment[]>(`/reports/${reportId}/comments`, { params }),
};

// ── Analytics API ─────────────────────────────────────────────────────────

export const analyticsAPI = {
  dashboard: (params?: { city?: string; days?: number }) =>
    apiClient.get<AnalyticsResponse>('/analytics/dashboard', { params }),

  heatmap: (params?: { city?: string }) =>
    apiClient.get('/analytics/heatmap', { params }),

  trending: (params?: { limit?: number; days?: number }) =>
    apiClient.get<{ trending: Report[] }>('/analytics/trending', { params }),

  leaderboard: (params?: { limit?: number }) =>
    apiClient.get<{ leaderboard: LeaderboardEntry[] }>('/analytics/leaderboard/reporters', { params }),
};
