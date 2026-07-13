import type { TyphoonData, TyphoonTrack } from '../types/weather'

export interface RawTyphoonEntry {
  basin: string
  cycloneNumber: string
  datetime: string
  techLabel: string
  latitude: string
  longitude: string
  intensity: string
  grade: string
}

const CATEGORY_THRESHOLDS: { maxWind: number; category: string }[] = [
  { maxWind: 34, category: 'TD' },
  { maxWind: 63, category: 'TS' },
  { maxWind: 85, category: 'STS' },
  { maxWind: 120, category: 'TY' },
  { maxWind: Infinity, category: 'SuperTY' },
]

export function classifyTyphoon(windSpeedKnots: number): string {
  for (const threshold of CATEGORY_THRESHOLDS) {
    if (windSpeedKnots <= threshold.maxWind) {
      return threshold.category
    }
  }
  return 'SuperTY'
}

export function knotsToKmh(knots: number): number {
  return knots * 1.852
}

export function parseJTWCData(rawData: string): TyphoonTrack[] {
  const lines = rawData.trim().split('\n')
  const tracks: Map<string, TyphoonTrack> = new Map()

  for (const line of lines) {
    if (line.startsWith('WARNING') || line.startsWith('TROPICAL')) continue

    const parts = line.split(',').map((p) => p.trim())
    if (parts.length < 9) continue

    const entry: RawTyphoonEntry = {
      basin: parts[0],
      cycloneNumber: parts[1],
      datetime: parts[2],
      techLabel: parts[3],
      latitude: parts[4],
      longitude: parts[5],
      intensity: parts[6],
      grade: parts[7],
    }

    const trackId = `${entry.basin}-${entry.cycloneNumber}`
    const position = parsePosition(entry.latitude, entry.longitude)
    const windSpeed = parseInt(entry.intensity) || 0

    const typhoonData: TyphoonData = {
      id: trackId,
      name: entry.techLabel || `TC${entry.cycloneNumber}`,
      category: classifyTyphoon(windSpeed),
      position,
      windSpeed,
      pressure: 0,
      movementSpeed: 0,
      movementDirection: 0,
      timestamp: parseDateTime(entry.datetime),
    }

    if (!tracks.has(trackId)) {
      tracks.set(trackId, {
        id: trackId,
        name: typhoonData.name,
        points: [],
      })
    }

    tracks.get(trackId)!.points.push(typhoonData)
  }

  return Array.from(tracks.values())
}

function parsePosition(lat: string, lon: string): [number, number] {
  const latMatch = lat.match(/(\d+\.?\d*)([NS])/i)
  const lonMatch = lon.match(/(\d+\.?\d*)([EW])/i)

  let latVal = 0
  let lonVal = 0

  if (latMatch) {
    latVal = parseFloat(latMatch[1])
    if (latMatch[2].toUpperCase() === 'S') latVal = -latVal
  }

  if (lonMatch) {
    lonVal = parseFloat(lonMatch[1])
    if (lonMatch[2].toUpperCase() === 'W') lonVal = -lonVal
  }

  return [lonVal, latVal]
}

function parseDateTime(dt: string): string {
  const match = dt.match(/(\d{4})(\d{2})(\d{2})(\d{2})?/)
  if (!match) return new Date().toISOString()

  const [, year, month, day, hour] = match
  return new Date(
    parseInt(year),
    parseInt(month) - 1,
    parseInt(day),
    parseInt(hour || '0')
  ).toISOString()
}

export async function fetchTyphoonDataFromCSV(
  url: string
): Promise<TyphoonTrack[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`태풍 데이터 로딩 실패: ${res.status}`)
  const text = await res.text()
  return parseJTWCData(text)
}

export function generateSampleTyphoonData(): TyphoonTrack[] {
  const now = new Date()
  const points: TyphoonData[] = []

  const centerLon = 130
  const centerLat = 20
  const radius = 15

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2
    const progress = i / 24

    points.push({
      id: 'sample-typhoon',
      name: 'HAISHEN',
      category: classifyTyphoon(80 + Math.sin(angle) * 30),
      position: [
        centerLon + Math.cos(angle) * radius * (1 - progress * 0.3),
        centerLat + Math.sin(angle) * radius * (1 - progress * 0.3) + progress * 5,
      ],
      windSpeed: 80 + Math.sin(angle) * 30,
      pressure: 960 - Math.sin(angle) * 20,
      movementSpeed: 15 + Math.sin(angle) * 5,
      movementDirection: (angle * 180) / Math.PI + 90,
      timestamp: new Date(now.getTime() - (24 - i) * 3600000).toISOString(),
    })
  }

  return [
    {
      id: 'sample-typhoon',
      name: 'HAISHEN',
      points,
    },
  ]
}
