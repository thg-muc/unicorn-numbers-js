/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    // Phones in landscape are as wide as tablets but very short. The larger
    // sizes therefore need enough height as well.
    screens: {
      sm: '640px',
      md: { raw: '(min-width: 768px) and (min-height: 600px)' },
      lg: { raw: '(min-width: 1024px) and (min-height: 600px)' },
    },
  },
}
