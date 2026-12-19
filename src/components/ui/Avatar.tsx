// import lib
import Image from "next/image";
import { cn } from "@/lib/cn";

// import theme
import { avatarTones } from "@/theme/tokens";

export interface AvatarProps {
  name: string;
  src?: string | null;
  /** Diameter in px. */
  size?: number;
  /** Stable number (e.g. user id) that picks the fallback colour. */
  seed?: number;
  /** "brand" = pink tint + deep pink initials (the signed-in user). */
  tone?: "auto" | "brand";
  /** Hide from assistive tech when the name is already printed next to it. */
  decorative?: boolean;
  className?: string;
}

export const initialsOf = (name: string, max = 2): string => {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  const picks = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return picks
    .slice(0, max)
    .map((w) => w.charAt(0).toLocaleUpperCase("vi"))
    .join("");
};

export const Avatar = ({
  name,
  src,
  size = 40,
  seed = 0,
  tone = "auto",
  decorative = false,
  className,
}: AvatarProps) => {
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name };
  const style = { width: size, height: size };

  if (src) {
    return (
      <span
        className={cn("relative inline-block shrink-0 overflow-hidden rounded-full", className)}
        style={style}
        {...a11y}
      >
        <Image src={src} alt="" fill unoptimized sizes={`${size}px`} className="object-cover" />
      </span>
    );
  }

  const bg = tone === "brand" ? undefined : avatarTones[Math.abs(seed) % avatarTones.length];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold leading-none",
        tone === "brand" ? "bg-tint text-brand-deep" : "text-ink",
        className
      )}
      style={{ ...style, backgroundColor: bg, fontSize: Math.max(9, Math.round(size * 0.38)) }}
      {...a11y}
    >
      {initialsOf(name, size <= 24 ? 1 : 2)}
    </span>
  );
};

export default Avatar;
