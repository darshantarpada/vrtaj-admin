import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fef9f0', 100: '#fdf0d5', 200: '#fbdfa5',
          300: '#f8c86a', 400: '#f5aa35', 500: '#f29313',
          600: '#e37309', 700: '#bc540a', 800: '#964210',
          900: '#7a3710', 950: '#421a05',
        },
      },
    },
  },
  plugins: [],
};

export default config;
