/** @type {import('tailwindcss').Config} */
export default {
  // Theme is user-toggled (not OS-only), so we switch on a `.dark` class on <html>
  // rather than relying purely on `prefers-color-scheme` — see src/hooks/useTheme.ts.
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Colors are read from CSS custom properties (defined in src/index.css for
      // :root and .dark) so a single Tailwind class works in both themes, and the
      // `<alpha-value>` placeholder lets Tailwind's opacity modifiers (e.g. `text-ink/70`)
      // work directly against the design-system-audit.md §1.3 ink ramp.
      colors: {
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--color-ink) / <alpha-value>)',
          // Named steps mirror design-system-audit.md §1.3 ink ramp 1:1 — use these
          // when the semantic name reads better than a bare opacity modifier.
          primary: 'rgb(var(--color-ink) / 1)',
          secondary: 'rgb(var(--color-ink) / 0.70)',
          tertiary: 'rgb(var(--color-ink) / 0.55)',
          quaternary: 'rgb(var(--color-ink) / 0.40)',
          hairline: 'rgb(var(--color-ink) / 0.15)',
        },
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        danger: 'rgb(var(--color-danger) / <alpha-value>)',
        warning: 'rgb(var(--color-warning) / <alpha-value>)',
      },
      // PLAN.md §1.8 spacing scale (audit §4) — primary horizontal gutter is 24 (`2xl`).
      spacing: {
        '3xs': '2px',
        '2xs': '4px',
        xs: '6px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        '3xl': '40px',
      },
      // PLAN.md §1.8 radius (audit §5): pill/full already covered by Tailwind's
      // built-in `rounded-full`; md/lg are the two custom sizes the app needs.
      borderRadius: {
        md: '12px',
        lg: '20px',
      },
      fontFamily: {
        // "SF System" proportional face → system-ui stack (prose only, audit §9-7).
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        // Monospace for numerals/labels everywhere else (audit §9-7 consolidation).
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace',
        ],
      },
      boxShadow: {
        // audit §2 shadow/sheet — the one upward shadow for bottom-anchored surfaces.
        sheet: '0 -4px 16px 0 rgb(0 0 0 / 0.12)',
      },
    },
  },
  plugins: [],
};
