/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          darkest: '#0D2606',
          dark: '#173404',
          DEFAULT: '#1A4D0A',
          mid: '#2E7D1A',
          light: '#3B6D11',
          accent: '#639922',
          leaf: '#97C459',
          mint: '#C0DD97',
          pale: '#EAF3DE',
          foam: '#f5f9ee',
          sky: '#9FE1CB',
        },
      },
      fontFamily: {
        display: ['Georgia', 'Times New Roman', 'serif'],
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
