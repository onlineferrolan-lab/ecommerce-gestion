/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ferro: { DEFAULT:'#C40731', 50:'#FEF2F4', 100:'#FDE6EA', 200:'#F9BDC7', 300:'#F5949F', 400:'#E04A5E', 500:'#C40731', 600:'#A3062A', 700:'#820522', 800:'#5F041A', 900:'#3E0310' },
        dark: { DEFAULT:'#2D3436', 50:'#F7F7F8', 100:'#EAEBEC', 200:'#D5D7D8', 300:'#9B9FA1', 400:'#636E72', 500:'#2D3436', 600:'#242A2B', 700:'#1B2021', 800:'#121617', 900:'#0A0D0E' },
      },
      fontFamily: { sans:['DM Sans','system-ui','sans-serif'], display:['Outfit','system-ui','sans-serif'] },
    },
  },
  plugins: [],
}
