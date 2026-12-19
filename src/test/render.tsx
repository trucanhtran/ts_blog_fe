// import test
import { render, type RenderOptions } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement, ReactNode } from "react";

// import component
import { AuthContext, type AuthContextValue } from "@/components/providers/AuthProvider";
import { ToastContext } from "@/components/providers/ToastProvider";

// import messages
import vi from "@/i18n/messages/vi.json";

// import types
import type { CurrentUser } from "@/types/user";

const Providers = ({ children }: { children: ReactNode }) => (
  <NextIntlClientProvider locale="vi" messages={vi} timeZone="Asia/Ho_Chi_Minh">
    {children}
  </NextIntlClientProvider>
);

/** Render with the Vietnamese messages (the default locale). */
export const renderWithIntl = (ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) =>
  render(ui, { wrapper: Providers, ...options });

export const TEST_USER: CurrentUser = {
  id: 99,
  username: "ban.moi",
  name: "Bạn Mới",
  email: "ban@email.com",
  bio: null,
  avatar_url: null,
};

const reject = () => Promise.reject(new Error("not stubbed"));

/** An auth context value; signed in as TEST_USER unless overridden. */
export const makeAuth = (overrides: Partial<AuthContextValue> = {}): AuthContextValue => ({
  user: TEST_USER,
  status: "authenticated",
  signIn: reject,
  signUp: reject,
  signOut: reject,
  refresh: reject,
  setUser: () => undefined,
  ...overrides,
});

export const ANONYMOUS: Partial<AuthContextValue> = { user: null, status: "anonymous" };

/** Render with messages + a fixed auth state + a toast spy. */
export const renderWithProviders = (
  ui: ReactElement,
  {
    auth = makeAuth(),
    showToast = () => {},
    ...options
  }: Omit<RenderOptions, "wrapper"> & {
    auth?: AuthContextValue;
    showToast?: (message: string) => void;
  } = {}
) =>
  render(ui, {
    wrapper: ({ children }) => (
      <Providers>
        <AuthContext.Provider value={auth}>
          <ToastContext.Provider value={{ showToast }}>{children}</ToastContext.Provider>
        </AuthContext.Provider>
      </Providers>
    ),
    ...options,
  });
