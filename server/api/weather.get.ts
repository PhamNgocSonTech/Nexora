const reading = defineCachedFunction(
  async (): Promise<Weather | null> => {
    try {
      const { current } = await $fetch<{ current: Parameters<typeof readWeather>[0] }>('https://api.open-meteo.com/v1/forecast', {
        query: {
          latitude: WEATHER_PLACE.latitude,
          longitude: WEATHER_PLACE.longitude,
          current: 'temperature_2m,precipitation,weather_code,cloud_cover,wind_speed_10m',
        },
        timeout: 2500,
        retry: 0,
      })
      return readWeather(current)
    } catch {
      return null
    }
  },
  { name: 'weather', getKey: () => 'now', maxAge: 900, swr: true },
)

export default defineEventHandler(async () => ({ weather: await reading() }))
