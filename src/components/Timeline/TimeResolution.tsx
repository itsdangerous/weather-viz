import { useWeatherStore } from '../../stores/weatherStore'
import type { TimeScale } from '../../types/weather'

interface TimeResolutionProps {
  compact?: boolean
}

const TIME_SCALES: { value: TimeScale; label: string; icon: string }[] = [
  { value: 'year', label: '년', icon: '📅' },
  { value: 'month', label: '월', icon: '📆' },
  { value: 'day', label: '일', icon: '📋' },
  { value: 'hour', label: '시', icon: '🕐' },
  { value: 'minute', label: '분', icon: '⏱️' },
  { value: 'second', label: '초', icon: '⚡' },
]

export function TimeResolution({ compact = false }: TimeResolutionProps) {
  const { timeScale, setTimeScale } = useWeatherStore()

  if (compact) {
    return (
      <select
        value={timeScale}
        onChange={(e) => setTimeScale(e.target.value as TimeScale)}
        className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
      >
        {TIME_SCALES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label} 단위
          </option>
        ))}
      </select>
    )
  }

  return (
    <div className="flex items-center gap-1 bg-gray-800 rounded-lg p-1">
      {TIME_SCALES.map((s) => (
        <button
          key={s.value}
          onClick={() => setTimeScale(s.value)}
          className={`px-3 py-1.5 rounded text-sm transition-all ${
            timeScale === s.value
              ? 'bg-blue-600 text-white shadow-lg'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}
