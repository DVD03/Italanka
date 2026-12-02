import type { Config } from "tailwindcss";

// Brand accent: Italanka Crimson. The whole `red` scale is remapped so every
// red-* utility in the codebase uses the brand colour on the white theme.
const crimson = {
  50: "#fff1f3",
  100: "#ffe0e5",
  200: "#ffc6cf",
  300: "#ff9cab",
  400: "#f2546b",
  500: "#e0233f",
  600: "#c8102e",
  700: "#a80d27",
  800: "#8b0f25",
  900: "#751224",
  950: "#42040f",
};

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        red: crimson,
        crimson,
        ink: "#111114",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(17,17,20,0.04), 0 8px 24px -12px rgba(17,17,20,0.12)",
        lift: "0 2px 4px rgba(17,17,20,0.04), 0 24px 48px -20px rgba(17,17,20,0.22)",
        glow: "0 12px 32px -10px rgba(200,16,46,0.45)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float-subtle": "floatSubtle 6s ease-in-out infinite",
        "spin-slow": "spin 28s linear infinite",
        "spin-slower": "spin 60s linear infinite",
        marquee: "marquee 40s linear infinite",
        shimmer: "shimmer 2.4s linear infinite",
      },
      keyframes: {
        floatSubtle: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
