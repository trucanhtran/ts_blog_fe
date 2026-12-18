// Auth endpoints (API Sprint 0). The bearer token is stored in localStorage and
// attached by the axios request interceptor.

// import lib
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { clearToken, setToken } from "@/lib/token";

// import types
import type { AuthResponse, CurrentUser } from "@/types/user";

export interface SignUpInput {
  username: string;
  name: string;
  email: string;
  password: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

/** POST /auth/sign_up { user: {...} } → { token, user } */
export const signUp = async (input: SignUpInput): Promise<CurrentUser> => {
  const res = await apiPost<AuthResponse>("/auth/sign_up", { user: input });
  setToken(res.token);
  return res.user;
};

/** POST /auth/sign_in { email, password } → { token, user } */
export const signIn = async (input: SignInInput): Promise<CurrentUser> => {
  const res = await apiPost<AuthResponse>("/auth/sign_in", input);
  setToken(res.token);
  return res.user;
};

/** DELETE /auth/sign_out — always clears the local token. */
export const signOut = async (): Promise<void> => {
  try {
    await apiDelete("/auth/sign_out");
  } finally {
    clearToken();
  }
};

/** GET /me */
export const getMe = (): Promise<CurrentUser> => apiGet<CurrentUser>("/me");
