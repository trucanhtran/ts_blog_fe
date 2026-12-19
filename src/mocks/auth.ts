// Mock auth: any well-formed credentials work. The "session" survives reloads via localStorage.

import { mockApiError, mockDelay } from "@/mocks/delay";
import type { CurrentUser } from "@/types/user";

export const MOCK_USER_ID = 99;
export const MOCK_TOKEN = "mock-token";
const USER_KEY = "ts:mock-user";

const read = (): CurrentUser | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as CurrentUser) : null;
  } catch {
    return null;
  }
};

const write = (user: CurrentUser | null): void => {
  if (typeof window === "undefined") return;
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
};

const nameFromEmail = (email: string): string => {
  const local = email.split("@")[0] || "ban";
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

const makeUser = (email: string, name?: string, username?: string): CurrentUser => ({
  id: MOCK_USER_ID,
  username:
    username ??
    (email
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9_.]/g, "")
      .slice(0, 30) ||
      "ban.moi"),
  name: name ?? nameFromEmail(email),
  email: email.toLowerCase(),
  bio: null,
  avatar_url: null,
  created_at: new Date().toISOString(),
});

export const mockSignIn = async (email: string, password: string): Promise<CurrentUser> => {
  await mockDelay(400);
  if (!email.includes("@") || password.length < 8) {
    throw mockApiError(401, { error: "Invalid email or password" });
  }
  const user = read()?.email === email.toLowerCase() ? read()! : makeUser(email);
  write(user);
  return user;
};

export const mockSignUp = async (input: {
  username: string;
  name: string;
  email: string;
  password: string;
}): Promise<CurrentUser> => {
  await mockDelay(500);
  if (input.username === "taken") {
    throw mockApiError(422, { errors: ["Username has already been taken"] });
  }
  const user = makeUser(input.email, input.name, input.username.toLowerCase());
  write(user);
  return user;
};

export const mockGetMe = async (): Promise<CurrentUser> => {
  await mockDelay(150);
  const user = read();
  if (!user) throw mockApiError(401, { error: "Unauthorized" });
  return user;
};

export const mockSignOut = async (): Promise<void> => {
  await mockDelay(150);
  write(null);
};

/** PATCH /me in mock mode: updates the stored user. */
export const mockUpdateMe = async (
  changes: Partial<Pick<CurrentUser, "name" | "username" | "bio" | "avatar_url">>
): Promise<CurrentUser> => {
  await mockDelay(400);
  const user = read();
  if (!user) throw mockApiError(401, { error: "Unauthorized" });
  if (changes.username === "taken") {
    throw mockApiError(422, { errors: ["Username has already been taken"] });
  }
  const next = { ...user, ...changes };
  write(next);
  return next;
};
