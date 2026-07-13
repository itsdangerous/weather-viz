import type { OpenMeteoResponse } from '../types/weather'

const BASE_URL = 'https://api.open-meteo.com/v1'
const HISTORICAL_URL = 'https://archive-api.open-meteo.com/v1'

const HOURLY_PARAMS = [
  'temperature_2m',
  'windspeed_10m',
  'winddirection_10m',
  'cloudcover',
  'precipitation',
  'rain',
  'snowfall',
  'weathercode',
].join(',')

export async function fetchCurrentWeather(
  lat: number,
  lon: number
): Promise<OpenMeteoResponse> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    hourly: HOURLY_PARAMS,
    forecast_days: '3',
    timezone: 'auto',
  })

  const res = await fetch(`${BASE_URL}/forecast?${params}`)
  if (!res.ok) throw new Error(`Open-Meteo API error: ${res.status}`)
  return res.json()
}

export async function fetchHistoricalWeather(
  lat: number,
  lon: number,
  startDate: string,
  endDate: string
): Promise<OpenMeteoResponse> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    start_date: startDate,
    end_date: endDate,
    hourly: HOURLY_PARAMS,
    timezone: 'auto',
  })

  const res = await fetch(`${HISTORICAL_URL}/archive?${params}`)
  if (!res.ok) throw new Error(`Open-Meteo Historical API error: ${res.status}`)
  return res.json()
}

export function isThunderstorm(weatherCode: number): boolean {
  return weatherCode >= 95 && weatherCode <= 99
}

export function getWeatherDescriptionFromCode(code: number): string {
  const descriptions: Record<number, string> = {
    0: '맑음',
    1: '약간의 구름',
    2: '구름 많음',
    3: '흐림',
    45: '안개',
    48: '서리 안개',
    51: '가벼운 이슬비',
    52: '보통 이슬비',
    53: '강한 이슬비',
    55: '매우 강한 이슬비',
    56: '가벼린 얼음 이슬비',
    57: '강한 얼음 이슬비',
    61: '가벼운 비',
    63: '보통 비',
    65: '강한 비',
    66: '가벼린 얼음 비',
    67: '강한 얼음 비',
    71: '가벼운 눈',
    73: '보통 눈',
    75: '강한 눈',
    77: '눈알',
    80: '가벼운 소나기',
    81: '보통 소나기',
    82: '강한 소나기',
    85: '가벼운 눈 소나기',
    86: '강한 눈 소나기',
    95: '뇌우',
    96: '가벼운 우박 뇌우',
    99: '강한 우박 뇌우',
  }
  return descriptions[code] || '알 수 없음'
}

export async function fetchGlobalWeatherGrid(
  latRange: [number, number],
  lonRange: [number, number],
  step: number = 10
): Promise<OpenMeteoResponse[]> {
  const promises: Promise<OpenMeteoResponse>[] = []

  for (let lat = latRange[0]; lat <= latRange[1]; lat += step) {
    for (let lon = lonRange[0]; lon <= lonRange[1]; lon += step) {
      promises.push(fetchCurrentWeather(lat, lon))
    }
  }

  return Promise.all(promises)
}
