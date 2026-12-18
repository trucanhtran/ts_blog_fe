// import test
import { render, type RenderOptions } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement, ReactNode } from "react";

// import messages
import vi from "@/i18n/messages/vi.json";

const Providers = ({ children }: { children: ReactNode }) => (
  <NextIntlClientProvider locale="vi" messages={vi} timeZone="Asia/Ho_Chi_Minh">
    {children}
  </NextIntlClientProvider>
);

/** Render with the Vietnamese messages (the default locale). */
export const renderWithIntl = (ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) =>
  render(ui, { wrapper: Providers, ...options });
