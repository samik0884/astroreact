/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'astro-primary': '#b9aaff',
        'astro-secondary': '#8c7ae6',
        'astro-dark': '#0f0c29',
        'astro-card': 'rgba(255, 255, 255, 0.1)',
      },
    },
  },
  plugins: [],
}