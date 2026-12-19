// import lib
import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";

// import lib
import { emitUnauthorized } from "@/lib/authEvents";
import { API_ORIGIN, API_URL } from "@/lib/env";
import { clearToken, getToken } from "@/lib/token";

/** An axios instance that sends the bearer token and resets the session on a 401. */
const createApiInstance = (baseURL: string): AxiosInstance => {
  const instance = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor: add auth token, log, etc.
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor: a 401 on a request that carried a token means the token is no
  // longer valid (signed out elsewhere, expired). Drop it and let the AuthProvider reset.
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      const sentToken = Boolean(error.config?.headers?.Authorization);
      if (error.response?.status === 401 && sentToken) {
        clearToken();
        emitUnauthorized();
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

/** Relative to `/api/v1` (for apiGet/apiPost… in lib/api). */
export const api: AxiosInstance = createApiInstance(API_URL);

/**
 * Relative to the API origin, for the generated client (lib/apiClient): its paths already
 * start with `/api/v1`, and it ignores its own base path when the instance has a baseURL.
 */
export const apiRoot: AxiosInstance = createApiInstance(API_ORIGIN);

export default api;
