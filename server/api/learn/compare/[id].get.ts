import { readCompare } from '~~/server/learn/render'

export default defineEventHandler(async (event) => {
  const compare = await readCompare(getRouterParam(event, 'id')!)
  if (!compare) throw createError({ statusCode: 404, statusMessage: 'Comparison not found' })
  return compare
})
