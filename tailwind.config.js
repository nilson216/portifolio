/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      // As cores apontam para os tokens de src/styles/main.css: um lugar so para mudar a paleta.
      colors: {
        ink: 'rgb(var(--ink) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        bone: 'rgb(var(--bone) / <alpha-value>)',
        ash: 'rgb(var(--ash) / <alpha-value>)',
        signal: 'rgb(var(--signal) / <alpha-value>)',
        line: 'rgb(var(--bone) / 0.14)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      // Escala fluida: cresce com a viewport, sem pilha de breakpoints.
      fontSize: {
        mega: ['clamp(3.5rem, 15.5vw, 17rem)', { lineHeight: '0.84', letterSpacing: '-0.015em' }],
        giant: ['clamp(2.75rem, 9.5vw, 10rem)', { lineHeight: '0.9', letterSpacing: '-0.012em' }],
        title: ['clamp(2.25rem, 6vw, 6rem)', { lineHeight: '0.95', letterSpacing: '-0.01em' }],
        statement: ['clamp(1.5rem, 3.1vw, 3.1rem)', { lineHeight: '1.14', letterSpacing: '-0.015em' }],
        lead: ['clamp(1.0625rem, 1.25vw, 1.3125rem)', { lineHeight: '1.5' }],
        label: ['0.75rem', { lineHeight: '1.2', letterSpacing: '0.12em' }],
      },
      spacing: {
        gutter: 'var(--gutter)',
        section: 'var(--section-gap)',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-strong': 'cubic-bezier(0.76, 0, 0.24, 1)',
      },
    },
  },
  plugins: [],
};
