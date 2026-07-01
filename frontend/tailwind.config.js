/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        electric: { DEFAULT: '#0EA5E9', glow: '#38BDF8', dim: '#0369A1' },
        'cyan-neon': '#22D3EE',
        'purple-accent': '#A855F7',
        danger: { DEFAULT: '#EF4444', glow: '#F87171' },
        warning: { DEFAULT: '#F59E0B', glow: '#FCD34D' },
        success: { DEFAULT: '#10B981', glow: '#34D399' },
      },
    },
  },
  plugins: [],
}
