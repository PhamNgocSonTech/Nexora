import { readLesson } from '~~/server/learn/render'

export default defineEventHandler(async (event) => {
  const lesson = await readLesson(`${getRouterParam(event, 'track')}/${getRouterParam(event, 'lesson')}`)
  if (!lesson) throw createError({ statusCode: 404, statusMessage: 'Lesson not found' })
  return lesson
})
