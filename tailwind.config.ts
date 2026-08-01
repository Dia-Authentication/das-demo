import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand:   'hsl(var(--brand))',
        accent:  'hsl(var(--brand-accent))',
        surface: {
          DEFAULT: 'hsl(var(--surface))',
          sunken:  'hsl(var(--surface-sunken))',
        },
        line: {
          DEFAULT: 'hsl(var(--border))',
          strong:  'hsl(var(--border-strong))',
        },
        ink: {
          DEFAULT: 'hsl(var(--text))',
          muted:   'hsl(var(--text-muted))',
          subtle:  'hsl(var(--text-subtle))',
        },
        verified: {
          DEFAULT: 'hsl(var(--verified))',
          surface: 'hsl(var(--verified-surface))',
          border:  'hsl(var(--verified-border))',
        },
        pending: {
          DEFAULT: 'hsl(var(--pending))',
          surface: 'hsl(var(--pending-surface))',
          border:  'hsl(var(--pending-border))',
        },
        unknown: {
          DEFAULT: 'hsl(var(--unknown))',
          surface: 'hsl(var(--unknown-surface))',
          border:  'hsl(var(--unknown-border))',
        },
        voided: {
          DEFAULT: 'hsl(var(--voided))',
          surface: 'hsl(var(--voided-surface))',
          border:  'hsl(var(--voided-border))',
        },
        neutral: {
          DEFAULT: 'hsl(var(--neutral))',
          surface: 'hsl(var(--neutral-surface))',
          border:  'hsl(var(--neutral-border))',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['DM Serif Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        soft: 'var(--shadow-soft)',
      },
      transitionTimingFunction: {
        'out-expo': 'var(--ease-out)',
        'spring': 'var(--ease-spring)',
      },
      keyframes: {
        'count-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'count-up': 'count-up 0.4s var(--ease-out) both',
      },
    },
  },
} satisfies Config;
