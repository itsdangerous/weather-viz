import type { RainViewerResponse, RainViewerFrame } from '../types/weather'

const API_URL = 'https://api.rainviewer.com/public/weather-maps.json'

let cachedData: RainViewerResponse | null = null
let cacheTime = 0
const CACHE_DURATION = 5 * 60 * 1000

export async function fetchRainViewerData(): Promise<RainViewerResponse> {
  const now = Date.now()
  if (cachedData && now - cacheTime < CACHE_DURATION) {
    return cachedData
  }

  const res = await fetch(API_URL)
  if (!res.ok) throw new Error(`RainViewer API error: ${res.status}`)

  cachedData = await res.json()
  cacheTime = now
  return cachedData!
}

export function getRadarTileUrl(
  host: string,
  frame: RainViewerFrame,
  size: number = 512,
  color: number = 2,
  smooth: number = 1,
  snow: number = 1
): string {
  return `${host}${frame.path}/${size}/{z}/{x}/{y}/${color}/${smooth}_${snow}.png`
}

export function getSatelliteTileUrl(
  host: string,
  frame: RainViewerFrame,
  size: number = 512
): string {
  return `${host}${frame.path}/${size}/{z}/{x}/{y}/0/0_0.png`
}

export function getAllRadarFrames(data: RainViewerResponse): RainViewerFrame[] {
  return [...data.radar.past, ...data.radar.nowcast]
}
