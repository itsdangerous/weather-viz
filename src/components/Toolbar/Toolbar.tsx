import { useWeatherStore } from '../../stores/weatherStore'

interface ToolbarProps {
  onToggleLayerPanel?: () => void
}

export function Toolbar({ onToggleLayerPanel }: ToolbarProps) {
  const { layers } = useWeatherStore()
  const visibleLayers = layers.filter((l) => l.visible).length

  return (
    <div className="absolute top-0 left-0 right-0 bg-gray-900/90 backdrop-blur-sm border-b border-gray-700 px-4 py-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-white font-bold text-lg">Weather Viz</h1>
          <span className="text-gray-500 text-sm">전세계 기상 시각화</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleLayerPanel}
            className="bg-gray-800 hover:bg-gray-700 text-white text-sm px-3 py-1.5 rounded flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            레이어 ({visibleLayers})
          </button>

          <div className="text-gray-500 text-xs">
            실시간 데이터
          </div>
        </div>
      </div>
    </div>
  )
}
