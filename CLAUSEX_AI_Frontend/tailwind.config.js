/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Cairo', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Cairo', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: '#060A14',
        surface: '#0C1221',
        panel: '#111A2E',
        extractor: '#22D3EE',
        auditor: '#F59E0B',
        drafter: '#A78BFA',
      },
      boxShadow: {
        glowCyan: '0 0 30px -6px rgba(34, 211, 238, 0.35)',
        glowAmber: '0 0 30px -6px rgba(245, 158, 11, 0.35)',
        glowViolet: '0 0 30px -6px rgba(167, 139, 250, 0.35)',
      },
    },
  },
  plugins: [],
};
