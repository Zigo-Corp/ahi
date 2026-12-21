import type { Config } from 'tailwindcss';

/** Sistema de diseño ahí.com V3 aprobada (2026-12-20). */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: 'var(--color-navy)',
        orange: 'var(--color-orange)',
        lavender: 'var(--color-lavender)',
        cream: 'var(--color-cream)',
        plum: 'var(--color-plum)',
        white: 'var(--color-white)',
        gray: {
          institutional: 'var(--color-gray-institutional)',
          light: 'var(--color-gray-light)',
        },
        success: 'var(--color-success)',
        wine: 'var(--color-wine)',
        link: 'var(--color-link)',
        black: 'var(--color-black)',
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontWeight: {
        extralight: '200', light: '300', regular: '400', medium: '500',
        semibold: '600', bold: '700', extrabold: '800', black: '900',
      },
      borderRadius: { card: '1.25rem', control: '0.75rem' },
      boxShadow: {
        premium: '0 20px 60px -15px rgba(43, 27, 61, 0.30)',
        card: '0 8px 30px -10px rgba(43, 27, 61, 0.12)',
      },
      transitionTimingFunction: { premium: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
  plugins: [],
} satisfies Config;
