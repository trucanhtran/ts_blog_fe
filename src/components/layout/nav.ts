import type { ComponentType } from "react";

import { profileHref } from "@/lib/paths";

import {
  BellIcon,
  CompassIcon,
  HomeIcon,
  PlusSquareIcon,
  UserIcon,
  type IconProps,
} from "@/components/icons";

export type NavKey = "home" | "explore" | "create" | "notifications" | "me";

export interface NavItem {
  key: NavKey;
  href: string;
  icon: ComponentType<IconProps>;
}

/** Primary destinations — same order on the desktop rail and the mobile tab bar. */
export const NAV_ITEMS: readonly NavItem[] = [
  { key: "home", href: "/", icon: HomeIcon },
  { key: "explore", href: "/explore", icon: CompassIcon },
  { key: "create", href: "/create", icon: PlusSquareIcon },
  { key: "notifications", href: "/notifications", icon: BellIcon },
  { key: "me", href: "/me", icon: UserIcon },
];

/** `username` (the signed-in user's) also makes "/me" active on their own /u/<username>. */
export const isActivePath = (
  href: string,
  pathname: string | null,
  username?: string | null
): boolean => {
  if (!pathname) return false;
  if (href === "/me" && username && pathname === profileHref(username)) return true;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
};
