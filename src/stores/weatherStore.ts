import { create } from 'zustand'
import type { LayerConfig, WeatherLayerType, TimeScale, WeatherData } from '../types/weather'

interface WeatherState {
  layers: LayerConfig[]
  currentDate: Date
  timeScale: TimeScale
  isPlaying: boolean
  playbackSpeed: number
  selectedLat: number
  selectedLon: number
  radarFrameIndex: number
  radarFrameCount: number
  currentWeather: WeatherData | null

  toggleLayer: (id: string) => void
  setLayerOpacity: (id: string, opacity: number) => void
  setCurrentDate: (date: Date) => void
  setTimeScale: (scale: TimeScale) => void
  setIsPlaying: (playing: boolean) => void
  setPlaybackSpeed: (speed: number) => void
  setSelectedLocation: (lat: number, lon: number) => void
  setRadarFrameIndex: (index: number) => void
  setRadarFrameCount: (count: number) => void
  setCurrentWeather: (weather: WeatherData | null) => void
  stepDateForward: () => void
  stepDateBackward: () => void
}

const defaultLayers: LayerConfig[] = [
  {
    id: 'clouds',
    name: '구름',
    type: 'clouds_new' as WeatherLayerType,
    visible: true,
    opacity: 0.6,
    source: 'openweathermap',
  },
  {
    id: 'precipitation',
    name: '강수',
    type: 'precipitation_new' as WeatherLayerType,
    visible: false,
    opacity: 0.7,
    source: 'openweathermap',
  },
  {
    id: 'temperature',
    name: '기온',
    type: 'temp_new' as WeatherLayerType,
    visible: false,
    opacity: 0.5,
    source: 'openweathermap',
  },
  {
    id: 'pressure',
    name: '기압',
    type: 'pressure_new' as WeatherLayerType,
    visible: false,
    opacity: 0.5,
    source: 'openweathermap',
  },
  {
    id: 'wind',
    name: '풍속',
    type: 'wind_new' as WeatherLayerType,
    visible: false,
    opacity: 0.5,
    source: 'openweathermap',
  },
  {
    id: 'radar',
    name: '레이더',
    type: 'precipitation_new' as WeatherLayerType,
    visible: true,
    opacity: 0.7,
    source: 'rainviewer',
  },
]

function getStepMs(scale: TimeScale): number {
  switch (scale) {
    case 'year': return 365 * 24 * 60 * 60 * 1000
    case 'month': return 30 * 24 * 60 * 60 * 1000
    case 'day': return 24 * 60 * 60 * 1000
    case 'hour': return 60 * 60 * 1000
    case 'minute': return 60 * 1000
    case 'second': return 1000
  }
}

export const useWeatherStore = create<WeatherState>((set, get) => ({
  layers: defaultLayers,
  currentDate: new Date(),
  timeScale: 'hour',
  isPlaying: false,
  playbackSpeed: 1,
  selectedLat: 37.5665,
  selectedLon: 126.978,
  radarFrameIndex: 0,
  radarFrameCount: 0,
  currentWeather: null,

  toggleLayer: (id: string) =>
    set((state) => ({
      layers: state.layers.map((l) =>
        l.id === id ? { ...l, visible: !l.visible } : l
      ),
    })),

  setLayerOpacity: (id: string, opacity: number) =>
    set((state) => ({
      layers: state.layers.map((l) =>
        l.id === id ? { ...l, opacity } : l
      ),
    })),

  setCurrentDate: (date: Date) => set({ currentDate: date }),
  setTimeScale: (scale: TimeScale) => set({ timeScale: scale }),
  setIsPlaying: (playing: boolean) => set({ isPlaying: playing }),
  setPlaybackSpeed: (speed: number) => set({ playbackSpeed: speed }),
  setSelectedLocation: (lat: number, lon: number) =>
    set({ selectedLat: lat, selectedLon: lon }),
  setRadarFrameIndex: (index: number) => set({ radarFrameIndex: index }),
  setRadarFrameCount: (count: number) => set({ radarFrameCount: count }),
  setCurrentWeather: (weather: WeatherData | null) => set({ currentWeather: weather }),

  stepDateForward: () => {
    const { currentDate, timeScale, playbackSpeed } = get()
    const step = getStepMs(timeScale) * playbackSpeed
    set({ currentDate: new Date(currentDate.getTime() + step) })
  },

  stepDateBackward: () => {
    const { currentDate, timeScale, playbackSpeed } = get()
    const step = getStepMs(timeScale) * playbackSpeed
    set({ currentDate: new Date(currentDate.getTime() - step) })
  },
}))
