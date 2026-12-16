/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f5f2ea",
        surface: "#fdfcf8",
        ink: "#17140f",
        inksoft: "#4e4a41",
        muted: "#6e6960",
        accent: {
          DEFAULT: "#a4471f",
          deep: "#7c3115",
          soft: "#f3e4da",
        },
        gold: "#b98a2f",
      },
      maxWidth: {
        content: "72ch",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.4 },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        pulseSoft: "pulseSoft 2.4s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
