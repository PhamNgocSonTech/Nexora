import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './app/**/*.{vue,js,ts}',
    './server/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // The greys turn around in the light theme; see main.css.
        slate: Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [n, `rgb(var(--slate-${n}) / <alpha-value>)`])),
        // Small words in colour, darker on a light page.
        ...Object.fromEntries(
          Object.entries({ amber: [300], rose: [200, 300, 400], sky: [200, 300], emerald: [300, 400] }).map(([name, steps]) => [
            name,
            Object.fromEntries(steps.map((n) => [n, `rgb(var(--${name}-${n}) / <alpha-value>)`])),
          ]),
        ),
        // Text on a bright accent, in both themes.
        ink: '#020617',
        // The colour in `--c`, readable on either background.
        tint: 'var(--tint)',
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          hi: 'rgb(var(--accent-hi) / <alpha-value>)',
          lo: 'rgb(var(--accent-lo) / <alpha-value>)',
          // Behind `ink`, so it stays bright when `hi` turns dark for the light theme.
          hover: 'rgb(var(--accent-hover) / <alpha-value>)',
        },
      },
      letterSpacing: {
        display: '-0.04em',
      },
    },
  },
}
