// import lib
import { cn } from "@/lib/cn";

// import theme
import { colors } from "@/theme/tokens";

/**
 * TS logo 03E — a note card with a folded corner and sparkles.
 * The sparkle is the recurring brand motif. Paths live on a 120×120 grid.
 */
export const LOGO_PATHS = {
  card: "M36 20 H74 L94 40 V92 Q94 100 86 100 H36 Q28 100 28 92 V28 Q28 20 36 20 Z",
  fold: "M74 20 V33 Q74 40 81 40 H94 Z",
  sparkle:
    "M58 44 C59.8 57 63 60.5 76 62 C63 63.5 59.8 67 58 80 C56.2 67 53 63.5 40 62 C53 60.5 56.2 57 58 44 Z",
  sparkleSmall:
    "M78 72 C78.7 77 80 78.3 85 79 C80 79.7 78.7 81 78 86 C77.3 81 76 79.7 71 79 C76 78.3 77.3 77 78 72 Z",
  /** Single, larger sparkle used when the mark is 32px or smaller (favicon, mobile header). */
  sparkleSolo:
    "M60 40 C62 56 65.5 60 82 62 C65.5 64 62 68 60 84 C58 68 54.5 64 38 62 C54.5 60 58 56 60 40 Z",
} as const;

/** Sizes at or below this use the simplified single-sparkle mark. */
export const SMALL_MARK_MAX = 32;

export type LogoTone = "pink" | "dark" | "plain";

const TONES: Record<
  LogoTone,
  { tile?: string; card: string; fold: string; foldOpacity: number; sparkle: string }
> = {
  // White card on a pink tile — the default app icon.
  pink: {
    tile: colors.brand,
    card: colors.white,
    fold: colors.brand,
    foldOpacity: 0.45,
    sparkle: colors.brand,
  },
  // Pink card on a dark wine tile.
  dark: {
    tile: colors.onBrand,
    card: colors.brand,
    fold: colors.white,
    foldOpacity: 0.45,
    sparkle: colors.white,
  },
  // No tile: pink card straight on white.
  plain: {
    card: colors.brand,
    fold: colors.onBrand,
    foldOpacity: 0.3,
    sparkle: colors.white,
  },
};

export interface LogoMarkProps {
  /** Rendered size in px (square). */
  size?: number;
  tone?: LogoTone;
  className?: string;
  /** Accessible name. Omit when a parent (e.g. a link) already names it. */
  title?: string;
}

export const LogoMark = ({ size = 40, tone = "pink", className, title }: LogoMarkProps) => {
  const t = TONES[tone];
  const small = size <= SMALL_MARK_MAX;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      data-variant={small ? "small" : "full"}
    >
      {t.tile && <rect width="120" height="120" rx="36" fill={t.tile} />}
      <path d={LOGO_PATHS.card} fill={t.card} />
      {small ? (
        <path d={LOGO_PATHS.sparkleSolo} fill={t.sparkle} />
      ) : (
        <>
          <path d={LOGO_PATHS.fold} fill={t.fold} opacity={t.foldOpacity} />
          <path d={LOGO_PATHS.sparkle} fill={t.sparkle} />
          <path d={LOGO_PATHS.sparkleSmall} fill={t.sparkle} />
        </>
      )}
    </svg>
  );
};

export interface LogoProps extends Omit<LogoMarkProps, "title"> {
  /** "short" shows "TS", "full" shows "Today Story". */
  wordmark?: "short" | "full";
}

/** Lockup: mark + wordmark. Decorative — wrap it in a named link. */
export const Logo = ({ size = 32, tone = "pink", wordmark = "short", className }: LogoProps) => (
  <span className={cn("inline-flex items-center gap-2", className)}>
    <LogoMark size={size} tone={tone} />
    <span
      className={cn(
        "font-bold leading-none text-ink",
        wordmark === "short" ? "text-xl tracking-tight" : "text-lg"
      )}
    >
      {wordmark === "short" ? "TS" : "Today Story"}
    </span>
  </span>
);

export default Logo;
