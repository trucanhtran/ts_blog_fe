"use client";

// import next
import { useTranslations } from "next-intl";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { LogOutIcon } from "@/components/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";

// import lib
import { loginHref, signupHref } from "@/lib/paths";

/** /me for Sprint 1: who is signed in + sign out. The full profile ships in Sprint 2. */
export const AccountPanel = () => {
  const t = useTranslations("account");
  const tc = useTranslations("common");
  const { status, user, signOut } = useAuth();
  const { showToast } = useToast();

  if (status === "loading") {
    return (
      <p role="status" className="py-20 text-center text-base text-muted">
        {tc("loading")}
      </p>
    );
  }

  if (!user) {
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
  }

  return (
    <section className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center">
      <Avatar name={user.name} src={user.avatar_url} size={96} tone="brand" decorative />
      <h1 className="mt-5 text-2xl font-bold text-ink">{user.name}</h1>
      <p className="mt-1 text-[15px] text-muted">@{user.username}</p>
      <p className="text-[15px] text-muted">{user.email}</p>
      <p className="mt-6 text-sm text-muted">{t("profileSoon")}</p>
      <Button
        variant="secondary"
        size="lg"
        className="mt-6 font-bold"
        onClick={() =>
          void signOut()
            .catch(() => undefined)
            .then(() => showToast(t("signedOut")))
        }
      >
        <LogOutIcon size={18} />
        {t("signOut")}
      </Button>
    </section>
  );
};

export default AccountPanel;
