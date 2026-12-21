/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        silk: 'var(--bg-silk)',
        mist: 'var(--bg-mist)',
        obsidian: 'var(--bg-obsidian)',
        champagne: 'var(--accent-gold)',
        champagneDark: 'var(--accent-gold-dark)',
        rosequartz: '#DFC5B8',
        emeraldvelvet: '#1B4332'
      },
      fontFamily: {
        playfair: ['var(--font-heading)', '"Playfair Display"', 'serif'],
        cormorant: ['var(--font-accent)', '"Cormorant Garamond"', 'serif'],
        poppins: ['var(--font-body)', 'Poppins', 'sans-serif']
      },
      animation: {
        'ken-burns': 'kenBurns 24s ease-in-out infinite alternate',
        marquee: 'marquee 36s linear infinite',
        'marquee-reverse': 'marqueeReverse 40s linear infinite',
        'waterfall-up-1': 'waterfallUp 34s linear infinite',
        'waterfall-down-1': 'waterfallDown 30s linear infinite',
        'waterfall-up-2': 'waterfallUp 26s linear infinite',
        'waterfall-down-2': 'waterfallDown 38s linear infinite',
        'waterfall-up-3': 'waterfallUp 31s linear infinite',
        'float-orb': 'floatOrb 10s ease-in-out infinite',
        'float-orb-reverse': 'floatOrbReverse 13s ease-in-out infinite',
        aurora: 'auroraShift 14s ease-in-out infinite alternate',
        shimmer: 'shimmer 3s linear infinite',
        'drift-y': 'driftY 7s ease-in-out infinite'
      },
      keyframes: {
        kenBurns: {
          '0%': { transform: 'scale(1) translate3d(0, 0, 0)' },
          '100%': { transform: 'scale(1.13) translate3d(-1.5%, -1%, 0)' }
        },
        marquee: { '0%': { transform: 'translateX(0%)' }, '100%': { transform: 'translateX(-50%)' } },
        marqueeReverse: { '0%': { transform: 'translateX(-50%)' }, '100%': { transform: 'translateX(0%)' } },
        waterfallUp: { '0%': { transform: 'translate3d(0, 0%, 0)' }, '100%': { transform: 'translate3d(0, -50%, 0)' } },
        waterfallDown: { '0%': { transform: 'translate3d(0, -50%, 0)' }, '100%': { transform: 'translate3d(0, 0%, 0)' } },
        floatOrb: { '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' }, '50%': { transform: 'translate3d(30px,-24px,0) scale(1.08)' } },
        floatOrbReverse: { '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' }, '50%': { transform: 'translate3d(-28px,24px,0) scale(0.94)' } },
        auroraShift: { '0%': { backgroundPosition: '0% 50%' }, '100%': { backgroundPosition: '100% 50%' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        driftY: { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } }
      }
    }
  },
  plugins: []
};
