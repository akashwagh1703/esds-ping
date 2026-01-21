export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f2f7',
          100: '#b3d9e8',
          200: '#80c0d9',
          300: '#4da7ca',
          400: '#2693bf',
          500: '#1a7a9e',
          600: '#156a8a',
          700: '#105a76',
          800: '#0b4a62',
          900: '#063a4e',
        },
        esds: {
          blue: '#1a7a9e',
          'blue-hover': '#156a8a',
          'blue-dark': '#105a76',
          green: '#9bc9b6',
          'green-light': '#b8d9ca',
          'cloud-blue': '#dff0f6',
          'cloud-light': '#f0f8fa',
          white: '#ffffff',
          'card-bg': '#f7fbfd',
          text: '#2c3e50',
          'text-secondary': '#6b7c86',
          'text-disabled': '#a0b4c0',
          border: '#e6f2f6',
          error: '#e57373',
        },
        wati: {
          green: '#1a7a9e',
          'green-dark': '#156a8a',
          'green-light': '#9bc9b6',
          sidebar: '#f7fbfd',
          'sidebar-hover': '#dff0f6',
          'sidebar-active': '#187497',
          'sidebar-active-hover': '#146685',
          background: '#ffffff',
          'card-bg': '#f7fbfd',
          border: '#e6f2f6',
          text: '#2c3e50',
          'text-light': '#6b7c86',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'scale-in': 'scaleIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-slow': 'bounce 2s infinite',
        'wave': 'wave 3s ease-in-out infinite',
        'wave-delayed': 'wave 3s ease-in-out 1s infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out 2s infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        wave: {
          '0%, 100%': {
            transform: 'translateX(-50%) translateY(0) scaleY(1)',
            opacity: '0.3'
          },
          '50%': {
            transform: 'translateX(-50%) translateY(-10px) scaleY(1.1)',
            opacity: '0.5'
          },
        },
        float: {
          '0%, 100%': {
            transform: 'translate(0, 0) scale(1)',
            opacity: '0.6'
          },
          '33%': {
            transform: 'translate(10px, -15px) scale(1.1)',
            opacity: '0.8'
          },
          '66%': {
            transform: 'translate(-10px, 10px) scale(0.9)',
            opacity: '0.4'
          },
        },
        pulseGlow: {
          '0%, 100%': {
            boxShadow: '0 0 10px rgba(24, 116, 151, 0.4), 0 0 20px rgba(24, 116, 151, 0.2)',
          },
          '50%': {
            boxShadow: '0 0 20px rgba(24, 116, 151, 0.6), 0 0 30px rgba(24, 116, 151, 0.3)',
          },
        },
        shimmer: {
          '0%': {
            backgroundPosition: '-200% 0',
          },
          '100%': {
            backgroundPosition: '200% 0',
          },
        },
      },
    },
  },
  plugins: [],
}
