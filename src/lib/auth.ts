// Auth endpoints. The bearer token is stored in localStorage and attached by the axios
// request interceptor. In mock mode a fake session is kept in localStorage instead.

// import lib
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { USE_MOCKS } from "@/lib/env";
import { clearToken, setToken } from "@/lib/token";

// import mocks
import { MOCK_TOKEN, mockGetMe, mockSignIn, mockSignOut, mockSignUp } from "@/mocks/auth";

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

export const USERNAME_PATTERN = /^[a-z0-9_.]{3,30}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;

/** POST /auth/sign_up { user: {...} } → { token, user } */
export const signUp = async (input: SignUpInput): Promise<CurrentUser> => {
  if (USE_MOCKS) {
    const user = await mockSignUp(input);
    setToken(MOCK_TOKEN);
    return user;
  }
  const res = await apiPost<AuthResponse>("/auth/sign_up", { user: input });
  setToken(res.token);
  return res.user;
};

/** POST /auth/sign_in { email, password } → { token, user } */
export const signIn = async (input: SignInInput): Promise<CurrentUser> => {
  if (USE_MOCKS) {
    const user = await mockSignIn(input.email, input.password);
    setToken(MOCK_TOKEN);
    return user;
  }
  const res = await apiPost<AuthResponse>("/auth/sign_in", input);
  setToken(res.token);
  return res.user;
};

/** DELETE /auth/sign_out — always clears the local token. */
export const signOut = async (): Promise<void> => {
  try {
    if (USE_MOCKS) await mockSignOut();
    else await apiDelete("/auth/sign_out");
  } finally {
    clearToken();
  }
};

/** GET /me */
export const getMe = (): Promise<CurrentUser> =>
  USE_MOCKS ? mockGetMe() : apiGet<CurrentUser>("/me");
