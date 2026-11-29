/** @type {import('tailwindcss').Config} */
// Tokens de la dirección "sala de operaciones": ink/navy + dorado del logo,
// cian para fibra, verde LED para tecnología. Las variantes "-t" son las únicas
// que pueden ir como TEXTO sobre fondo claro (contraste AA ≥ 4.5:1).
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050E1C",
        navy: {
          DEFAULT: "#0B1F3A",
          light: "#143055",
          deep: "#061525",
        },
        paper: "#F4F6F9",
        body: "#34455E",
        mist: "#A9B8CC",
        gold: {
          DEFAULT: "#C9A227",
          light: "#E0BD4F",
          dark: "#A4841C",
          t: "#7A5F0A",
        },
        cyan: {
          DEFAULT: "#3CD6E8",
          t: "#0A6577",
        },
        led: {
          DEFAULT: "#4ADE9A",
          t: "#0B6B43",
        },
      },
      fontFamily: {
        display: ['"Big Shoulders Display"', "Impact", "system-ui", "sans-serif"],
        body: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        gold: "0 12px 40px -12px rgba(201, 162, 39, 0.45)",
        card: "0 1px 2px rgba(5,14,28,.06), 0 8px 24px -12px rgba(5,14,28,.18)",
        lift: "0 2px 4px rgba(5,14,28,.08), 0 22px 44px -18px rgba(5,14,28,.38)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(28px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pop: {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.25)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        float: "float 6s ease-in-out infinite",
        pop: "pop 150ms ease-out",
      },
    },
  },
  plugins: [],
};
