/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1a202c',
        secondary: '#2d3748',
        accent: '#3182ce',
        'accent-hover': '#2c5282',
        text: '#1f2937',
        'text-light': '#6b7280',
        border: '#e5e7eb',
        background: '#f9fafb',
      },
      fontFamily: {
        sans: ['Open Sans', 'Arial', 'sans-serif'],
        heading: ['Roboto', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
