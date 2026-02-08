/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#D4AF37', // Gold
          50: '#F9F5E3',
          100: '#F4EBC8',
          200: '#EBD893',
          300: '#E2C55E',
          400: '#D4AF37',
          500: '#AA8C2C',
          600: '#806921',
          700: '#554616',
          800: '#2B230B',
          900: '#000000',
        },
        dark: {
          DEFAULT: '#0F172A', // Deep Blue-Black
          bg: '#020617',
          card: '#1E293B',
          input: '#334155',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
