/** @type {import('tailwindcss').Config} */
module.exports = {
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
        display: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
        'testimonial-slide': 'testimonial-slide 18s ease-in-out infinite',
        'soft-pulse': 'soft-pulse 3s ease-in-out infinite',
        orbit: 'orbit calc(var(--duration)*1s) linear infinite',
      },
      keyframes: {
        'word-cycle': {
          '0%, 18%': { transform: 'translateY(0)' },
          '25%, 43%': { transform: 'translateY(-2.75rem)' },
          '50%, 68%': { transform: 'translateY(-5.5rem)' },
          '75%, 93%': { transform: 'translateY(-8.25rem)' },
          '100%': { transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'testimonial-slide': {
          '0%, 24%': { transform: 'translateX(0)' },
          '33%, 57%': { transform: 'translateX(-100%)' },
          '66%, 90%': { transform: 'translateX(-200%)' },
          '100%': { transform: 'translateX(0)' },
        },
'soft-pulse': {
           '0%, 100%': { opacity: '0.65', transform: 'scale(1)' },
           '50%': { opacity: '1', transform: 'scale(1.04)' },
         },
         orbit: {
           '0%': { transform: 'rotate(0deg)' },
           '100%': { transform: 'rotate(360deg)' },
         },
       },
    },
  },
  plugins: [],
}
