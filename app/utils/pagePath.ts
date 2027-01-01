// The address Nuxt gives a file in app/pages, for the patterns the learn page talks about.
// Returns the address to show, and one that it would match.
export function pagePath(file: string): { route: string; sample: string } {
  const parts = file
    .replace(/\.vue$/, '')
    .split('/')
    .filter((p) => !/^\(.+\)$/.test(p) && p !== 'index')
  const as = (dynamic: (name: string) => string, rest: (name: string) => string) =>
    `/${parts.map((p) => p.replace(/^\[\.\.\.(.+)\]$/, (_, n) => rest(n)).replace(/\[(\w+)\]/g, (_, n) => dynamic(n))).join('/')}`
  return { route: as((n) => `:${n}`, (n) => `:${n}(.*)*`), sample: as((n) => (n === 'id' ? '42' : 'ca-com'), () => 'bat-cu/thu-gi') }
}
