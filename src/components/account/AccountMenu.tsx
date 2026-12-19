"use client";

// import next
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

// import component
import { LogOutIcon, UserIcon } from "@/components/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";

// import lib
import { loginHref, profileHref } from "@/lib/paths";

/** Desktop top-bar account control: avatar + popover when signed in, "Đăng nhập" otherwise. */
export const AccountMenu = () => {
  const t = useTranslations("account");
  const tn = useTranslations("nav");
  const { status, user, signOut } = useAuth();
  const { showToast } = useToast();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (status === "loading") {
    return <span aria-hidden className="h-12 w-12 shrink-0 rounded-full bg-surface" />;
  }

  if (status === "anonymous" || !user) {
    return (
      <ButtonLink href={loginHref(pathname)} variant="secondary" size="lg" className="font-bold">
        {t("signIn")}
      </ButtonLink>
    );
  }

  const onSignOut = async () => {
    setOpen(false);
    await signOut().catch(() => undefined);
    showToast(t("signedOut"));
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t("menuFor", { name: user.name })}
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full"
      >
        <Avatar name={user.name} src={user.avatar_url} size={48} tone="brand" decorative />
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-line bg-white p-2 shadow-[0_8px_32px_rgba(31,31,31,.14)]"
        >
          <div className="flex items-center gap-3 px-3 py-2.5">
            <Avatar name={user.name} src={user.avatar_url} size={40} tone="brand" decorative />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-ink">{user.name}</p>
              <p className="truncate text-[13px] text-muted">@{user.username}</p>
            </div>
          </div>
          <Link
            href={profileHref(user.username)}
            onClick={() => setOpen(false)}
            className="flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold text-ink hover:bg-surface hover:text-ink"
          >
            <UserIcon size={20} />
            {tn("myProfile")}
          </Link>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold text-ink hover:bg-surface"
          >
            <LogOutIcon size={20} />
            {t("signOut")}
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
