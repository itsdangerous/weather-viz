import { useWeatherStore } from '../../stores/weatherStore'

const SPEED_OPTIONS = [
  { value: 0.1, label: '0.1x' },
  { value: 0.25, label: '0.25x' },
  { value: 0.5, label: '0.5x' },
  { value: 1, label: '1x' },
  { value: 2, label: '2x' },
  { value: 5, label: '5x' },
  { value: 10, label: '10x' },
  { value: 30, label: '30x' },
  { value: 60, label: '60x' },
]

interface PlaybackSpeedProps {
  compact?: boolean
}

export function PlaybackSpeed({ compact = false }: PlaybackSpeedProps) {
  const { playbackSpeed, setPlaybackSpeed } = useWeatherStore()

  if (compact) {
    return (
      <select
        value={playbackSpeed}
        onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
        className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
      >
        {SPEED_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    )
  }

  return (
    <div className="flex items-center gap-1 bg-gray-800 rounded-lg p-1">
      {SPEED_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setPlaybackSpeed(opt.value)}
          className={`px-2 py-1 rounded text-xs transition-all ${
            playbackSpeed === opt.value
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
