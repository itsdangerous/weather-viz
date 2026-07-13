import { useEffect, useRef, useState } from 'react'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { useTyphoonData } from '../../hooks/useTyphoonData'
import type { TyphoonTrack } from '../../types/weather'

interface TyphoonLayerProps {
  map: MapLibreMap | null
  visible: boolean
}

export function TyphoonLayer({ map, visible }: TyphoonLayerProps) {
  const { tracks, loading, error } = useTyphoonData({ useSampleData: true })
  const [selectedTrack, setSelectedTrack] = useState<TyphoonTrack | null>(null)
  const sourceIds = useRef<{ tracks: string; points: string; labels: string }>({
    tracks: 'typhoon-tracks',
    points: 'typhoon-points',
    labels: 'typhoon-labels',
  })

  useEffect(() => {
    if (!map || !visible || tracks.length === 0) return

    const { tracks: trackSourceId, points: pointSourceId } = sourceIds.current

    const addLayers = () => {
      const trackFeatures = tracks
        .filter((t) => t.points.length >= 2)
        .map((track) => ({
          type: 'Feature' as const,
          properties: { id: track.id, name: track.name },
          geometry: {
            type: 'LineString' as const,
            coordinates: track.points.map((p) => p.position),
          },
        }))

      const pointFeatures = tracks.flatMap((track) =>
        track.points.map((point, index) => ({
          type: 'Feature' as const,
          properties: {
            id: track.id,
            name: track.name,
            category: point.category,
            windSpeed: point.windSpeed,
            pressure: point.pressure,
            isLatest: index === track.points.length - 1,
          },
          geometry: {
            type: 'Point' as const,
            coordinates: point.position,
          },
        }))
      )

      if (!map.getSource(trackSourceId)) {
        map.addSource(trackSourceId, {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: trackFeatures },
        })

        map.addLayer({
          id: 'typhoon-track-line',
          type: 'line',
          source: trackSourceId,
          paint: {
            'line-color': '#ff4444',
            'line-width': 3,
            'line-dasharray': [2, 1],
          },
        })
      }

      if (!map.getSource(pointSourceId)) {
        map.addSource(pointSourceId, {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: pointFeatures },
        })

        map.addLayer({
          id: 'typhoon-points-circle',
          type: 'circle',
          source: pointSourceId,
          paint: {
            'circle-radius': ['case', ['get', 'isLatest'], 10, 5],
            'circle-color': '#ff0000',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
          },
        })

        map.addLayer({
          id: 'typhoon-labels-text',
          type: 'symbol',
          source: pointSourceId,
          filter: ['get', 'isLatest'],
          layout: {
            'text-field': ['get', 'name'],
            'text-offset': [0, -2],
            'text-anchor': 'bottom',
            'text-size': 14,
          },
          paint: {
            'text-color': '#ff0000',
            'text-halo-color': '#ffffff',
            'text-halo-width': 2,
          },
        })
      }
    }

    addLayers()

    const handleClick = (e: any) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['typhoon-points-circle'],
      })

      if (features.length > 0) {
        const feature = features[0]
        const trackId = feature.properties?.id
        const track = tracks.find((t) => t.id === trackId)
        setSelectedTrack(track || null)
      }
    }

    map.on('click', 'typhoon-points-circle', handleClick)
    map.on('mouseenter', 'typhoon-points-circle', () => {
      map.getCanvas().style.cursor = 'pointer'
    })
    map.on('mouseleave', 'typhoon-points-circle', () => {
      map.getCanvas().style.cursor = ''
    })

    return () => {
      map.off('click', 'typhoon-points-circle', handleClick)
      const layers = ['typhoon-track-line', 'typhoon-points-circle', 'typhoon-labels-text']
      for (const layerId of layers) {
        if (map.getLayer(layerId)) map.removeLayer(layerId)
      }
      if (map.getSource(trackSourceId)) map.removeSource(trackSourceId)
      if (map.getSource(pointSourceId)) map.removeSource(pointSourceId)
    }
  }, [map, visible, tracks])

  if (!visible) return null

  if (loading) {
    return (
      <div className="absolute top-20 right-4 bg-gray-900/80 text-white text-xs px-2 py-1 rounded">
        태풍 데이터 로딩 중...
      </div>
    )
  }

  if (error) {
    return (
      <div className="absolute top-20 right-4 bg-red-900/80 text-white text-xs px-2 py-1 rounded">
        {error}
      </div>
    )
  }

  if (tracks.length === 0) return null

  return (
    <div className="absolute top-4 right-4 bg-gray-900/90 backdrop-blur-sm rounded-lg border border-gray-700 p-4 min-w-[220px] max-w-[300px]">
      <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
        태풍 정보
      </h3>

      <div className="space-y-3">
        {tracks.map((track) => {
          const latest = track.points[track.points.length - 1]
          if (!latest) return null

          return (
            <button
              key={track.id}
              onClick={() => setSelectedTrack(track)}
              className="w-full text-left bg-gray-800/50 rounded-lg p-3 hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-white font-medium">{track.name}</span>
                <span className={`text-xs font-bold ${getCategoryColor(latest.category)}`}>
                  {getCategoryLabel(latest.category)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 text-xs text-gray-400">
                <div>
                  <span className="text-gray-500">풍속: </span>
                  {latest.windSpeed} kt
                </div>
                <div>
                  <span className="text-gray-500">기압: </span>
                  {latest.pressure} hPa
                </div>
                <div>
                  <span className="text-gray-500">이동: </span>
                  {latest.movementSpeed} kt
                </div>
                <div>
                  <span className="text-gray-500">위치: </span>
                  {latest.position[1].toFixed(1)}°N {latest.position[0].toFixed(1)}°E
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {selectedTrack && (
        <div className="mt-3 pt-3 border-t border-gray-700">
          <div className="text-white text-sm font-medium mb-1">
            {selectedTrack.name} 경로
          </div>
          <div className="text-gray-400 text-xs">
            {selectedTrack.points.length} 포인트
          </div>
        </div>
      )}
    </div>
  )
}

function getCategoryColor(category: string): string {
  switch (category) {
    case 'TD': return 'text-blue-400'
    case 'TS': return 'text-green-400'
    case 'STS': return 'text-yellow-400'
    case 'TY': return 'text-orange-400'
    case 'SuperTY': return 'text-red-500'
    default: return 'text-gray-400'
  }
}

function getCategoryLabel(category: string): string {
  switch (category) {
    case 'TD': return '열대저압부'
    case 'TS': return '열대폭풍'
    case 'STS': return '강한 열대폭풍'
    case 'TY': return '태풍'
    case 'SuperTY': return '초강력 태풍'
    default: return category
  }
}
