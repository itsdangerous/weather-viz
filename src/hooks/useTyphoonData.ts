import { useState, useEffect, useCallback } from 'react'
import type { TyphoonTrack } from '../types/weather'
import { generateSampleTyphoonData } from '../api/typhoon'

interface UseTyphoonDataOptions {
  useSampleData?: boolean
  csvUrl?: string
}

export function useTyphoonData(options: UseTyphoonDataOptions = {}) {
  const { useSampleData = true, csvUrl } = options
  const [tracks, setTracks] = useState<TyphoonTrack[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      if (useSampleData) {
        setTracks(generateSampleTyphoonData())
      } else if (csvUrl) {
        const res = await fetch(csvUrl)
        if (!res.ok) throw new Error(`데이터 로딩 실패: ${res.status}`)
        const text = await res.text()
        const { parseJTWCData } = await import('../api/typhoon')
        setTracks(parseJTWCData(text))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '태풍 데이터 로딩 실패')
    } finally {
      setLoading(false)
    }
  }, [useSampleData, csvUrl])

  useEffect(() => {
    loadData()
  }, [loadData])

  const getLatestPositions = useCallback(() => {
    return tracks
      .filter((t) => t.points.length > 0)
      .map((t) => t.points[t.points.length - 1])
  }, [tracks])

  return {
    tracks,
    loading,
    error,
    refetch: loadData,
    getLatestPositions,
  }
}
