import { useState, useEffect, useCallback } from 'react'
import { fetchCurrentWeather } from '../api/openMeteo'

interface WindData {
  u: number[][]
  v: number[][]
  width: number
  height: number
  minLon: number
  maxLon: number
  minLat: number
  maxLat: number
}

export function useWindData(
  latRange: [number, number] = [-70, 70],
  lonRange: [number, number] = [-180, 180],
  step: number = 10
) {
  const [windData, setWindData] = useState<WindData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchWindData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const lats: number[] = []
      const lons: number[] = []

      for (let lat = latRange[0]; lat <= latRange[1]; lat += step) {
        lats.push(lat)
      }
      for (let lon = lonRange[0]; lon <= lonRange[1]; lon += step) {
        lons.push(lon)
      }

      const promises: Promise<{
        lat: number
        lon: number
        u: number
        v: number
      }>[] = []

      for (const lat of lats) {
        for (const lon of lons) {
          promises.push(
            fetchCurrentWeather(lat, lon).then((data) => {
              const speed = data.hourly.windspeed_10m[0] || 0
              const direction = data.hourly.winddirection_10m[0] || 0
              const rad = (direction * Math.PI) / 180
              return {
                lat,
                lon,
                u: Math.cos(rad) * speed,
                v: Math.sin(rad) * speed,
              }
            })
          )
        }
      }

      const results = await Promise.all(promises)

      const width = lons.length
      const height = lats.length
      const u: number[][] = []
      const v: number[][] = []

      for (let y = 0; y < height; y++) {
        u[y] = []
        v[y] = []
        for (let x = 0; x < width; x++) {
          const idx = y * width + x
          u[y][x] = results[idx]?.u || 0
          v[y][x] = results[idx]?.v || 0
        }
      }

      setWindData({
        u,
        v,
        width,
        height,
        minLon: lonRange[0],
        maxLon: lonRange[1],
        minLat: latRange[0],
        maxLat: latRange[1],
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '바람 데이터 로딩 실패')
    } finally {
      setLoading(false)
    }
  }, [latRange, lonRange, step])

  useEffect(() => {
    fetchWindData()
  }, [fetchWindData])

  return { windData, loading, error, refetch: fetchWindData }
}
