/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./lib/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: "#09090b",
        ember: "#ff6a2a",
        honey: "#ffc857",
        cream: "#fff8ea"
      },
      boxShadow: {
        glow: "0 0 40px rgba(255, 106, 42, 0.18)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"]
      }
    }
  },
  plugins: []
};
