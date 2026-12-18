/**
 * Only same-site relative paths are allowed as a post-login destination:
 * "/create" is fine; "//evil.example", "https://…" and "javascript:…" fall back to "/".
 */
export const safeNextPath = (next: string | null | undefined, fallback = "/"): string => {
  if (!next || typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
};

/** `/login?next=<path>` (omits `next` for the home page). */
export const loginHref = (next?: string | null): string => {
  const path = safeNextPath(next, "");
  return path && path !== "/" ? `/login?next=${encodeURIComponent(path)}` : "/login";
};

export const signupHref = (next?: string | null): string => {
  const path = safeNextPath(next, "");
  return path && path !== "/" ? `/signup?next=${encodeURIComponent(path)}` : "/signup";
};

export const noteHref = (id: number): string => `/notes/${id}`;
