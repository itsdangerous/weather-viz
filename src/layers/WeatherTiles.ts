import type { Map as MapLibreMap } from 'maplibre-gl'
import type { LayerConfig } from '../types/weather'
import { fetchRainViewerData, getRadarTileUrl, getAllRadarFrames } from '../api/rainViewer'

const OWM_API_KEY = import.meta.env.VITE_OWM_API_KEY || ''
const OWM_TILE_URL = 'https://tile.openweathermap.org/map'

interface TileSourceInfo {
  sourceId: string
  layerId: string
}

export class WeatherTileManager {
  private map: MapLibreMap
  private tileSources: Map<string, TileSourceInfo[]> = new Map()
  private radarFrames: { time: number; sourceId: string }[] = []
  private currentRadarFrame = 0
  private radarInterval: ReturnType<typeof setInterval> | null = null
  private crossFadeAnimFrame: number | null = null

  constructor(map: MapLibreMap) {
    this.map = map
  }

  async addOWMLayer(layer: LayerConfig): Promise<void> {
    const sourceId = `owm-${layer.type}`
    const layerId = `owm-${layer.type}-layer`

    if (this.map.getSource(sourceId)) return

    this.map.addSource(sourceId, {
      type: 'raster',
      tiles: [
        `${OWM_TILE_URL}/${layer.type}/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`,
      ],
      tileSize: 256,
    })

    this.map.addLayer({
      id: layerId,
      type: 'raster',
      source: sourceId,
      paint: {
        'raster-opacity': layer.opacity,
      },
    })

    const existing = this.tileSources.get(layer.id) || []
    existing.push({ sourceId, layerId })
    this.tileSources.set(layer.id, existing)
  }

  removeOWMLayer(layerId: string): void {
    const sources = this.tileSources.get(layerId)
    if (!sources) return

    for (const { sourceId, layerId: lid } of sources) {
      if (this.map.getLayer(lid)) this.map.removeLayer(lid)
      if (this.map.getSource(sourceId)) this.map.removeSource(sourceId)
    }

    this.tileSources.delete(layerId)
  }

  setLayerVisibility(layerId: string, visible: boolean): void {
    const sources = this.tileSources.get(layerId)
    if (!sources) return

    for (const { layerId: lid } of sources) {
      if (this.map.getLayer(lid)) {
        this.map.setLayoutProperty(
          lid,
          'visibility',
          visible ? 'visible' : 'none'
        )
      }
    }
  }

  setLayerOpacity(layerId: string, opacity: number): void {
    const sources = this.tileSources.get(layerId)
    if (!sources) return

    for (const { layerId: lid } of sources) {
      if (this.map.getLayer(lid)) {
        this.map.setPaintProperty(lid, 'raster-opacity', opacity)
      }
    }
  }

  async addRadarLayer(): Promise<number> {
    const data = await fetchRainViewerData()
    const frames = getAllRadarFrames(data)

    this.radarFrames = frames.map((frame) => ({
      time: frame.time,
      sourceId: `radar-${frame.time}`,
    }))

    for (const frame of this.radarFrames) {
      if (this.map.getSource(frame.sourceId)) continue

      const frameData = frames.find((f) => f.time === frame.time)
      if (!frameData) continue

      this.map.addSource(frame.sourceId, {
        type: 'raster',
        tiles: [getRadarTileUrl(data.host, frameData)],
        tileSize: 512,
      })

      this.map.addLayer({
        id: frame.sourceId,
        type: 'raster',
        source: frame.sourceId,
        paint: { 'raster-opacity': 0 },
      })
    }

    if (this.radarFrames.length > 0) {
      this.showRadarFrame(this.radarFrames.length - 1)
    }

    return this.radarFrames.length
  }

  showRadarFrame(index: number): void {
    if (index < 0 || index >= this.radarFrames.length) return

    this.stopCrossFade()

    for (let i = 0; i < this.radarFrames.length; i++) {
      const frame = this.radarFrames[i]
      if (this.map.getLayer(frame.sourceId)) {
        this.map.setPaintProperty(frame.sourceId, 'raster-opacity', 0)
      }
    }

    const current = this.radarFrames[index]
    if (this.map.getLayer(current.sourceId)) {
      this.map.setPaintProperty(current.sourceId, 'raster-opacity', 0.7)
    }

    this.currentRadarFrame = index
  }

  crossFadeToFrame(fromIndex: number, toIndex: number, duration: number = 800): void {
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= this.radarFrames.length || toIndex >= this.radarFrames.length) return

    this.stopCrossFade()

    const fromFrame = this.radarFrames[fromIndex]
    const toFrame = this.radarFrames[toIndex]
    const startTime = performance.now()

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const rawProgress = Math.min(elapsed / duration, 1)
      const easedProgress = rawProgress < 0.5
        ? 2 * rawProgress * rawProgress
        : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2

      if (this.map.getLayer(fromFrame.sourceId)) {
        this.map.setPaintProperty(fromFrame.sourceId, 'raster-opacity', 0.7 * (1 - easedProgress))
      }
      if (this.map.getLayer(toFrame.sourceId)) {
        this.map.setPaintProperty(toFrame.sourceId, 'raster-opacity', 0.7 * easedProgress)
      }

      if (rawProgress < 1) {
        this.crossFadeAnimFrame = requestAnimationFrame(animate)
      } else {
        this.currentRadarFrame = toIndex
      }
    }

    this.crossFadeAnimFrame = requestAnimationFrame(animate)
  }

  private stopCrossFade(): void {
    if (this.crossFadeAnimFrame) {
      cancelAnimationFrame(this.crossFadeAnimFrame)
      this.crossFadeAnimFrame = null
    }
  }

  animateRadar(speed: number = 800): void {
    this.stopRadarAnimation()

    this.radarInterval = setInterval(() => {
      const next = (this.currentRadarFrame + 1) % this.radarFrames.length
      this.crossFadeToFrame(this.currentRadarFrame, next, speed * 0.6)
    }, speed)
  }

  stopRadarAnimation(): void {
    if (this.radarInterval) {
      clearInterval(this.radarInterval)
      this.radarInterval = null
    }
    this.stopCrossFade()
  }

  getRadarFrameCount(): number {
    return this.radarFrames.length
  }

  getCurrentRadarFrameTime(): number | null {
    if (this.currentRadarFrame < this.radarFrames.length) {
      return this.radarFrames[this.currentRadarFrame].time
    }
    return null
  }

  cleanup(): void {
    this.stopRadarAnimation()

    for (const [layerId] of this.tileSources) {
      this.removeOWMLayer(layerId)
    }

    for (const frame of this.radarFrames) {
      if (this.map.getLayer(frame.sourceId)) {
        this.map.removeLayer(frame.sourceId)
      }
      if (this.map.getSource(frame.sourceId)) {
        this.map.removeSource(frame.sourceId)
      }
    }

    this.radarFrames = []
  }
}
