/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:       '#0b0f1a',
        surface:  '#121826',
        surface2: '#1a2233',
        border:   '#22304a',
        muted:    '#8b9bb4',
        text:     '#e5edf7',
        primary:  '#3b82f6',
        success:  '#10b981',
        danger:   '#ef4444',
        warning:  '#f59e0b',
      },
    },
  },
  plugins: [],
};
