// import next
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, Ref } from "react";

// import lib
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "dark";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const BASE =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";

// Pink buttons always use the dark wine text (#331122) — white on pink fails contrast.
const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover hover:text-on-brand",
  secondary: "bg-surface text-ink hover:bg-surface-hover hover:text-ink",
  ghost: "bg-transparent text-ink hover:bg-surface hover:text-ink",
  dark: "bg-ink text-white hover:bg-black hover:text-white",
};

// `md` (default) and up meet the 44px touch-target minimum.
const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-[15px]",
  icon: "h-11 w-11 p-0",
};

export const buttonClasses = ({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: ButtonStyleOptions = {}): string =>
  cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && "w-full");

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonStyleOptions & { ref?: Ref<HTMLButtonElement> };

export const Button = ({
  variant,
  size,
  fullWidth,
  className,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={cn(buttonClasses({ variant, size, fullWidth }), className)}
    {...props}
  />
);

export type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyleOptions;

/** A link that looks like a button (navigation, not an action). */
export const ButtonLink = ({ variant, size, fullWidth, className, ...props }: ButtonLinkProps) => (
  <Link className={cn(buttonClasses({ variant, size, fullWidth }), className)} {...props} />
);

export default Button;
