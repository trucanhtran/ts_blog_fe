"use client";

// import next
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { NAV_ITEMS, isActivePath } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";

// import lib
import { cn } from "@/lib/cn";

export interface SideRailProps {
  notificationCount?: number;
}

/** Desktop (≥768px) icon rail, fixed on the left. */
export const SideRail = ({ notificationCount = 0 }: SideRailProps) => {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <nav
      aria-label={t("primary")}
      className="fixed inset-y-0 left-0 z-40 hidden w-rail flex-col items-center gap-2 border-r border-line bg-white px-3 py-4 md:flex"
    >
      <Link
        href="/"
        aria-label={t("brandHome")}
        className="mb-2 flex h-12 w-12 items-center justify-center rounded-[14px]"
      >
        <LogoMark size={40} tone="pink" />
      </Link>

      <ul className="flex flex-col items-center gap-2">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active = isActivePath(href, pathname, user?.username);
          const label =
            key === "notifications" && notificationCount > 0
              ? t("notificationsUnread", { count: notificationCount })
              : t(key);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex h-12 w-12 items-center justify-center rounded-[14px] transition-colors",
                  active
                    ? "bg-ink text-white hover:text-white"
                    : "text-ink hover:bg-surface hover:text-ink"
                )}
              >
                {key === "me" && user ? (
                  <Avatar
                    name={user.name}
                    src={user.avatar_url}
                    size={28}
                    tone="brand"
                    decorative
                  />
                ) : (
                  <Icon />
                )}
                {key === "notifications" && notificationCount > 0 && (
                  <span
                    aria-hidden
                    className="absolute right-[11px] top-[10px] h-[9px] w-[9px] rounded-full border-2 border-white bg-brand"
                  />
                )}
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {t(key)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default SideRail;
