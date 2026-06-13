/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { display: ['"Playfair Display"','serif'], body: ['Inter','sans-serif'] },
      colors: {
        cosmic: { void:'#060314', deep:'#0d0520', earth:'#0a1a0a' },
        violet: { glow:'#c4a0ff', deep:'#7c3aed' },
        gold:   { glow:'#FFD700' },
        sage:   { glow:'#a3c4a8' },
        ember:  { glow:'#ff8c69' },
      },
      keyframes: {
        pulseGlow: { '0%,100%':{opacity:1,transform:'scale(1)'}, '50%':{opacity:.5,transform:'scale(1.1)'} },
        floatUp:   { '0%':{transform:'translateY(0)',opacity:0}, '50%':{opacity:1}, '100%':{transform:'translateY(-40px)',opacity:0} },
      },
      animation: { pulseGlow:'pulseGlow 1.5s infinite', floatUp:'floatUp 6s linear infinite' },
    },
  },
  plugins: [],
};
