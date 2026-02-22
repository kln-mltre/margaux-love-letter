import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // C'est ici qu'on fait le lien avec la font Google
        handwritten: ["var(--font-handwritten)", "cursive"],
      },
      colors: {
        // Nos couleurs personnalisées
        paper: "#fdf6e3",
        ink: "#2c2c2c",
      },
    },
  },
  plugins: [],
};
export default config;