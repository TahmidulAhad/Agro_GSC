/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: { 50:'#f0f9f4',100:'#dcf0e3',200:'#bbdfc9',300:'#8ec7a8',400:'#5ca87f',500:'#3a8f62',600:'#2a7250',700:'#1e5c3e',800:'#1a4d34',900:'#16402c' },
        amber: { 400:'#fbbf24',500:'#f59e0b',600:'#d97706',700:'#b45309' }
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 4px 20px rgba(30,92,62,0.08)', lift: '0 8px 30px rgba(30,92,62,0.15)' },
      animation: {
        shake: 'shake 0.5s ease-in-out'
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-8px)' },
          '75%': { transform: 'translateX(8px)' }
        }
      }
    }
  },
  plugins: []
}
