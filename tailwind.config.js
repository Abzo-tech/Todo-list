/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        primary: "#4f46e5", // violet
        secondary: "#f59e0b", // jaune
        accent: "#10b981", // vert
      },
    },
  },
  plugins: [],
};
