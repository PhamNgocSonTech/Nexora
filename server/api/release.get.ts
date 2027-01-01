// Asked by pages that are still running an older build, so they can say what a reload brings.
export default defineEventHandler((event) => {
  setHeader(event, 'cache-control', 'no-store')
  return CURRENT
})
