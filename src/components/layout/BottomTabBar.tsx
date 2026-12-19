"use client";

// import next
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

// import component
import { PlusIcon } from "@/components/icons";
import { NAV_ITEMS, isActivePath } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";

// import lib
import { cn } from "@/lib/cn";

export interface BottomTabBarProps {
  notificationCount?: number;
}

/** Mobile (<768px) bottom navigation. Each target is the full 64px-tall cell. */
export const BottomTabBar = ({ notificationCount = 0 }: BottomTabBarProps) => {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <nav
      aria-label={t("primary")}
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white md:hidden"
    >
      <ul className="flex h-tabbar items-stretch">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active = isActivePath(href, pathname, user?.username);
          const isCreate = key === "create";
          const label =
            key === "notifications" && notificationCount > 0
              ? t("notificationsUnread", { count: notificationCount })
              : t(key);
          return (
            <li key={key} className="flex flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={isCreate || label !== t(key) ? label : undefined}
                className={cn(
                  "relative flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
                  active ? "text-ink hover:text-ink" : "text-muted hover:text-ink"
                )}
              >
                {isCreate ? (
                  <span className="flex h-9 w-[52px] items-center justify-center rounded-xl bg-brand text-on-brand">
                    <PlusIcon />
                  </span>
                ) : (
                  <>
                    {key === "me" && user ? (
                      <Avatar
                        name={user.name}
                        src={user.avatar_url}
                        size={24}
                        tone="brand"
                        decorative
                        className={active ? "ring-2 ring-ink" : undefined}
                      />
                    ) : (
                      <Icon />
                    )}
                    <span>{t(key)}</span>
                  </>
                )}
                {key === "notifications" && notificationCount > 0 && (
                  <span
                    aria-hidden
                    className="absolute left-1/2 top-2.5 ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-on-brand"
                  >
                    {notificationCount > 9 ? "9+" : notificationCount}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default BottomTabBar;
