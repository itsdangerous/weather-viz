import { useState, useCallback, useRef, useEffect } from 'react'
import type { TimeScale } from '../types/weather'

interface UseTimelineOptions {
  initialDate?: Date
  minDate?: Date
  maxDate?: Date
  initialSpeed?: number
}

interface UseTimelineReturn {
  currentDate: Date
  scale: TimeScale
  isPlaying: boolean
  playbackSpeed: number
  setCurrentDate: (date: Date) => void
  setScale: (scale: TimeScale) => void
  setIsPlaying: (playing: boolean) => void
  setPlaybackSpeed: (speed: number) => void
  stepForward: () => void
  stepBackward: () => void
  formatCurrentDate: () => string
}

export function useTimeline(options: UseTimelineOptions = {}): UseTimelineReturn {
  const {
    initialDate = new Date(),
    minDate = new Date('2020-01-01'),
    maxDate = new Date(),
    initialSpeed = 1,
  } = options

  const [currentDate, setCurrentDate] = useState<Date>(initialDate)
  const [scale, setScale] = useState<TimeScale>('hour')
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState(initialSpeed)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const getStepMs = useCallback((s: TimeScale): number => {
    switch (s) {
      case 'year': return 365 * 24 * 60 * 60 * 1000
      case 'month': return 30 * 24 * 60 * 60 * 1000
      case 'day': return 24 * 60 * 60 * 1000
      case 'hour': return 60 * 60 * 1000
      case 'minute': return 60 * 1000
      case 'second': return 1000
    }
  }, [])

  const clampDate = useCallback((date: Date): Date => {
    return new Date(Math.max(minDate.getTime(), Math.min(maxDate.getTime(), date.getTime())))
  }, [minDate, maxDate])

  const stepForward = useCallback(() => {
    setCurrentDate((prev) => {
      const next = new Date(prev.getTime() + getStepMs(scale) * playbackSpeed)
      return clampDate(next)
    })
  }, [scale, playbackSpeed, getStepMs, clampDate])

  const stepBackward = useCallback(() => {
    setCurrentDate((prev) => {
      const next = new Date(prev.getTime() - getStepMs(scale) * playbackSpeed)
      return clampDate(next)
    })
  }, [scale, playbackSpeed, getStepMs, clampDate])

  useEffect(() => {
    if (isPlaying) {
      const interval = 1000 / playbackSpeed
      intervalRef.current = setInterval(stepForward, interval)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isPlaying, playbackSpeed, stepForward])

  const formatCurrentDate = useCallback((): string => {
    const d = currentDate
    const pad = (n: number) => n.toString().padStart(2, '0')

    switch (scale) {
      case 'year':
        return d.getFullYear().toString()
      case 'month':
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
      case 'day':
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
      case 'hour':
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:00`
      case 'minute':
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
      case 'second':
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    }
  }, [currentDate, scale])

  return {
    currentDate,
    scale,
    isPlaying,
    playbackSpeed,
    setCurrentDate,
    setScale,
    setIsPlaying,
    setPlaybackSpeed,
    stepForward,
    stepBackward,
    formatCurrentDate,
  }
}
