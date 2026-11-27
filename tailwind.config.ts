import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: "#071f49",
        gold: "#c9942e",
        "gold-light": "#e8bd58",
        ink: "#10264a"
      },
      boxShadow: {
        soft: "0 14px 40px rgba(7,31,73,.10)"
      }
    },
  },
  plugins: [],
};
export default config;
