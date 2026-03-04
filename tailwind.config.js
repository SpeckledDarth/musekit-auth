/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./preview/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "./node_modules/@musekit/design-system/src/**/*.{ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#6d28d9",
          700: "#5b21b6",
        },
        error: "#ef4444",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
