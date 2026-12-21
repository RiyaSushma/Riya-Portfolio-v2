import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        // theme-aware: white = foreground, black = page background
        white: "rgb(var(--c-fg) / <alpha-value>)",
        black: "rgb(var(--c-bg) / <alpha-value>)",
        snow: "#ffffff",
        panel: {
          DEFAULT: "rgb(var(--c-panel) / <alpha-value>)",
          2: "rgb(var(--c-panel-2) / <alpha-value>)",
        },
        bg: "var(--bg)",
        "bg-2": "var(--bg-2)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        ink: "var(--ink)",
        "ink-2": "var(--ink-2)",
        "dark-grey": "var(--dark-grey)",
        "dark-purple": "var(--dark-purple)",
        muted: "var(--muted)",
        violet: {
          DEFAULT: "var(--violet)",
          deep: "var(--violet-deep)",
        },
        pink: {
          DEFAULT: "var(--pink)",
          soft: "var(--pink-soft)",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease forwards",
        "slide-up": "slideUp 0.6s cubic-bezier(0.22, 0.61, 0.36, 1) forwards",
        marquee: "marquee 32s linear infinite",
        "pin-ripple": "pinRipple 6s ease-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pinRipple: {
          "0%": { opacity: "0", transform: "scale(0)" },
          "30%": { opacity: "1" },
          "60%": { opacity: "0.5" },
          "100%": { opacity: "0", transform: "scale(1)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
