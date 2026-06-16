/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0faf4',
          100: '#dcf2e6',
          200: '#bbe6cf',
          300: '#86d1ae',
          400: '#4cb583',
          500: '#279662',
          600: '#18784d',
          700: '#0B5D3B',
          800: '#0d4f33',
          900: '#0c412b',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
