"use client";

// import next
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { ButtonLink } from "@/components/ui/Button";

// import lib
import { loginHref, profileHref, signupHref } from "@/lib/paths";

/** /me: your own profile when signed in, otherwise an invitation to sign in. */
export const AccountPanel = () => {
  const t = useTranslations("account");
  const tc = useTranslations("common");
  const { status, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace(profileHref(user.username));
  }, [user, router]);

  if (status === "loading" || user) {
    return (
      <p role="status" className="py-20 text-center text-base text-muted">
        {tc("loading")}
      </p>
    );
  }

  return (
    <section className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
      <LogoMark size={72} tone="pink" />
      <h1 className="mt-6 text-2xl font-bold text-ink">{t("guestTitle")}</h1>
      <p className="mt-2 text-base text-muted">{t("guestBody")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href={loginHref("/me")} size="lg" className="font-bold">
          {t("signIn")}
        </ButtonLink>
        <ButtonLink href={signupHref("/me")} variant="secondary" size="lg" className="font-bold">
          {t("signUp")}
        </ButtonLink>
      </div>
    </section>
  );
};

export default AccountPanel;
