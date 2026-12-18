import type { Config } from "tailwindcss";

import { colors } from "./src/theme/tokens";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: colors.brand,
          hover: colors.brandHover,
          strong: colors.brandStrong,
          deep: colors.brandDeep,
        },
        "on-brand": colors.onBrand,
        tint: colors.tint,
        ink: colors.ink,
        muted: colors.muted,
        line: colors.line,
        surface: {
          DEFAULT: colors.surface,
          hover: colors.surfaceHover,
        },
      },
      fontFamily: {
        sans: ["var(--font-be-vietnam-pro)", "system-ui", "sans-serif"],
      },
      spacing: {
        rail: "72px",
        tabbar: "64px",
      },
      keyframes: {
        "like-pop": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.35) rotate(12deg)" },
          "100%": { transform: "scale(1) rotate(0)" },
        },
      },
      animation: {
        "like-pop": "like-pop 320ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
