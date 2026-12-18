// Map API auth errors onto form fields. Rails sends full messages such as
// "Username has already been taken" or "Password is too short (minimum is 8 characters)".

// import lib
import { getApiErrorList, getApiStatus } from "@/lib/api";

export type AuthField = "name" | "username" | "email" | "password";
export type AuthErrors = Partial<Record<AuthField | "form", string>>;

type Translate = (key: string, values?: Record<string, string | number>) => string;

const FIELD_PREFIXES: [AuthField, RegExp][] = [
  ["username", /^username\b/i],
  ["email", /^email\b/i],
  ["password", /^password\b/i],
  ["name", /^name\b/i],
];

const localize = (field: AuthField, message: string, t: Translate): string => {
  if (/already been taken/i.test(message)) return t(`errors.taken.${field}`);
  if (/can't be blank|can’t be blank/i.test(message)) return t(`errors.required.${field}`);
  if (/is invalid/i.test(message)) return t(`errors.invalid.${field}`);
  if (/too short|too long/i.test(message)) return t(`errors.length.${field}`);
  return message;
};

/** Field-level messages from a failed sign-in / sign-up request. */
export const authErrorsFrom = (error: unknown, t: Translate): AuthErrors => {
  const status = getApiStatus(error);
  if (status === null) return { form: t("errors.network") };
  if (status === 401) return { form: t("errors.invalidCredentials") };
  if (status === 429) return { form: t("errors.rateLimited") };

  const result: AuthErrors = {};
  const loose: string[] = [];
  for (const message of getApiErrorList(error)) {
    const match = FIELD_PREFIXES.find(([, pattern]) => pattern.test(message));
    if (match && !result[match[0]]) result[match[0]] = localize(match[0], message, t);
    else if (!match) loose.push(message);
  }
  if (loose.length > 0) result.form = loose.join(" ");
  if (Object.keys(result).length === 0) result.form = t("errors.generic");
  return result;
};
