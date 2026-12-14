import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { getAccessToken, setAccessToken } from "@/shared/lib/auth";
import { toApiError } from "../api/api-error";
import { logout } from "./auth";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

const AUTH_URLS = ["/auth/login", "/auth/refresh", "/auth/logout"];

let isRefreshing = false;

let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, accessToken?: string): void {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
      return;
    }

    promise.resolve(accessToken!);
  });

  failedQueue = [];
}

interface RetryAxiosRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

type RefreshResponse = {
  access: string;
};

apiClient.interceptors.response.use(
  (response) => response,

  async (error: unknown) => {
    if (!(error instanceof AxiosError)) {
      throw error;
    }

    const originalRequest = error.config as RetryAxiosRequestConfig | undefined;

    if (!originalRequest) {
      throw toApiError(error);
    }

    const isAuthUrl = AUTH_URLS.some((url) =>
      originalRequest.url?.includes(url),
    );

    if (
      error.response?.status !== 401 ||
      isAuthUrl ||
      originalRequest._retry
    ) {
      throw toApiError(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => {
            originalRequest.headers = originalRequest.headers ?? {};
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          },
          reject,
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const { data } = await apiClient.post<RefreshResponse>("/auth/refresh");

      setAccessToken(data.access);
      processQueue(null, data.access);

      originalRequest.headers = originalRequest.headers ?? {};
      originalRequest.headers.Authorization = `Bearer ${data.access}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError);

      await logout();

      throw toApiError(
        refreshError instanceof AxiosError ? refreshError : error,
      );
    } finally {
      isRefreshing = false;
    }
  },
);