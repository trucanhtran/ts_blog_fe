"use client";

// import next
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

// import component
import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { SideRail } from "@/components/layout/SideRail";
import { TopBar } from "@/components/layout/TopBar";

export interface AppShellProps {
  children: ReactNode;
  /** Unread notifications (0 hides the badge). Wired to the API in Sprint 3. */
  notificationCount?: number;
}

/**
 * App frame from the wireframes:
 * - ≥768px: left icon rail + sticky top bar (search, create, profile).
 * - <768px: compact header + bottom tab bar (safe-area aware).
 */
export const AppShell = ({ children, notificationCount = 0 }: AppShellProps) => {
  const t = useTranslations("nav");

  return (
    <div className="min-h-screen bg-white">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-ink font-semibold text-white hover:text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:px-4 focus:py-2"
      >
        {t("skipToContent")}
      </a>
      <SideRail notificationCount={notificationCount} />
      <div className="md:pl-rail">
        <TopBar />
        <main
          id="main"
          tabIndex={-1}
          className="pb-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom))] focus:outline-none md:pb-0"
        >
          {children}
        </main>
      </div>
      <BottomTabBar notificationCount={notificationCount} />
    </div>
  );
};

export default AppShell;
