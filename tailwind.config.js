/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
    "./error.vue",
  ],
  theme: {
    extend: {
      // Identidade do Cantuária. Os nomes são os antigos; os valores vêm da paleta em main.css
      colors: {
        'cantuaria-cream': '#F2F4F8',
        'cantuaria-charcoal': '#171A2E',
        'cantuaria-oxford': '#1E2C5C',
        'cantuaria-crimson': '#7A1E2E',
        'cantuaria-gold': '#C99B45',
      },
      fontFamily: {
        serif: ['Baskervville', 'Georgia', 'serif'],
        sans: ['Hanken Grotesk', 'system-ui', 'sans-serif'],
        leitura: ['Literata', 'Georgia', 'serif'],
      },
      typography: {
        DEFAULT: {
          css: {
            color: '#171A2E',
            h1: { fontFamily: 'Baskervville' },
            h2: { fontFamily: 'Baskervville' },
            h3: { fontFamily: 'Baskervville' },
          },
        },
      },
    },
  },
  plugins: [],
}
