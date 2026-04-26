
export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        brand: {
          ivory:    '#F7F5F0',
          blush:    '#EDF0E8',
          espresso: '#2A3728',
          brown:    '#3D4F3A',
          taupe:    '#7A8C76',
          rose:     '#5C8A5A',
          gold:     '#C8A96E',
          peach:    '#EDF0E8',
          sage:     '#A8C5A0',
          beige:    '#D4DDD1',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans:  ['"DM Sans"', 'sans-serif'],
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'shimmer': 'shimmer 2s infinite linear',
      },
      keyframes: {
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        }
      },
      transitionTimingFunction: {
        'entrance': 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    },
  },
  plugins: [],
}
