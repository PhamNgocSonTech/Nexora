import type { Source } from './types'

// Official docs only. A new subject adds its own helper here.
const site = (name: string, base: string, end = '') => (path: string, label: string): Source => ({ label: `${name}: ${label}`, url: `${base}${path}${end}` })

export const vue = site('Vue', 'https://vuejs.org/', '.html')
export const vue2 = site('Vue 2', 'https://v2.vuejs.org/')
export const vueMigration = site('Chuyển lên Vue 3', 'https://v3-migration.vuejs.org/')
export const nuxt = site('Nuxt', 'https://nuxt.com/docs/4.x/')
export const mdn = site('MDN', 'https://developer.mozilla.org/en-US/docs/Web/')
export const ts = site('TypeScript', 'https://www.typescriptlang.org/docs/handbook/2/', '.html')
export const owasp = site('OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/', '_Cheat_Sheet.html')
