"use client";

// import next
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

// import component
import { AccountMenu } from "@/components/account/AccountMenu";
import { LogoMark } from "@/components/brand/Logo";
import { PlusIcon, SearchIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";

// import lib
import { searchHref } from "@/lib/paths";

/**
 * Sticky top bar.
 * - Desktop: search field + "Tạo note" + account menu (or "Đăng nhập").
 * - Mobile: logo + name + search shortcut (navigation lives in the bottom tab bar).
 */
export const TopBar = () => {
  const t = useTranslations("nav");
  const ts = useTranslations("search");
  const router = useRouter();

  return (
    <>
      <header className="sticky top-0 z-30 hidden items-center gap-3 bg-white/95 px-6 py-4 backdrop-blur md:flex">
        <form
          role="search"
          action="/explore"
          onSubmit={(event) => {
            // Navigate in the app; `action` stays as the no-JavaScript fallback.
            event.preventDefault();
            const q = new FormData(event.currentTarget).get("q");
            router.push(searchHref(typeof q === "string" ? q : ""));
          }}
          className="flex h-12 min-w-0 flex-1 items-center gap-1 rounded-full bg-surface pl-1 pr-5 focus-within:ring-2 focus-within:ring-brand-strong"
        >
          <button
            type="submit"
            aria-label={ts("submit")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-hover"
          >
            <SearchIcon size={20} />
          </button>
          <label htmlFor="global-search" className="sr-only">
            {ts("label")}
          </label>
          <input
            id="global-search"
            name="q"
            type="search"
            placeholder={ts("placeholder")}
            className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
          />
        </form>
        <ButtonLink href="/create" size="lg" className="font-bold">
          <PlusIcon size={18} />
          {t("create")}
        </ButtonLink>
        <AccountMenu />
      </header>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-white pl-4 pr-2 md:hidden">
        <Link
          href="/"
          aria-label={t("brandHome")}
          className="flex min-h-11 flex-1 items-center gap-2 text-ink hover:text-ink"
        >
          <LogoMark size={32} tone="pink" />
          <span className="text-lg font-bold">Today Story</span>
        </Link>
        <Link
          href="/explore"
          aria-label={ts("submit")}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface hover:text-ink"
        >
          <SearchIcon />
        </Link>
      </header>
    </>
  );
};

export default TopBar;
