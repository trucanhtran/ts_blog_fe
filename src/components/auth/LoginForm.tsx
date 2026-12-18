"use client";

// import next
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";

// import component
import { AuthCard } from "@/components/auth/AuthCard";
import { authErrorsFrom, type AuthErrors } from "@/components/auth/authErrors";
import { PasswordToggle } from "@/components/auth/PasswordToggle";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

// import lib
import { EMAIL_PATTERN } from "@/lib/auth";
import { safeNextPath, signupHref } from "@/lib/paths";

export const LoginForm = () => {
  const t = useTranslations("auth");
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));
  const { status, signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Already signed in (or just signed in): go where the user was heading.
  useEffect(() => {
    if (status === "authenticated") router.replace(next);
  }, [status, next, router]);

  const validate = (): AuthErrors => {
    const found: AuthErrors = {};
    if (!email.trim()) found.email = t("errors.required.email");
    else if (!EMAIL_PATTERN.test(email.trim())) found.email = t("errors.invalid.email");
    if (!password) found.password = t("errors.required.password");
    return found;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const found = validate();
    setErrors(found);
    if (found.email) return emailRef.current?.focus();
    if (found.password) return passwordRef.current?.focus();

    setSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      router.replace(next);
    } catch (error) {
      setErrors(authErrorsFrom(error, t));
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title={t("login.title")} subtitle={t("login.subtitle")}>
      <form noValidate onSubmit={onSubmit} className="mt-1 flex flex-col gap-3.5">
        {errors.form && (
          <p
            role="alert"
            className="rounded-[14px] bg-tint px-4 py-3 text-sm font-semibold text-brand-deep"
          >
            {errors.form}
          </p>
        )}
        <TextField
          ref={emailRef}
          id="login-email"
          label={t("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <TextField
          ref={passwordRef}
          id="login-password"
          label={t("password")}
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder={t("passwordPlaceholder")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          trailing={
            <PasswordToggle
              shown={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              controls="login-password"
            />
          }
        />
        <Button
          type="submit"
          size="lg"
          fullWidth
          disabled={submitting}
          className="text-base font-bold"
        >
          {submitting ? t("login.submitting") : t("login.submit")}
        </Button>
      </form>
      <p className="mt-1 text-center text-[15px] text-ink">
        {t("login.noAccount")}{" "}
        <Link href={signupHref(next)} className="font-bold text-brand-strong hover:text-brand-deep">
          {t("login.toSignup")}
        </Link>
      </p>
    </AuthCard>
  );
};

export default LoginForm;
