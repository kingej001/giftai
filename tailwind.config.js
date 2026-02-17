/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 🦌 BOHBOOverse signature color palette ✨
        'boh-primary': '#FFB6E5',        // Signature BOHBOO pink
        'boh-primary-hover': '#FF9ECD',  // Hover/active pink
        'boh-accent': '#D7B4FF',         // Accent purple
        'boh-mint': '#A2F7C2',           // Success/happy mint
        'boh-bg': '#FEFAFF',             // Background light
        'boh-bg-alt': '#FFF8FC',         // Alternative bg
        'boh-bg-gradient-start': '#E8F5E9', // Mint gradient start
        'boh-bg-gradient-end': '#F3E5F5',   // Purple gradient end
        'boh-text': '#2D1B38',           // Dark text
        'boh-text-secondary': '#5C4770', // Secondary text
        'boh-success': '#9AEDB0',        // Success green
        'boh-error': '#FF9999',          // Error red
        'boh-card': 'rgba(255, 255, 255, 0.5)', // Glass card bg
        'boh-card-solid': '#FFFFFF',     // Solid card
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
      },
      backdropBlur: {
        'glass': '12px',
      },
      boxShadow: {
        'glow-pink': '0 4px 24px rgba(255, 182, 229, 0.4)',
        'glow-purple': '0 4px 24px rgba(215, 180, 255, 0.4)',
        'glow-mint': '0 4px 24px rgba(162, 247, 194, 0.4)',
        'card': '0 8px 32px rgba(45, 27, 56, 0.08)',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'float': 'float 3s ease-in-out infinite',
        'confetti': 'confetti 3s ease-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        confetti: {
          '0%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100px) rotate(180deg)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
