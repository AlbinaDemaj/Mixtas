/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F6F4EF",
        cloud: "#ECE8E1",
        line: "#DDD8CF",
        ink: "#111111",
        graphite: "#2A2A2A",
        stone: "#6E6A64",
        sun: "#FFC83D",
        sale: "#D9442B",
        moss: "#2F7A4D",
      },
      fontFamily: {
        display: ["Syne", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(17,17,17,.05), 0 12px 30px -14px rgba(17,17,17,.18)",
        lift: "0 30px 60px -25px rgba(17,17,17,.35)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        kenburns: { from: { transform: "scale(1.06)" }, to: { transform: "scale(1)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      },
      animation: {
        "fade-in": "fade-in .4s ease-out both",
        kenburns: "kenburns 7s ease-out both",
        marquee: "marquee 30s linear infinite",
      },
    },
  },
  plugins: [],
};
