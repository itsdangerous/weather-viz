import { useWeatherStore } from '../../stores/weatherStore'

interface LayerPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function LayerPanel({ isOpen, onClose }: LayerPanelProps) {
  const { layers, toggleLayer, setLayerOpacity } = useWeatherStore()

  if (!isOpen) return null

  return (
    <div className="absolute top-12 left-4 bg-gray-900/95 backdrop-blur-sm rounded-lg border border-gray-700 p-4 min-w-[240px] shadow-xl z-50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold text-sm uppercase tracking-wider">
          레이어 설정
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-gray-400 text-xs uppercase mb-2">OpenWeatherMap</h4>
          <div className="space-y-2">
            {layers
              .filter((l) => l.source === 'openweathermap')
              .map((layer) => (
                <LayerItem
                  key={layer.id}
                  layer={layer}
                  onToggle={() => toggleLayer(layer.id)}
                  onOpacityChange={(opacity) => setLayerOpacity(layer.id, opacity)}
                />
              ))}
          </div>
        </div>

        <div className="border-t border-gray-700 pt-3">
          <h4 className="text-gray-400 text-xs uppercase mb-2">RainViewer</h4>
          <div className="space-y-2">
            {layers
              .filter((l) => l.source === 'rainviewer')
              .map((layer) => (
                <LayerItem
                  key={layer.id}
                  layer={layer}
                  onToggle={() => toggleLayer(layer.id)}
                  onOpacityChange={(opacity) => setLayerOpacity(layer.id, opacity)}
                />
              ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-700">
        <div className="text-gray-500 text-xs">
          <div>OWM = OpenWeatherMap 타일</div>
          <div>RV = RainViewer 레이더</div>
        </div>
      </div>
    </div>
  )
}

interface LayerItemProps {
  layer: {
    id: string
    name: string
    visible: boolean
    opacity: number
  }
  onToggle: () => void
  onOpacityChange: (opacity: number) => void
}

function LayerItem({ layer, onToggle, onOpacityChange }: LayerItemProps) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={layer.visible}
          onChange={onToggle}
          className="w-4 h-4 rounded border-gray-600 text-blue-500 focus:ring-blue-500 bg-gray-800"
        />
        <span className="text-white text-sm">{layer.name}</span>
      </label>

      {layer.visible && (
        <div className="pl-6 flex items-center gap-2">
          <span className="text-gray-500 text-xs">투명도</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={layer.opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-gray-400 text-xs w-8">
            {Math.round(layer.opacity * 100)}%
          </span>
        </div>
      )}
    </div>
  )
}
