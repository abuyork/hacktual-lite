/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Phase color tokens — match the CLI / server.py
        "phase-recon":   "#22d3ee", // cyan-400
        "phase-probe":   "#60a5fa", // blue-400
        "phase-scan":    "#fbbf24", // amber-400
        "phase-exploit": "#f87171", // red-400
        "phase-post":    "#e879f9", // fuchsia-400
        "phase-report":  "#34d399", // emerald-400
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Menlo"', '"Consolas"', "monospace"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      animation: {
        "pulse-soft": "pulse-soft 1.6s ease-in-out infinite",
        "fade-up":    "fade-up 220ms ease-out",
        "blink":      "blink 1.1s steps(1) infinite",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.45" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "blink": {
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
