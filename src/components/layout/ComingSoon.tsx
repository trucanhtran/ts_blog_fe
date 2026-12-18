// import next
import { useTranslations } from "next-intl";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

export interface ComingSoonProps {
  /** Key under `pages` in the messages files. */
  page: "explore" | "create" | "notifications" | "me" | "note";
}

/** Placeholder for destinations scheduled in later sprints, so navigation never 404s. */
export const ComingSoon = ({ page }: ComingSoonProps) => {
  const t = useTranslations("pages");
  const tc = useTranslations("comingSoon");

  return (
    <section className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
      <LogoMark size={72} tone="pink" />
      <h1 className="mt-6 text-2xl font-bold text-ink">{t(`${page}.title`)}</h1>
      <p className="mt-2 text-base text-muted">{tc("body")}</p>
      <ButtonLink href="/" variant="secondary" className="mt-6">
        {tc("backHome")}
      </ButtonLink>
    </section>
  );
};

export default ComingSoon;
