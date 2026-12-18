"use client";

// import next
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, type ReactNode } from "react";

// import component
import { useAuth } from "@/components/providers/AuthProvider";

// import lib
import { loginHref } from "@/lib/paths";

/** Renders children for signed-in users; sends everyone else to /login?next=<this page>. */
export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const t = useTranslations("common");
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "anonymous") router.replace(loginHref(pathname));
  }, [status, router, pathname]);

  if (status !== "authenticated") {
    return (
      <p role="status" className="py-20 text-center text-base text-muted">
        {t("loading")}
      </p>
    );
  }
  return <>{children}</>;
};

export default RequireAuth;
