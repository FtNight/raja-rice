import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#EEF4F0",
          100: "#D6E5DB",
          200: "#AECBB9",
          300: "#7EAA90",
          400: "#4F8365",
          500: "#2D6045",
          600: "#1B4332",
          700: "#143627",
          800: "#0F291D",
          900: "#091B13",
        },
        ivory: {
          DEFAULT: "#FAF8F3",
          50: "#FDFCFA",
          100: "#FAF8F3",
          200: "#F2EDE2",
          300: "#E6DEC9",
        },
        gold: {
          50: "#FBF6E8",
          100: "#F3E6C3",
          200: "#E6CD87",
          300: "#D4AF37",
          400: "#C59B43",
          500: "#A8802F",
          600: "#856322",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair-display)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(20, 54, 39, 0.06), 0 1px 4px -1px rgba(20, 54, 39, 0.04)",
        card: "0 6px 24px -6px rgba(20, 54, 39, 0.08), 0 2px 6px -2px rgba(20, 54, 39, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
