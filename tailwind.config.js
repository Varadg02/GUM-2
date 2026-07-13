/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-green': '#0F5C3F',
        'saffron': '#FF9933',
        'orange': '#FF8C00',
      }
    },
  },
  plugins: [],
}