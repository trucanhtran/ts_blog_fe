// import lib
import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";

// import lib
import { emitUnauthorized } from "@/lib/authEvents";
import { API_URL } from "@/lib/env";
import { clearToken, getToken } from "@/lib/token";

const baseURL = API_URL;

export const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: add auth token, log, etc.
api.interceptors.request.use(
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
api.interceptors.response.use(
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

export default api;
