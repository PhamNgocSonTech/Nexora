export default defineEventHandler(async () => buildCv((await readCv()).flow))
