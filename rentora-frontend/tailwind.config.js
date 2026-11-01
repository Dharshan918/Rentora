/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rentora: {
          midnight: "#171A2F",
          indigo: "#5B5FEF",
          teal: "#22C7B8",
          lavender: "#B9B7FF",
          cloud: "#F5F6FC",
          white: "#FFFFFF",
          slate: "#697087",
          amber: "#F3B95F",
          coral: "#E66B70",
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '14px',
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(23, 26, 47, 0.04)',
        'elevated': '0 8px 30px rgba(23, 26, 47, 0.08)',
      }
    },
  },
  plugins: [],
}
