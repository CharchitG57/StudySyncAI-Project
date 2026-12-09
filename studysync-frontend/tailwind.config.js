/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101828',
          light: '#1D2939',
          dark: '#0C111D',
        },
        paper: {
          DEFAULT: '#FAF9F6',
          desk: '#F4F1EA',
          card: '#FFFFFF',
          border: '#E8E4DC',
        },
        amber: {
          50: '#FDF8EE',
          100: '#F9ECCF',
          200: '#F4DC9E',
          300: '#ECC56B',
          400: '#E8B345',
          500: '#E8A33D',
          600: '#D48D26',
          700: '#B46F17',
          800: '#8E5416',
          900: '#754516',
        },
        sage: {
          50: '#F2F6F4',
          100: '#DFEAE5',
          200: '#C2D6CE',
          300: '#9DBEB1',
          400: '#7AA192',
          500: '#5C8374',
          600: '#476A5D',
          700: '#365348',
          800: '#2A4038',
          900: '#20322C',
        },
        coral: {
          50: '#FDF2F3',
          100: '#FBE4E6',
          200: '#F7CBD0',
          300: '#F1A5AD',
          400: '#EB7D89',
          500: '#E4626F',
          600: '#D14553',
          700: '#B2303D',
          800: '#932832',
          900: '#7C242C',
        },
        ink: {
          900: '#101828',
          800: '#1E293B',
          700: '#334155',
          600: '#475569',
          500: '#64748B',
          400: '#94A3B8',
          300: '#CBD5E1',
          200: '#E2E8F0',
          100: '#F1F5F9',
          50: '#F8FAFC',
        }
      },
      fontFamily: {
        serif: ['Lora', 'Source Serif 4', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(16, 24, 40, 0.05), 0 1px 2px 0 rgba(16, 24, 40, 0.03)',
        card: '0 2px 8px -2px rgba(16, 24, 40, 0.08), 0 1px 4px -1px rgba(16, 24, 40, 0.04)',
        elevated: '0 12px 24px -6px rgba(16, 24, 40, 0.12), 0 4px 8px -2px rgba(16, 24, 40, 0.06)',
      }
    },
  },
  plugins: [],
};
