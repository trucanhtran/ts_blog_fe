"use client";

// import next
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";

// import component
import { AuthCard } from "@/components/auth/AuthCard";
import { authErrorsFrom, type AuthErrors, type AuthField } from "@/components/auth/authErrors";
import { PasswordToggle } from "@/components/auth/PasswordToggle";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

// import lib
import { EMAIL_PATTERN, PASSWORD_MAX, PASSWORD_MIN, USERNAME_PATTERN } from "@/lib/auth";
import { loginHref, safeNextPath } from "@/lib/paths";

const ORDER: AuthField[] = ["name", "username", "email", "password"];

export const SignupForm = () => {
  const t = useTranslations("auth");
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));
  const { status, signUp } = useAuth();

  const [values, setValues] = useState<Record<AuthField, string>>({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const refs = {
    name: useRef<HTMLInputElement>(null),
    username: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  };

  useEffect(() => {
    if (status === "authenticated") router.replace(next);
  }, [status, next, router]);

  const set = (field: AuthField) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const validate = (): AuthErrors => {
    const found: AuthErrors = {};
    if (!values.name.trim()) found.name = t("errors.required.name");
    if (!values.username) found.username = t("errors.required.username");
    else if (!USERNAME_PATTERN.test(values.username)) found.username = t("errors.invalid.username");
    if (!values.email.trim()) found.email = t("errors.required.email");
    else if (!EMAIL_PATTERN.test(values.email.trim())) found.email = t("errors.invalid.email");
    if (!values.password) found.password = t("errors.required.password");
    else if (values.password.length < PASSWORD_MIN || values.password.length > PASSWORD_MAX)
      found.password = t("errors.length.password");
    return found;
  };

  const focusFirst = (found: AuthErrors) => {
    const first = ORDER.find((field) => found[field]);
    if (first) refs[first].current?.focus();
    return Boolean(first);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const found = validate();
    setErrors(found);
    if (focusFirst(found)) return;

    setSubmitting(true);
    try {
      await signUp({
        name: values.name.trim(),
        username: values.username,
        email: values.email.trim(),
        password: values.password,
      });
      router.replace(next);
    } catch (error) {
      const apiErrors = authErrorsFrom(error, t);
      setErrors(apiErrors);
      focusFirst(apiErrors);
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title={t("signup.title")} subtitle={t("signup.subtitle")}>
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
          ref={refs.name}
          id="signup-name"
          label={t("name")}
          autoComplete="name"
          placeholder={t("namePlaceholder")}
          maxLength={50}
          value={values.name}
          onChange={set("name")}
          error={errors.name}
        />
        <TextField
          ref={refs.username}
          id="signup-username"
          label={t("username")}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={t("usernamePlaceholder")}
          maxLength={30}
          value={values.username}
          onChange={(e) => set("username")({ target: { value: e.target.value.toLowerCase() } })}
          error={errors.username}
          hint={t("usernameHint")}
        />
        <TextField
          ref={refs.email}
          id="signup-email"
          label={t("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          value={values.email}
          onChange={set("email")}
          error={errors.email}
        />
        <TextField
          ref={refs.password}
          id="signup-password"
          label={t("password")}
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder={t("passwordPlaceholder")}
          maxLength={PASSWORD_MAX}
          value={values.password}
          onChange={set("password")}
          error={errors.password}
          trailing={
            <PasswordToggle
              shown={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              controls="signup-password"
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
          {submitting ? t("signup.submitting") : t("signup.submit")}
        </Button>
      </form>
      <p className="mt-1 text-center text-[15px] text-ink">
        {t("signup.hasAccount")}{" "}
        <Link href={loginHref(next)} className="font-bold text-brand-strong hover:text-brand-deep">
          {t("signup.toLogin")}
        </Link>
      </p>
    </AuthCard>
  );
};

export default SignupForm;
