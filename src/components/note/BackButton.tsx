"use client";

// import next
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

// import component
import { ArrowLeftIcon } from "@/components/icons";

/** "Quay lại": back in history when there is somewhere to go back to, else home. */
export const BackButton = () => {
  const t = useTranslations("detail");
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <button
      type="button"
      onClick={goBack}
      className="my-2 ml-2 inline-flex h-11 items-center gap-1.5 rounded-full pl-2 pr-3.5 text-[15px] font-semibold text-ink hover:bg-surface md:ml-0"
    >
      <ArrowLeftIcon size={20} />
      {t("back")}
    </button>
  );
};

export default BackButton;
