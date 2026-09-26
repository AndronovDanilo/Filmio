// tailwind.config.js
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        filmio: {
          bg: '#0B0F19',
          surface: '#111827',
          card: '#1E293B',
          'card-hover': '#243248',
          border: 'rgba(255, 255, 255, 0.08)',
          accent: '#6366F1',
          'accent-hover': '#4F46E5',
          gold: '#F59E0B',
          danger: '#EF4444',
        }
      },
      fontFamily: {
        body: ['Plus Jakarta Sans', 'Open Sans', 'sans-serif'],
        heading: ['Nunito', 'sans-serif'],
        contrast: ['Righteous', 'sans-serif']
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        glow: '0 0 25px -5px rgba(99, 102, 241, 0.4)',
        gold: '0 0 20px -5px rgba(245, 158, 11, 0.4)',
        card: '0 12px 30px -10px rgba(0, 0, 0, 0.6)',
      },
      animation: {
        highlight: 'highlight 0.5s ease-in-out',
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        highlight: {
          '0%': { transform: 'scaleX(1)' },
          '50%': { transform: 'scaleX(1.03)' },
          '100%': { transform: 'scaleX(1)' },
        },
      },
    },
  },
  variants: {
    extend: {},
  },
  plugins: [],
}