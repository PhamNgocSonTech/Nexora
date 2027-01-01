import { readTrack } from '~~/server/learn/render'

export default defineEventHandler(async (event) => {
  const track = await readTrack(getRouterParam(event, 'track')!)
  if (!track) throw createError({ statusCode: 404, statusMessage: 'Track not found' })
  return track
})
