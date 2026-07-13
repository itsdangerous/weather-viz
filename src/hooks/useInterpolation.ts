import { useState, useCallback, useEffect, useRef, useMemo } from 'react'

type EasingFunction = (t: number) => number

const EASING: Record<string, EasingFunction> = {
  linear: (t) => t,
  easeIn: (t) => t * t,
  easeOut: (t) => t * (2 - t),
  easeInOut: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
}

export function useSmoothInterpolation<T>(
  target: T,
  duration: number = 300,
  easing: keyof typeof EASING = 'easeInOut'
) {
  const [current, setCurrent] = useState(target)
  const prevRef = useRef(target)
  const animRef = useRef<number | null>(null)
  const startRef = useRef(0)

  const interpolate = useCallback((a: T, b: T, t: number): T => {
    if (typeof a === 'number' && typeof b === 'number') {
      return (a + (b - a) * t) as T
    }
    if (a instanceof Date && b instanceof Date) {
      return new Date(a.getTime() + (b.getTime() - a.getTime()) * t) as T
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      return a.map((v, i) => {
        if (typeof v === 'number' && typeof b[i] === 'number') {
          return v + ((b[i] as number) - v) * t
        }
        return t < 0.5 ? v : b[i]
      }) as T
    }
    if (typeof a === 'object' && a !== null && typeof b === 'object' && b !== null) {
      const result: any = {}
      for (const key of Object.keys(a)) {
        const valA = (a as any)[key]
        const valB = (b as any)[key]
        if (typeof valA === 'number' && typeof valB === 'number') {
          result[key] = valA + (valB - valA) * t
        } else {
          result[key] = t < 0.5 ? valA : valB
        }
      }
      return result as T
    }
    return t < 0.5 ? a : b
  }, [])

  useEffect(() => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current)
    }

    const prevValue = current
    prevRef.current = prevValue
    startRef.current = performance.now()

    const animate = (now: number) => {
      const elapsed = now - startRef.current
      const rawProgress = Math.min(elapsed / duration, 1)
      const easedProgress = EASING[easing](rawProgress)

      setCurrent(interpolate(prevRef.current, target, easedProgress))

      if (rawProgress < 1) {
        animRef.current = requestAnimationFrame(animate)
      }
    }

    animRef.current = requestAnimationFrame(animate)

    return () => {
      if (animRef.current) {
        cancelAnimationFrame(animRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration, easing, interpolate])

  return current
}

export function useDateInterpolation(
  targetDate: Date,
  duration: number = 500
): Date {
  return useSmoothInterpolation(targetDate, duration, 'easeInOut')
}

export function useWeatherDataInterpolation<T extends Record<string, number>>(
  currentData: T,
  nextData: T,
  progress: number
): T {
  return useMemo(() => {
    const result: any = {}
    for (const key of Object.keys(currentData)) {
      const curr = currentData[key]
      const next = nextData[key]
      if (typeof curr === 'number' && typeof next === 'number') {
        result[key] = curr + (next - curr) * progress
      } else {
        result[key] = progress < 0.5 ? curr : next
      }
    }
    return result as T
  }, [currentData, nextData, progress])
}

export function interpolateNumber(from: number, to: number, progress: number): number {
  return from + (to - from) * progress
}

export function interpolateAngle(from: number, to: number, progress: number): number {
  let diff = to - from
  if (diff > 180) diff -= 360
  if (diff < -180) diff += 360
  return from + diff * progress
}

export function interpolateColor(
  from: [number, number, number],
  to: [number, number, number],
  progress: number
): [number, number, number] {
  return [
    Math.round(from[0] + (to[0] - from[0]) * progress),
    Math.round(from[1] + (to[1] - from[1]) * progress),
    Math.round(from[2] + (to[2] - from[2]) * progress),
  ]
}
