"use client";

// import next
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { CloseIcon } from "@/components/icons";

export interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** The white card from the Login wireframe: close button, logo tile, heading, form. */
export const AuthCard = ({ title, subtitle, children }: AuthCardProps) => {
  const t = useTranslations("auth");

  return (
    <section
      aria-labelledby="auth-title"
      className="relative flex w-full max-w-[484px] flex-col gap-3.5 rounded-[28px] bg-white px-6 pb-7 pt-8 shadow-[0_8px_40px_rgba(0,0,0,.18)] sm:rounded-[32px] sm:px-10 sm:pb-8 sm:pt-9"
    >
      <Link
        href="/"
        aria-label={t("close")}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface hover:text-ink sm:right-4 sm:top-4"
      >
        <CloseIcon size={20} strokeWidth={2.5} />
      </Link>
      <span className="self-center">
        <LogoMark size={48} tone="pink" />
      </span>
      <div className="text-center">
        <h1
          id="auth-title"
          className="text-2xl font-extrabold text-ink sm:text-[28px] sm:leading-9"
        >
          {title}
        </h1>
        <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>
      </div>
      {children}
      <p className="text-center text-xs leading-[18px] text-muted">{t("terms")}</p>
    </section>
  );
};

export default AuthCard;
