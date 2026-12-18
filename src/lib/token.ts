/** Where the bearer token lives in the browser (read by the axios interceptor). */
export const TOKEN_KEY = "token";

const hasStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export const getToken = (): string | null =>
  hasStorage() ? localStorage.getItem(TOKEN_KEY) : null;

export const setToken = (token: string): void => {
  if (hasStorage()) localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = (): void => {
  if (hasStorage()) localStorage.removeItem(TOKEN_KEY);
};
