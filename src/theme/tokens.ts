/**
 * Today Story (TS) design tokens — single source of truth.
 * Used by tailwind.config.ts and by components that need raw values (SVG fills, placeholders).
 *
 * Contrast rules (WCAG AA, checked):
 * - Text on brand pink must be `onBrand` (#331122, 6.0:1). Never white on pink (~2.8:1).
 * - Pink text / links on white use `brandStrong` (#CC1155, 5.6:1).
 * - Text on the pink tint uses `brandDeep` (#AA1144, 6.6:1).
 */
export const colors = {
  brand: "#FF6688",
  brandHover: "#FF5580",
  brandStrong: "#CC1155",
  brandDeep: "#AA1144",
  onBrand: "#331122",
  tint: "#FFEFF3",
  ink: "#1F1F1F",
  muted: "#5F5F5F",
  line: "#E7E5E4",
  surface: "#F4F4F3",
  surfaceHover: "#ECEAE8",
  white: "#FFFFFF",
} as const;

/** Soft backgrounds for cover placeholders (no image yet). */
export const placeholderTones = ["#ECEAE8", "#F3E4E8", "#E6E9EC", "#F1EDEA", "#E3E0DD"] as const;

/** Avatar fallback backgrounds — all pass AA with `ink` text. */
export const avatarTones = ["#FFC2D1", "#D6D3D1", "#C7D2FE", "#FDE68A", "#BBF7D0"] as const;

export default colors;
