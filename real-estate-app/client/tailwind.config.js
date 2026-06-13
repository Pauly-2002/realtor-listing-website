/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#ff5a3c',
          hover: '#e04830',
          light: '#fff0ed'
        },
        navy: {
          DEFAULT: '#1a1a2e',
          light: '#252545'
        }
      },
      fontFamily: {
        nunito: ['Nunito', 'sans-serif']
      },
      backgroundImage: {
        'hero': "url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1920&q=80')"
      }
    }
  },
  plugins: []
}
