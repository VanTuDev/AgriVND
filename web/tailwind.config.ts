import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic tokens — flat hex, single source of truth (MD3 palette
        // below). Previously these resolved via separate HSL CSS vars that
        // drifted from the MD3 export; now bg-primary and bg-primary-container
        // (etc.) always resolve to the same physical color.
        border: "#bfc9c0",
        input: "#bfc9c0",
        ring: "#1b5e3f",
        background: "#f4faff",
        foreground: "#111d23",
        primary: {
          DEFAULT: "#1b5e3f",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#795c51",
          foreground: "#ffffff",
        },
        destructive: {
          DEFAULT: "#ba1a1a",
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#fed7ca",
          foreground: "#404942",
        },
        accent: {
          DEFAULT: "#953200",
          foreground: "#ffffff",
        },
        popover: {
          DEFAULT: "#ffffff",
          foreground: "#111d23",
        },
        card: {
          DEFAULT: "#ffffff",
          foreground: "#111d23",
        },

        "error-container": "#ffdad6",
        "on-tertiary-fixed-variant": "#802a00",
        "outline-variant": "#bfc9c0",
        "surface-container-low": "#e9f6fd",
        "secondary-fixed-dim": "#e4beb2",
        "on-secondary-fixed-variant": "#5b4137",
        "on-tertiary-fixed": "#380d00",
        "on-secondary": "#ffffff",
        "on-primary-fixed-variant": "#085134",
        "on-secondary-container": "#795c51",
        "on-error-container": "#93000a",
        "on-surface-variant": "#404942",
        outline: "#707972",
        "on-tertiary": "#ffffff",
        "on-tertiary-container": "#ffb69c",
        "surface-container": "#e3f0f8",
        "secondary-fixed": "#ffdbce",
        "on-primary": "#ffffff",
        "surface-tint": "#296a4a",
        "on-primary-container": "#93d5ae",
        "surface-variant": "#d7e4ec",
        "inverse-surface": "#263238",
        "surface-dim": "#cfdce4",
        "surface-container-high": "#ddeaf2",
        "secondary-container": "#fed7ca",
        "surface-container-highest": "#d7e4ec",
        "surface-bright": "#f4faff",
        error: "#ba1a1a",
        "on-primary-fixed": "#002112",
        "on-background": "#111d23",
        "inverse-on-surface": "#e6f3fb",
        "tertiary-fixed-dim": "#ffb59a",
        "on-surface": "#111d23",
        "on-secondary-fixed": "#2b160f",
        "tertiary-fixed": "#ffdbcf",
        "surface-container-lowest": "#ffffff",
        tertiary: "#6e2300",
        "on-error": "#ffffff",
        "primary-fixed": "#aef1c8",
        "primary-container": "#1b5e3f",
        "tertiary-container": "#953200",
        "inverse-primary": "#93d5ae",
        "primary-fixed-dim": "#93d5ae",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "1.5rem",
        full: "9999px",
      },
      spacing: {
        xxs: "2px",
        base: "8px",
        xs: "4px",
        sm: "12px",
        md: "20px",
        lg: "32px",
        xl: "48px",
        "2xl": "64px",
        "container-margin": "20px",
        gutter: "16px",
      },
      fontFamily: {
        sans: ["var(--font-be-vietnam-pro)", "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "32px",
          { lineHeight: "40px", letterSpacing: "-0.01em", fontWeight: "700" },
        ],
        "headline-lg": ["24px", { lineHeight: "32px", fontWeight: "600" }],
        "headline-md": ["19px", { lineHeight: "27px", fontWeight: "600" }],
        "title-md": ["17px", { lineHeight: "24px", fontWeight: "600" }],
        "body-lg": ["17px", { lineHeight: "26px", fontWeight: "500" }],
        "body-md": ["15.5px", { lineHeight: "23px", fontWeight: "400" }],
        "label-lg": [
          "13px",
          { lineHeight: "18px", letterSpacing: "0.02em", fontWeight: "600" },
        ],
        "headline-lg-mobile": ["21px", { lineHeight: "28px", fontWeight: "600" }],
        "headline-md-mobile": ["18px", { lineHeight: "25px", fontWeight: "600" }],
      },
      // MD3-style elevation ramp — replaces ad hoc shadow-sm/shadow-lg so
      // cards can express visual depth/hierarchy instead of sitting flat.
      boxShadow: {
        "elevation-1":
          "0 1px 2px 0 rgba(17,29,35,0.08), 0 1px 3px 1px rgba(17,29,35,0.04)",
        "elevation-2":
          "0 1px 2px 0 rgba(17,29,35,0.10), 0 2px 6px 2px rgba(17,29,35,0.08)",
        "elevation-3":
          "0 4px 8px 3px rgba(17,29,35,0.10), 0 1px 3px rgba(17,29,35,0.14)",
        "elevation-4":
          "0 6px 12px 4px rgba(17,29,35,0.12), 0 2px 3px rgba(17,29,35,0.16)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
