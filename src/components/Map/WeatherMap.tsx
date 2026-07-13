import { useRef, useEffect, useState, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { WeatherTileManager } from '../../layers/WeatherTiles'
import { WindLayer } from '../WindLayer/WindLayer'
import { TyphoonLayer } from '../TyphoonLayer/TyphoonLayer'
import { useWeatherStore } from '../../stores/weatherStore'

const MAP_STYLE = 'https://demotiles.maplibre.org/style.json'

export function WeatherMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const tileManager = useRef<WeatherTileManager | null>(null)

  const {
    layers,
    isPlaying,
    playbackSpeed,
    setSelectedLocation,
    setRadarFrameCount,
  } = useWeatherStore()

  const [isLoaded, setIsLoaded] = useState(false)

  const handleMapClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      setSelectedLocation(e.lngLat.lat, e.lngLat.lng)
    },
    [setSelectedLocation]
  )

  useEffect(() => {
    if (!mapContainer.current) return

    const m = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_STYLE,
      center: [127, 37],
      zoom: 3,
      minZoom: 1,
      maxZoom: 18,
    })

    m.addControl(new maplibregl.NavigationControl(), 'top-right')
    m.addControl(new maplibregl.ScaleControl(), 'bottom-left')

    m.on('load', () => {
      setIsLoaded(true)
      tileManager.current = new WeatherTileManager(m)
    })

    m.on('click', handleMapClick)

    map.current = m

    return () => {
      tileManager.current?.cleanup()
      m.remove()
    }
  }, [handleMapClick])

  useEffect(() => {
    if (!isLoaded || !tileManager.current) return

    for (const layer of layers) {
      if (layer.source === 'openweathermap') {
        if (layer.visible) {
          tileManager.current.addOWMLayer(layer)
        } else {
          tileManager.current.removeOWMLayer(layer.id)
        }
        tileManager.current.setLayerOpacity(layer.id, layer.opacity)
      }
    }
  }, [layers, isLoaded])

  useEffect(() => {
    if (!isLoaded || !tileManager.current) return

    const radarLayer = layers.find((l) => l.id === 'radar')
    if (radarLayer?.visible) {
      tileManager.current.addRadarLayer().then((frameCount) => {
        setRadarFrameCount(frameCount)
        if (isPlaying) {
          const speed = Math.max(200, 1000 / playbackSpeed)
          tileManager.current?.animateRadar(speed)
        }
      })
    } else {
      tileManager.current.stopRadarAnimation()
    }
  }, [layers, isLoaded, isPlaying, playbackSpeed, setRadarFrameCount])

  useEffect(() => {
    if (!isLoaded || !tileManager.current) return

    const radarLayer = layers.find((l) => l.id === 'radar')
    if (!radarLayer?.visible) return

    if (isPlaying) {
      const speed = Math.max(200, 1000 / playbackSpeed)
      tileManager.current.animateRadar(speed)
    } else {
      tileManager.current.stopRadarAnimation()
    }
  }, [isPlaying, playbackSpeed, isLoaded, layers])

  const windLayerVisible = layers.find((l) => l.id === 'wind')?.visible ?? false
  const typhoonLayerVisible = true

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      {isLoaded && map.current && (
        <>
          <WindLayer map={map.current} visible={windLayerVisible} />
          <TyphoonLayer map={map.current} visible={typhoonLayerVisible} />
        </>
      )}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
          <div className="text-white text-xl">지도 로딩 중...</div>
        </div>
      )}
    </div>
  )
}
