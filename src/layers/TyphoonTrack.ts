import type { Map as MapLibreMap } from 'maplibre-gl'
import type { TyphoonTrack, TyphoonData } from '../types/weather'

export class TyphoonTrackLayer {
  private map: MapLibreMap
  private trackSourceId = 'typhoon-tracks'
  private pointSourceId = 'typhoon-points'
  private tracks: TyphoonTrack[] = []

  constructor(map: MapLibreMap) {
    this.map = map
  }

  addTracks(tracks: TyphoonTrack[]): void {
    this.tracks = tracks
    this.renderTracks()
    this.renderPoints()
  }

  private renderTracks(): void {
    const features = this.tracks.flatMap((track) => {
      const coordinates: [number, number][] = track.points.map((p) => p.position)

      return coordinates.length >= 2
        ? [
            {
              type: 'Feature' as const,
              properties: {
                id: track.id,
                name: track.name,
              },
              geometry: {
                type: 'LineString' as const,
                coordinates,
              },
            },
          ]
        : []
    })

    if (this.map.getSource(this.trackSourceId)) {
      (this.map.getSource(this.trackSourceId) as any).setData({
        type: 'FeatureCollection',
        features,
      })
    } else {
      this.map.addSource(this.trackSourceId, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features },
      })

      this.map.addLayer({
        id: 'typhoon-track-line',
        type: 'line',
        source: this.trackSourceId,
        paint: {
          'line-color': '#ff4444',
          'line-width': 3,
          'line-dasharray': [2, 1],
        },
      })
    }
  }

  private renderPoints(): void {
    const features = this.tracks.flatMap((track) =>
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

    if (this.map.getSource(this.pointSourceId)) {
      (this.map.getSource(this.pointSourceId) as any).setData({
        type: 'FeatureCollection',
        features,
      })
    } else {
      this.map.addSource(this.pointSourceId, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features },
      })

      this.map.addLayer({
        id: 'typhoon-points',
        type: 'circle',
        source: this.pointSourceId,
        paint: {
          'circle-radius': [
            'case',
            ['get', 'isLatest'],
            10,
            5,
          ],
          'circle-color': '#ff0000',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
        },
      })

      this.map.addLayer({
        id: 'typhoon-labels',
        type: 'symbol',
        source: this.pointSourceId,
        filter: ['get', 'isLatest'],
        layout: {
          'text-field': [
            'format',
            ['get', 'name'],
            { 'font-scale': 1.2 },
          ],
          'text-offset': [0, -2],
          'text-anchor': 'bottom',
        },
        paint: {
          'text-color': '#ff0000',
          'text-halo-color': '#ffffff',
          'text-halo-width': 2,
        },
      })
    }
  }

  removeTracks(): void {
    const layers = ['typhoon-track-line', 'typhoon-points', 'typhoon-labels']
    for (const layerId of layers) {
      if (this.map.getLayer(layerId)) {
        this.map.removeLayer(layerId)
      }
    }
    if (this.map.getSource(this.trackSourceId)) {
      this.map.removeSource(this.trackSourceId)
    }
    if (this.map.getSource(this.pointSourceId)) {
      this.map.removeSource(this.pointSourceId)
    }
    this.tracks = []
  }

  getLatestPositions(): TyphoonData[] {
    return this.tracks
      .filter((t) => t.points.length > 0)
      .map((t) => t.points[t.points.length - 1])
  }
}
