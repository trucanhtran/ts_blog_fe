"use client";

// import next
import { useTranslations } from "next-intl";

export interface PasswordToggleProps {
  shown: boolean;
  onToggle: () => void;
  controls: string;
}

/** "Hiện" / "Ẩn" button inside a password field. */
export const PasswordToggle = ({ shown, onToggle, controls }: PasswordToggleProps) => {
  const t = useTranslations("auth");
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-controls={controls}
      aria-label={shown ? t("hidePassword") : t("showPassword")}
      className="h-11 rounded-full px-3 text-sm font-semibold text-ink hover:bg-surface"
    >
      {shown ? t("hide") : t("show")}
    </button>
  );
};

export default PasswordToggle;
