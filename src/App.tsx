import { useState } from 'react'
import { WeatherMap } from './components/Map/WeatherMap'
import { Timeline } from './components/Timeline/Timeline'
import { LayerPanel } from './components/LayerPanel/LayerPanel'
import { WeatherInfoPanel } from './components/WeatherInfo/WeatherInfoPanel'
import { Toolbar } from './components/Toolbar/Toolbar'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

export default function App() {
  const [isLayerPanelOpen, setIsLayerPanelOpen] = useState(false)

  useKeyboardShortcuts()

  return (
    <ErrorBoundary>
      <div className="relative w-screen h-screen overflow-hidden bg-gray-950">
        <Toolbar onToggleLayerPanel={() => setIsLayerPanelOpen(!isLayerPanelOpen)} />
        <WeatherMap />
        <LayerPanel
          isOpen={isLayerPanelOpen}
          onClose={() => setIsLayerPanelOpen(false)}
        />
        <WeatherInfoPanel />
        <Timeline />

        <div className="absolute bottom-24 right-4 bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-700 p-3 text-xs text-gray-400">
          <div className="font-medium text-gray-300 mb-1">단축키</div>
          <div>스페이스: 재생/일시정지</div>
          <div>←/→: 시간 이동</div>
          <div>1-6: 시간 해상도</div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
