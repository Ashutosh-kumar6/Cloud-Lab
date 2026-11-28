import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiErrorResponse } from './types';

// In-memory token storage (never accessible globally via window or localStorage)
let inMemoryToken: string | null = null;
let onUnauthorizedCallback: (() => void) | null = null;
let onRateLimitedCallback: ((msg: string) => void) | null = null;

export const tokenStore = {
  getToken: (): string | null => inMemoryToken,
  setToken: (token: string | null) => {
    inMemoryToken = token;
    // Session bridge for refresh safety across soft reload
    if (token) {
      sessionStorage.setItem('acl_session_active', 'true');
      sessionStorage.setItem('acl_token_backup', token);
    } else {
      sessionStorage.removeItem('acl_session_active');
      sessionStorage.removeItem('acl_token_backup');
    }
  },
  clearToken: () => {
    inMemoryToken = null;
    sessionStorage.removeItem('acl_session_active');
    sessionStorage.removeItem('acl_token_backup');
  },
  restoreFromSession: (): string | null => {
    const backup = sessionStorage.getItem('acl_token_backup');
    if (backup) {
      inMemoryToken = backup;
      return backup;
    }
    return null;
  },
  registerUnauthorizedHandler: (cb: () => void) => {
    onUnauthorizedCallback = cb;
  },
  registerRateLimitHandler: (cb: (msg: string) => void) => {
    onRateLimitedCallback = cb;
  },
};

export const api = axios.create({
  baseURL: ((import.meta as any).env?.VITE_API_BASE_URL as string | undefined) || '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: injects in-memory JWT token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStore.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handles 401 (Auth expiration) and 429 (Rate limiting)
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response) {
      const status = error.response.status;

      // 401 Unauthorized: token expired or invalid
      if (status === 401) {
        tokenStore.clearToken();
        if (onUnauthorizedCallback) {
          onUnauthorizedCallback();
        } else if (!window.location.pathname.includes('/login')) {
          window.location.href = `/login?expired=true&redirect=${encodeURIComponent(window.location.pathname)}`;
        }
      }

      // 429 Rate Limit Exceeded
      if (status === 429) {
        const detail = error.response.data?.detail;
        const msg = typeof detail === 'string' ? detail : 'Rate limit exceeded. Please slow down and try again.';
        if (onRateLimitedCallback) {
          onRateLimitedCallback(msg);
        }
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Extracts a friendly human-readable error message from an API error response.
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data?.detail) {
      if (typeof data.detail === 'string') {
        return data.detail;
      }
      if (Array.isArray(data.detail)) {
        return data.detail.map((d) => d.msg || JSON.stringify(d)).join(', ');
      }
    }
    if (error.response?.status === 429) {
      return 'Too many requests. Please wait a moment before trying again.';
    }
    if (error.response?.status === 403) {
      return 'You do not have permission to perform this action.';
    }
    if (error.response?.status === 404) {
      return 'Resource not found.';
    }
    return error.message || 'An unexpected error occurred.';
  }
  return error instanceof Error ? error.message : 'Unknown error occurred.';
}
