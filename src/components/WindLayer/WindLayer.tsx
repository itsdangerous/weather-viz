import { useEffect, useRef } from 'react'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { WindParticleLayerRenderer } from '../../layers/WindParticles'
import { useWindData } from '../../hooks/useWindData'
import { useWeatherStore } from '../../stores/weatherStore'

interface WindLayerProps {
  map: MapLibreMap | null
  visible: boolean
}

export function WindLayer({ map, visible }: WindLayerProps) {
  const layerRef = useRef<WindParticleLayerRenderer | null>(null)
  const layerId = 'wind-particles'
  const { windData, loading, error } = useWindData()
  const { layers } = useWeatherStore()

  useEffect(() => {
    if (!map) return

    const currentLayer = layerRef.current
    if (!currentLayer) {
      layerRef.current = new WindParticleLayerRenderer(80000)
    }

    return () => {
      if (currentLayer && map.getLayer(layerId)) {
        map.removeLayer(layerId)
      }
      layerRef.current = null
    }
  }, [map])

  useEffect(() => {
    if (!map || !layerRef.current) return

    const windLayerConfig = layers.find((l) => l.id === 'wind')
    if (!windLayerConfig?.visible || !visible) {
      if (map.getLayer(layerId)) {
        map.setLayoutProperty(layerId, 'visibility', 'none')
      }
      return
    }

    if (!map.getLayer(layerId)) {
      const renderer = layerRef.current
      map.addLayer({
        id: layerId,
        type: 'custom',
        renderingMode: '3d',
        onAdd: (mapRef: MapLibreMap, gl: WebGLRenderingContext) => {
          renderer.onAdd(mapRef, gl)
        },
        render: (glContext: any) => {
          renderer.render(glContext)
        },
      } as any)
    } else {
      map.setLayoutProperty(layerId, 'visibility', 'visible')
    }
  }, [map, visible, layers])

  useEffect(() => {
    if (windData && layerRef.current) {
      layerRef.current.setWindData(windData)
    }
  }, [windData])

  if (loading) {
    return (
      <div className="absolute top-20 left-4 bg-gray-900/80 text-white text-xs px-2 py-1 rounded">
        바람 데이터 로딩 중...
      </div>
    )
  }

  if (error) {
    return (
      <div className="absolute top-20 left-4 bg-red-900/80 text-white text-xs px-2 py-1 rounded">
        {error}
      </div>
    )
  }

  return null
}
