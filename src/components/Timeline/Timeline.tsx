import { useEffect, useRef } from 'react'
import { useWeatherStore } from '../../stores/weatherStore'
import { TimeResolution } from './TimeResolution'
import { PlaybackSpeed } from './PlaybackSpeed'
import type { TimeScale } from '../../types/weather'

export function Timeline() {
  const {
    currentDate,
    timeScale,
    isPlaying,
    playbackSpeed,
    setIsPlaying,
    stepDateForward,
    stepDateBackward,
    setCurrentDate,
  } = useWeatherStore()

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isPlaying) {
      const interval = Math.max(16, 1000 / playbackSpeed)
      intervalRef.current = setInterval(stepDateForward, interval)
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
  }, [isPlaying, playbackSpeed, stepDateForward])

  const formatCurrentDate = (): string => {
    const d = currentDate
    const pad = (n: number) => n.toString().padStart(2, '0')

    switch (timeScale) {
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
  }

  const getProgressPercent = (): number => {
    switch (timeScale) {
      case 'year':
        return (currentDate.getMonth() / 12) * 100
      case 'month':
        return (currentDate.getDate() / 31) * 100
      case 'day':
        return (currentDate.getHours() / 24) * 100
      case 'hour':
        return (currentDate.getMinutes() / 60) * 100
      case 'minute':
        return (currentDate.getSeconds() / 60) * 100
      case 'second':
        return (currentDate.getMilliseconds() / 1000) * 100
    }
  }

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value)
    const newDate = new Date(currentDate)

    switch (timeScale) {
      case 'year':
        newDate.setMonth(Math.floor((value / 100) * 12))
        break
      case 'month':
        newDate.setDate(Math.max(1, Math.floor((value / 100) * 31)))
        break
      case 'day':
        newDate.setHours(Math.floor((value / 100) * 24))
        break
      case 'hour':
        newDate.setMinutes(Math.floor((value / 100) * 60))
        break
      case 'minute':
        newDate.setSeconds(Math.floor((value / 100) * 60))
        break
      case 'second':
        newDate.setMilliseconds(Math.floor((value / 100) * 1000))
        break
    }

    setCurrentDate(newDate)
  }

  const jumpToNow = () => {
    setCurrentDate(new Date())
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur-sm border-t border-gray-700 p-4">
      <div className="max-w-5xl mx-auto space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-white font-mono text-lg">
            {formatCurrentDate()}
          </div>

          <div className="flex items-center gap-3">
            <TimeResolution compact />
            <PlaybackSpeed compact />
            <button
              onClick={jumpToNow}
              className="bg-gray-700 hover:bg-gray-600 text-white text-xs px-2 py-1 rounded"
            >
              현재
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={stepDateBackward}
            className="text-white hover:text-blue-400 transition-colors p-2"
            title="이전"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`rounded-full p-3 transition-colors ${
              isPlaying
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white`}
            title={isPlaying ? '일시정지' : '재생'}
          >
            {isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button
            onClick={stepDateForward}
            className="text-white hover:text-blue-400 transition-colors p-2"
            title="다음"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="relative">
          <input
            type="range"
            min={0}
            max={100}
            step={0.1}
            value={getProgressPercent()}
            onChange={handleSliderChange}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <div
            className="absolute top-0 left-0 h-2 bg-blue-500 rounded-l-lg pointer-events-none"
            style={{ width: `${getProgressPercent()}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-gray-500">
          <span>{getScaleLabel(timeScale, 'start')}</span>
          <span>{getScaleLabel(timeScale, 'mid')}</span>
          <span>{getScaleLabel(timeScale, 'end')}</span>
        </div>
      </div>
    </div>
  )
}

function getScaleLabel(scale: TimeScale, position: 'start' | 'mid' | 'end'): string {
  switch (scale) {
    case 'year':
      return position === 'start' ? '1월' : position === 'mid' ? '6월' : '12월'
    case 'month':
      return position === 'start' ? '1일' : position === 'mid' ? '15일' : '31일'
    case 'day':
      return position === 'start' ? '00시' : position === 'mid' ? '12시' : '23시'
    case 'hour':
      return position === 'start' ? '00분' : position === 'mid' ? '30분' : '59분'
    case 'minute':
      return position === 'start' ? '00초' : position === 'mid' ? '30초' : '59초'
    case 'second':
      return position === 'start' ? '0ms' : position === 'mid' ? '500ms' : '999ms'
  }
}
