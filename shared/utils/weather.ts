export type Weather = { kind: 'clear' | 'cloud' | 'drizzle' | 'rain' | 'storm'; temperature: number; windy: boolean }

export const WEATHER_PLACE = { name: 'TP.HCM', latitude: 10.82, longitude: 106.63 }

export const WEATHER_TEXT: Record<Weather['kind'], string> = {
  clear: 'trời quang',
  cloud: 'nhiều mây',
  drizzle: 'mưa nhẹ',
  rain: 'đang mưa',
  storm: 'đang dông',
}

type Reading = { temperature_2m: number; precipitation: number; weather_code: number; cloud_cover: number; wind_speed_10m: number }

// WMO weather codes: 51-57 drizzle, 61-67 and 80-82 rain, 95 and up thunderstorm.
export function readWeather(r: Reading): Weather {
  const code = r.weather_code
  const wet = (code >= 61 && code <= 67) || (code >= 80 && code <= 82)
  const kind =
    code >= 95 ? 'storm'
    : wet ? (r.precipitation < 0.5 && (code === 61 || code === 80) ? 'drizzle' : 'rain')
    : code >= 51 && code <= 57 ? 'drizzle'
    : r.cloud_cover >= 60 ? 'cloud'
    : 'clear'
  return { kind, temperature: Math.round(r.temperature_2m), windy: r.wind_speed_10m >= 25 }
}
