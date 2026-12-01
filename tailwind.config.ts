import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  darkMode: 'class',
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
        accent: {
          DEFAULT: 'rgb(16 185 129)', // emerald-500
          hi: 'rgb(52 211 153)', // emerald-400
          lo: 'rgb(5 150 105)', // emerald-600
        },
      },
      letterSpacing: {
        display: '-0.04em',
      },
    },
  },
}
