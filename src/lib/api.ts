// import lib
import { api } from "@/lib/axios";
import { isAxiosError, type AxiosRequestConfig } from "axios";

/** GET request. Usage: const page = await apiGet<Paginated<Note>>('/posts', { params: { per_page: 20 } }); */
export const apiGet = async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const { data } = await api.get<T>(url, config);
  return data;
};

/** POST request. Usage: const created = await apiPost<Post>('/posts', body); */
export const apiPost = async <T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  const { data } = await api.post<T>(url, body, config);
  return data;
};

/** PUT request. Usage: const updated = await apiPut<Post>('/posts/1', body); */
export const apiPut = async <T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  const { data } = await api.put<T>(url, body, config);
  return data;
};

/** DELETE request. Usage: await apiDelete('/posts/1'); */
export const apiDelete = async <T = void>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const { data } = await api.delete<T>(url, config);
  return data;
};

/** PATCH request. Usage: const updated = await apiPatch<Note>('/posts/1', { post: { title } }); */
export const apiPatch = async <T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  const { data } = await api.patch<T>(url, body, config);
  return data;
};

/**
 * Turn any thrown value into a readable message.
 * Understands the API's `{ error: string }` and `{ errors: string[] }` bodies.
 */
export const getApiErrorMessage = (error: unknown, fallback = "Something went wrong."): string => {
  if (isAxiosError(error)) {
    const body = error.response?.data as Partial<{ error: unknown; errors: unknown }> | undefined;
    if (body && typeof body.error === "string" && body.error) return body.error;
    if (body && Array.isArray(body.errors) && body.errors.length > 0) {
      return body.errors.filter((e): e is string => typeof e === "string").join(", ");
    }
    return error.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

/** HTTP status of a failed request, or `null` for network errors and non-axios errors. */
export const getApiStatus = (error: unknown): number | null =>
  isAxiosError(error) ? (error.response?.status ?? null) : null;

/** Every message in an API error body (`{ error }` or `{ errors: [] }`), or `[]`. */
export const getApiErrorList = (error: unknown): string[] => {
  if (!isAxiosError(error)) return [];
  const body = error.response?.data as Partial<{ error: unknown; errors: unknown }> | undefined;
  if (body && typeof body.error === "string" && body.error) return [body.error];
  if (body && Array.isArray(body.errors)) {
    return body.errors.filter((e): e is string => typeof e === "string" && e.length > 0);
  }
  return [];
};
