// import lib
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** Toggleable filter pill (topics). 44px tall for touch. */
export const Chip = ({ selected = false, className, type = "button", ...props }: ChipProps) => (
  <button
    type={type}
    aria-pressed={selected}
    className={cn(
      "inline-flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors md:px-[18px] md:text-[15px]",
      selected ? "bg-brand text-on-brand" : "bg-surface text-ink hover:bg-surface-hover",
      className
    )}
    {...props}
  />
);

export default Chip;
